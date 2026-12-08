require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const { strongPassword } = require('./passwordPolicy');

async function seedAdmin() {
  const username = (process.env.ADMIN_USERNAME || 'admin001').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!/^[a-z][a-z0-9_-]{2,31}$/.test(username) || !strongPassword(password)) {
    throw new Error('Set a valid ADMIN_USERNAME and strong ADMIN_PASSWORD privately in backend/.env.');
  }
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 7000 });
  await User.init();
  const existing = await User.findOne({ username });
  if (existing && existing.role !== 'admin') throw new Error('That administrator username is already in use.');
  if (!existing) {
    const now = new Date();
    await User.updateOne(
      { username, role: 'admin' },
      { $setOnInsert: {
        name: 'MediSlot Administrator', email: username + '@admin.example.test',
        password: await bcrypt.hash(password, 10), createdAt: now, updatedAt: now,
      } },
      { upsert: true, runValidators: true, timestamps: false },
    );
  }
  console.log('Administrator account is ready.');
}

seedAdmin().catch((error) => {
  console.error('Administrator initialization failed:', error.constructor === Error ? error.message : error.code ?? error.name);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
