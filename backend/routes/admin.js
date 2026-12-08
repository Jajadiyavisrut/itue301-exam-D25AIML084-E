const express = require('express');
const { isObjectIdOrHexString } = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { Appointment } = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { updateAvailability } = require('./doctors');
const { invalidateDoctors } = require('../doctorCache');

const router = express.Router();
router.use(authGuard, authorize('admin'));

router.get('/dashboard', async (req, res) => {
  const [patients, doctors, statuses] = await Promise.all([
    User.countDocuments({ role: 'patient', archivedAt: null }),
    Doctor.countDocuments({ archivedAt: null }),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  const counts = Object.fromEntries(statuses.map(({ _id, count }) => [_id, count]));
  res.json({ success: true, stats: {
    patients, doctors, appointments: statuses.reduce((sum, row) => sum + row.count, 0),
    booked: counts.booked ?? 0, completed: counts.completed ?? 0, cancelled: counts.cancelled ?? 0,
  } });
});

router.get('/users', async (req, res) => {
  const users = await User.find({ role: 'patient', archivedAt: null }).select('name email phone').sort({ name: 1 });
  res.json({ success: true, users });
});

router.get('/doctors', async (req, res) => {
  res.json({ success: true, doctors: await Doctor.find({ archivedAt: null }).sort({ name: 1 }) });
});

router.delete('/users/:id', async (req, res) => {
  const { id } = req.params;
  if (!isObjectIdOrHexString(id)) return res.status(400).json({ success: false, message: 'Provide a valid patient ID.' });
  const result = await User.updateOne({ _id: id, role: 'patient', archivedAt: null }, { archivedAt: new Date() });
  if (!result.matchedCount) return res.status(404).json({ success: false, message: 'Active patient not found.' });
  res.status(204).end();
});

router.delete('/doctors/:id', async (req, res) => {
  const { id } = req.params;
  if (!isObjectIdOrHexString(id)) return res.status(400).json({ success: false, message: 'Provide a valid doctor ID.' });
  const result = await Doctor.updateOne({ _id: id, archivedAt: null }, { archivedAt: new Date(), isAvailable: false });
  if (!result.matchedCount) return res.status(404).json({ success: false, message: 'Active doctor profile not found.' });
  invalidateDoctors();
  res.status(204).end();
});

router.get('/appointments', async (req, res) => {
  const appointments = await Appointment.find().sort({ date: -1, timeSlot: 1 })
    .populate('patientId', 'name').populate('doctorId', 'name');
  res.json({ success: true, appointments });
});

router.post('/doctors', async (req, res) => {
  const { name, specialization, consultationFee, isAvailable = true } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof specialization !== 'string' || !specialization.trim()
    || !Number.isFinite(consultationFee) || consultationFee < 100 || consultationFee > 5000
    || typeof isAvailable !== 'boolean') {
    return res.status(400).json({ success: false, message: 'Enter a doctor name, specialization, and a fee between ₹100 and ₹5,000.' });
  }
  const doctor = await Doctor.create({ name, specialization, consultationFee, isAvailable, approvalStatus: 'approved' });
  invalidateDoctors();
  res.status(201).json({ success: true, doctor });
});

router.patch('/doctors/:id', updateAvailability);

router.patch('/doctors/:id/approval', async (req, res) => {
  const { id } = req.params;
  const { approvalStatus } = req.body ?? {};
  if (!isObjectIdOrHexString(id) || !['approved', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ success: false, message: 'Choose approve or reject for a valid doctor profile.' });
  }
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, approvalStatus: 'pending', archivedAt: null },
    { approvalStatus },
    { returnDocument: 'after', runValidators: true },
  );
  if (doctor) {
    invalidateDoctors();
    return res.json({ success: true, doctor });
  }
  if (!await Doctor.exists({ _id: id, archivedAt: null })) {
    return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
  }
  res.status(409).json({ success: false, message: 'This application has already been reviewed.' });
});

module.exports = router;
