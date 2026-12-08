const { isObjectIdOrHexString } = require('mongoose');
const { timeSlots, visitTypes } = require('../models/Appointment');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {};
  const badRequest = (message) => res.status(400).json({ success: false, message });
  if (!isObjectIdOrHexString(doctorId)) return badRequest('Select a valid doctor.');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return badRequest('Enter a valid date in YYYY-MM-DD format.');
  }
  const normalized = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(normalized.getTime()) || normalized.toISOString().slice(0, 10) !== date) {
    return badRequest('Enter a valid calendar date.');
  }
  const clinicToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
  if (date < clinicToday) return badRequest('Appointments cannot be booked in the past.');
  if (!timeSlots.includes(timeSlot)) return badRequest('Select an allowed time slot.');
  if (!visitTypes.includes(visitType)) return badRequest('Select in-person or video.');

  req.booking = { doctorId, date: normalized, timeSlot, visitType };
  next();
};
