const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  consultationFee: { type: Number, required: true, min: 100, max: 5000 },
  isAvailable: { type: Boolean, default: true },
  medicalRegistrationNo: { type: String, trim: true, uppercase: true, maxlength: 100, unique: true, sparse: true },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, { collection: 'Doctor', timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
