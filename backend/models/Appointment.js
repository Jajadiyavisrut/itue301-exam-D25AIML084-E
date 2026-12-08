const mongoose = require('mongoose');

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const visitTypes = ['in-person', 'video'];
const activeStatuses = ['booked', 'checked-in', 'in-consultation', 'completed'];

const appointmentSchema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: {
    type: Date,
    required: true,
    set(value) {
      if (value == null) return value;
      const date = new Date(value);
      date.setUTCHours(0, 0, 0, 0);
      return date;
    },
  },
  timeSlot: { type: String, enum: timeSlots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, min: 0 },
  status: { type: String, enum: [...activeStatuses, 'cancelled'], default: 'booked' },
  bookingApproval: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
}, { collection: 'Appointment', timestamps: true });

appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: activeStatuses } } },
);
appointmentSchema.index({ patientId: 1, date: -1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = { Appointment, timeSlots, visitTypes, activeStatuses };
