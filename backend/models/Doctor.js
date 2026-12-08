const mongoose = require('mongoose');
const { defaultWorkingHours, timeSlots, closingTimes, validWorkingHours } = require('../workingHours');

const hoursSchema = new mongoose.Schema({
  start: { type: String, enum: timeSlots, required: true },
  end: { type: String, enum: closingTimes, required: true },
}, { _id: false });

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  consultationFee: { type: Number, required: true, min: 100, max: 5000 },
  isAvailable: { type: Boolean, default: true },
  archivedAt: Date,
  workingHours: {
    type: hoursSchema,
    default: () => ({ ...defaultWorkingHours }),
    required: true,
    validate: validWorkingHours,
  },
  medicalRegistrationNo: { type: String, trim: true, uppercase: true, maxlength: 100, unique: true, sparse: true },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, { collection: 'Doctor', timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
