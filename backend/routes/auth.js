const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizedEmail = (value) => typeof value === 'string' ? value.trim().toLowerCase() : '';
const validBcryptInput = (value) => typeof value === 'string' && Buffer.byteLength(value, 'utf8') <= 72;
const publicUser = ({ id, name, email, phone, role }) => ({ id, name, email, phone, role });

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};
  const address = normalizedEmail(email);
  const badRequest = (message) => res.status(400).json({ success: false, message });
  if (typeof name !== 'string' || !name.trim()) return badRequest('Enter your full name.');
  if (!emailPattern.test(address)) return badRequest('Enter a valid email address.');
  if (typeof phone !== 'string' || !/^\d{10}$/.test(phone)) return badRequest('Enter exactly 10 phone digits.');
  if (!validBcryptInput(password) || [...password].length < 8) {
    return badRequest('Use at least 8 password characters and no more than 72 UTF-8 bytes.');
  }

  const user = await User.create({
    name, email: address, phone, password: await bcrypt.hash(password, 10), role: 'patient',
  });
  res.status(201).json({ success: true, message: 'Account created. Sign in to continue.', user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const address = normalizedEmail(email);
  const invalidCredentials = () => res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  if (!emailPattern.test(address) || !validBcryptInput(password)) return invalidCredentials();

  const user = await User.findOne({ email: address }).select('+password');
  if (!user || !await bcrypt.compare(password, user.password)) return invalidCredentials();
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: '1h',
  });
  res.json({ success: true, user: publicUser(user), token, role: user.role });
});

module.exports = router;
