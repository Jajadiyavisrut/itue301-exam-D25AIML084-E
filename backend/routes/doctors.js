const express = require('express');
const { isObjectIdOrHexString } = require('mongoose');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { readDoctors, invalidateDoctors } = require('../doctorCache');

const router = express.Router();
const fields = 'name specialization consultationFee isAvailable';

router.get('/', async (req, res) => {
  const { doctors, outcome } = await readDoctors();
  res.set({ 'X-Cache': outcome, 'Cache-Control': 'no-store' }).json({ success: true, doctors });
});

async function updateAvailability(req, res) {
  const { id } = req.params;
  const { isAvailable } = req.body ?? {};
  if (!isObjectIdOrHexString(id) || typeof isAvailable !== 'boolean') {
    return res.status(400).json({ success: false, message: 'Provide a valid doctor ID and a boolean isAvailable value.' });
  }
  if (req.user.role === 'doctor' && !req.user.doctorId?.equals(id)) {
    return res.status(403).json({ success: false, message: 'You can change only your own availability.' });
  }
  const doctor = await Doctor.findOneAndUpdate(
    { _id: id, approvalStatus: 'approved' }, { isAvailable }, { returnDocument: 'after', runValidators: true },
  ).select(fields);
  if (!doctor) return res.status(404).json({ success: false, message: 'Approved doctor profile not found.' });
  invalidateDoctors();
  res.json({ success: true, doctor });
}

router.patch('/:id', authGuard, authorize('doctor'), updateAvailability);

module.exports = { router, updateAvailability };
