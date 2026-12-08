const express = require('express');
const { isObjectIdOrHexString } = require('mongoose');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const fields = 'name specialization consultationFee isAvailable';

router.get('/', async (req, res) => {
  const doctors = await Doctor.find().select(fields).sort({ name: 1 });
  res.json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body ?? {};
  if (!isObjectIdOrHexString(id) || typeof isAvailable !== 'boolean') {
    return res.status(400).json({ success: false, message: 'Provide a valid doctor ID and a boolean isAvailable value.' });
  }
  const doctor = await Doctor.findByIdAndUpdate(id, { isAvailable }, { returnDocument: 'after', runValidators: true })
    .select(fields);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
  res.json({ success: true, doctor });
});

module.exports = router;
