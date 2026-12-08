const express = require('express');
const { randomBytes } = require('node:crypto');
const { isObjectIdOrHexString } = require('mongoose');
const Doctor = require('../models/Doctor');
const { Appointment, activeStatuses } = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');
const { slotsFor } = require('../workingHours');

const router = express.Router();
const doctorDetails = { path: 'doctorId', select: 'name specialization' };
const nextStatus = new Map([
  ['booked', 'checked-in'],
  ['checked-in', 'in-consultation'],
  ['in-consultation', 'completed'],
]);

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor?.isAvailable || doctor.approvalStatus !== 'approved' || doctor.archivedAt) {
    return res.status(400).json({ success: false, message: 'This doctor is unavailable for booking.' });
  }
  if (!slotsFor(doctor.workingHours).includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Choose a slot within this doctor’s current booking hours.' });
  }
  const occupied = await Appointment.exists({ doctorId, date, timeSlot, status: { $in: activeStatuses } });
  if (occupied) return res.status(409).json({ success: false, message: 'This time slot is already booked.' });

  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const appointment = await Appointment.create({
    appointmentNo: 'MS-' + randomBytes(6).toString('hex').toUpperCase(),
    patientId: req.user.id, doctorId, date, timeSlot, visitType, fee, status: 'booked', bookingApproval: 'pending',
  });
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo, doctorName: doctor.name, date: appointment.date, timeSlot,
  });
  res.status(201).json({ success: true, appointment });
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id }).sort({ date: -1 }).populate(doctorDetails);
  res.json({ success: true, appointments });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (!appointment.patientId.equals(req.user.id)) {
    return res.status(403).json({ success: false, message: 'Only the patient who booked this appointment can cancel it.' });
  }
  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment._id, patientId: req.user.id, status: 'booked' },
    { status: 'cancelled' },
    { returnDocument: 'after', runValidators: true },
  ).populate(doctorDetails);
  if (!updated) return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
  res.json({ success: true, appointment: updated, message: 'Appointment cancelled.' });
});

router.patch('/:id/approval', authGuard, authorize('doctor'), async (req, res) => {
  const { id } = req.params;
  const { bookingApproval } = req.body ?? {};
  if (!isObjectIdOrHexString(id) || !['approved', 'rejected'].includes(bookingApproval)) {
    return res.status(400).json({ success: false, message: 'Choose approve or decline for a valid appointment.' });
  }
  const appointment = await Appointment.findById(id).select('doctorId');
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (!req.user.doctorId?.equals(appointment.doctorId)) {
    return res.status(403).json({ success: false, message: 'You can review only your assigned requests.' });
  }
  const updates = bookingApproval === 'rejected' ? { bookingApproval, status: 'cancelled' } : { bookingApproval };
  const updated = await Appointment.findOneAndUpdate(
    { _id: id, doctorId: req.user.doctorId, status: 'booked', bookingApproval: 'pending' },
    updates, { returnDocument: 'after', runValidators: true },
  );
  if (!updated) return res.status(409).json({ success: false, message: 'This booking is no longer awaiting approval.' });
  res.json({ success: true, appointment: updated });
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};
  if (!isObjectIdOrHexString(id) || typeof status !== 'string') {
    return res.status(400).json({ success: false, message: 'Provide a valid appointment ID and status.' });
  }
  const appointment = await Appointment.findById(id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (!req.user.doctorId?.equals(appointment.doctorId)) {
    return res.status(403).json({ success: false, message: 'You can update only your assigned appointments.' });
  }
  if (appointment.bookingApproval !== 'approved') {
    return res.status(400).json({ success: false, message: 'Approve the booking before updating its status.' });
  }
  if (nextStatus.get(appointment.status) !== status) {
    return res.status(400).json({ success: false, message: 'That status transition is not allowed.' });
  }
  const updated = await Appointment.findOneAndUpdate(
    {
      _id: id, doctorId: req.user.doctorId, status: appointment.status,
      $or: [{ bookingApproval: 'approved' }, { bookingApproval: { $exists: false } }],
    },
    { status }, { returnDocument: 'after', runValidators: true },
  );
  if (!updated) {
    return res.status(400).json({ success: false, message: 'The appointment status changed. Refresh before trying again.' });
  }
  res.json({ success: true, appointment: updated });
});

module.exports = router;
