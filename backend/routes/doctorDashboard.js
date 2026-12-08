const express = require('express');
const Doctor = require('../models/Doctor');
const { Appointment } = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
router.use(authGuard, authorize('doctor'));

router.get('/profile', async (req, res) => {
  const doctor = req.user.doctorId && await Doctor.findById(req.user.doctorId);
  if (!doctor) return res.status(404).json({ success: false, message: 'Your account needs a linked doctor profile.' });
  res.json({ success: true, doctor });
});

router.get('/appointments', async (req, res) => {
  if (!req.user.doctorId) {
    return res.status(404).json({ success: false, message: 'Your account needs a linked doctor profile.' });
  }
  const appointments = await Appointment.find({ doctorId: req.user.doctorId })
    .sort({ date: 1, timeSlot: 1 }).populate('patientId', 'name');
  res.json({ success: true, appointments });
});

module.exports = router;
