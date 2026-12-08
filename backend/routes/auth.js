const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { invalidateDoctors } = require('../doctorCache');
const authGuard = require('../middleware/authGuard');
const { cookieName, cookieOptions, requireTrustedOrigin } = require('../middleware/session');
const { validBcryptInput, strongPassword } = require('../passwordPolicy');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizedEmail = (value) => typeof value === 'string' ? value.trim().toLowerCase() : '';
const publicUser = ({ id, name, email, phone, role }) => ({ id, name, email, phone, role });

const badRequest = (res, message) => res.status(400).json({ success: false, message });

function registrationError({ name, email, phone, password }) {
  if (typeof name !== 'string' || !name.trim()) return 'Enter your full name.';
  if (!emailPattern.test(normalizedEmail(email))) return 'Enter a valid email address.';
  if (typeof phone !== 'string' || !/^\d{10}$/.test(phone)) return 'Enter exactly 10 phone digits.';
  if (!strongPassword(password)) {
    return 'Use at least 8 characters with an uppercase letter, lowercase letter, number and special character, within 72 UTF-8 bytes.';
  }
}

router.post('/register', async (req, res) => {
  const details = req.body ?? {};
  const error = registrationError(details);
  if (error) return badRequest(res, error);
  const { name, email, phone, password } = details;

  const user = await User.create({
    name, email: normalizedEmail(email), phone, password: await bcrypt.hash(password, 10), role: 'patient',
  });
  res.status(201).json({ success: true, message: 'Account created. Sign in to continue.', user: publicUser(user) });
});

router.post('/doctor/register', async (req, res) => {
  const details = req.body ?? {};
  const error = registrationError(details);
  if (error) return badRequest(res, error);
  const { name, email, phone, password, specialization, medicalRegistrationNo, consultationFee } = details;
  if (typeof specialization !== 'string' || !specialization.trim()) return badRequest(res, 'Enter a specialization.');
  if (typeof medicalRegistrationNo !== 'string' || !medicalRegistrationNo.trim()) {
    return badRequest(res, 'Enter your medical registration number.');
  }
  if (!Number.isFinite(consultationFee)) return badRequest(res, 'Enter a numerical consultation fee.');
  const hash = await bcrypt.hash(password, 10);

  await mongoose.connection.transaction(async (session) => {
    const doctor = new Doctor({ name, specialization, medicalRegistrationNo, consultationFee });
    await doctor.save({ session });
    const user = new User({
      name, email: normalizedEmail(email), phone, password: hash, role: 'doctor', doctorId: doctor._id,
    });
    await user.save({ session });
  });
  invalidateDoctors();

  res.status(201).json({ success: true, approvalStatus: 'pending', message: 'Your doctor application is pending review.' });
});

const signIn = (requiredRole) => async (req, res) => {
  const { email, username, identifier, password } = req.body ?? {};
  const address = normalizedEmail(identifier ?? email ?? username);
  const invalidCredentials = () => res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  if (!address || !validBcryptInput(password)) return invalidCredentials();

  const lookup = emailPattern.test(address) ? { email: address } : { username: address, role: 'admin' };
  const user = await User.findOne({ ...lookup, archivedAt: null }).select('+password');
  if (!user || (requiredRole && user.role !== requiredRole) || !await bcrypt.compare(password, user.password)) {
    return invalidCredentials();
  }
  if (user.role === 'doctor') {
    const doctor = await Doctor.findById(user.doctorId).select('approvalStatus archivedAt');
    if (doctor?.archivedAt) return invalidCredentials();
    if (doctor?.approvalStatus !== 'approved') {
      const approvalStatus = doctor?.approvalStatus ?? 'pending';
      const message = approvalStatus === 'rejected' ? 'Your doctor application was rejected.' : 'Your doctor application is pending review.';
      return res.status(403).json({ success: false, approvalStatus, message });
    }
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: '1h',
  });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, user: publicUser(user), role: user.role, ...(!req.get('Origin') && { token }) });
};

router.post('/login', requireTrustedOrigin, signIn());
router.post('/patient/login', requireTrustedOrigin, signIn('patient'));
router.post('/doctor/login', requireTrustedOrigin, signIn('doctor'));
router.post('/admin/login', requireTrustedOrigin, signIn('admin'));

router.get('/me', authGuard, (req, res) => {
  const { id, name, email, role } = req.user;
  res.set('Cache-Control', 'no-store').json({ success: true, user: { id, name, email, role } });
});

router.post('/logout', requireTrustedOrigin, (req, res) => {
  res.clearCookie(cookieName, cookieOptions).status(204).end();
});

module.exports = router;
