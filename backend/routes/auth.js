const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authGuard = require('../middleware/authGuard');
const { cookieName, cookieOptions, requireTrustedOrigin } = require('../middleware/session');
const { validBcryptInput, strongPassword } = require('../passwordPolicy');

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizedEmail = (value) => typeof value === 'string' ? value.trim().toLowerCase() : '';
const publicUser = ({ id, name, email, phone, role }) => ({ id, name, email, phone, role });

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};
  const address = normalizedEmail(email);
  const badRequest = (message) => res.status(400).json({ success: false, message });
  if (typeof name !== 'string' || !name.trim()) return badRequest('Enter your full name.');
  if (!emailPattern.test(address)) return badRequest('Enter a valid email address.');
  if (typeof phone !== 'string' || !/^\d{10}$/.test(phone)) return badRequest('Enter exactly 10 phone digits.');
  if (!strongPassword(password)) {
    return badRequest('Use at least 8 characters with an uppercase letter, lowercase letter, number and special character, within 72 UTF-8 bytes.');
  }

  const user = await User.create({
    name, email: address, phone, password: await bcrypt.hash(password, 10), role: 'patient',
  });
  res.status(201).json({ success: true, message: 'Account created. Sign in to continue.', user: publicUser(user) });
});

router.post('/login', requireTrustedOrigin, async (req, res) => {
  const { email, username, identifier, password } = req.body ?? {};
  const address = normalizedEmail(identifier ?? email ?? username);
  const invalidCredentials = () => res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  if (!address || !validBcryptInput(password)) return invalidCredentials();

  const lookup = emailPattern.test(address) ? { email: address } : { username: address, role: 'admin' };
  const user = await User.findOne(lookup).select('+password');
  if (!user || !await bcrypt.compare(password, user.password)) return invalidCredentials();
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: '1h',
  });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, user: publicUser(user), role: user.role, ...(!req.get('Origin') && { token }) });
});

router.get('/me', authGuard, (req, res) => {
  const { id, name, email, role } = req.user;
  res.set('Cache-Control', 'no-store').json({ success: true, user: { id, name, email, role } });
});

router.post('/logout', requireTrustedOrigin, (req, res) => {
  res.clearCookie(cookieName, cookieOptions).status(204).end();
});

module.exports = router;
