const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  username: { type: String, unique: true, sparse: true, lowercase: true, trim: true, match: /^[a-z][a-z0-9_-]{2,31}$/ },
  password: { type: String, required: true, select: false },
  phone: { type: String, match: /^\d{10}$/ },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  archivedAt: Date,
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', unique: true, sparse: true },
}, { collection: 'User', timestamps: true });

module.exports = mongoose.model('User', userSchema);
