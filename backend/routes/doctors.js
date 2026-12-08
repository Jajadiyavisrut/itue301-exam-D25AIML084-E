const express = require('express');
const { isObjectIdOrHexString } = require('mongoose');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { readDoctors, invalidateDoctors } = require('../doctorCache');
const { validWorkingHours } = require('../workingHours');

const router = express.Router();
const fields = 'name specialization consultationFee isAvailable workingHours';

router.get('/', async (req, res) => {
  const { doctors, outcome } = await readDoctors();
  res.set({ 'X-Cache': outcome, 'Cache-Control': 'no-store' }).json({ success: true, doctors });
});

async function updateAvailability(req, res) {
  const { id } = req.params;
  const { isAvailable, workingHours } = req.body ?? {};
  if (!isObjectIdOrHexString(id)) return res.status(400).json({ success: false, message: 'Provide a valid doctor ID.' });
  if (req.user.role === 'doctor' && !req.user.doctorId?.equals(id)) {
    return res.status(403).json({ success: false, message: 'You can change only your own availability.' });
  }
  if (workingHours !== undefined && req.user.role !== 'doctor') {
    return res.status(403).json({ success: false, message: 'Only the assigned doctor can set booking hours.' });
  }
  if ((isAvailable !== undefined && typeof isAvailable !== 'boolean')
    || (isAvailable === undefined && workingHours === undefined)) {
    return res.status(400).json({ success: false, message: 'Provide a boolean isAvailable value or booking hours.' });
  }
  if (workingHours !== undefined && !validWorkingHours(workingHours)) {
    return res.status(400).json({ success: false, message: 'Choose same-day opening and closing times on the half-hour. Closing must be later.' });
  }
  const changes = {
    ...(isAvailable !== undefined && { isAvailable }),
    ...(workingHours && { workingHours: { start: workingHours.start, end: workingHours.end } }),
  };
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, approvalStatus: 'approved', archivedAt: null }, changes, { returnDocument: 'after', runValidators: true },
  ).select(fields);
  if (!doctor) return res.status(404).json({ success: false, message: 'Approved doctor profile not found.' });
  invalidateDoctors();
  res.json({ success: true, doctor });
}

router.patch('/:id', authGuard, authorize('doctor'), updateAvailability);

module.exports = { router, updateAvailability };
