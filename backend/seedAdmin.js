require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const { validBcryptInput } = require('./passwordPolicy');

async function seedAdmin() {
  const username = (process.env.ADMIN_USERNAME || 'admin001').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const resetPassword = process.argv.includes('--reset-password');
  if (!/^[a-z][a-z0-9_-]{2,31}$/.test(username) || !validBcryptInput(password) || [...password].length < 8) {
    throw new Error('Set a valid ADMIN_USERNAME and an ADMIN_PASSWORD of at least 8 characters and at most 72 UTF-8 bytes privately in backend/.env.');
  }
  if (configuredEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredEmail)) {
    throw new Error('Set a valid ADMIN_EMAIL in backend/.env.');
  }
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 7000 });
  await User.init();
  const existing = await User.findOne({ username }).select('+password');
  if (existing && existing.role !== 'admin') throw new Error('That administrator username is already in use.');
  if (!existing) {
    const now = new Date();
    await User.updateOne(
      { username, role: 'admin' },
      { $setOnInsert: {
        name: 'MediSlot Administrator', email: configuredEmail || username + '@admin.example.test',
        password: await bcrypt.hash(password, 10), createdAt: now, updatedAt: now,
      } },
      { upsert: true, runValidators: true, timestamps: false },
    );
  } else if (resetPassword) {
    const updates = {};
    if (configuredEmail && existing.email !== configuredEmail) updates.email = configuredEmail;
    if (!await bcrypt.compare(password, existing.password)) updates.password = await bcrypt.hash(password, 10);
    if (Object.keys(updates).length) {
      const result = await User.updateOne(
        { _id: existing._id, role: 'admin', password: existing.password }, updates, { runValidators: true },
      );
      if (!result.matchedCount) throw new Error('The administrator record changed. Run the command again.');
    }
  }
  console.log('Administrator account is ready.');
}

seedAdmin().catch((error) => {
  console.error('Administrator initialization failed:', error.constructor === Error ? error.message : error.code ?? error.name);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
