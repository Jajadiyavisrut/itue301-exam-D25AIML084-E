require('dotenv').config({ quiet: true });

const { createHash } = require('node:crypto');
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');

const doctors = [
  { name: 'Dr. Aarav Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Meera Patel', specialization: 'Dermatology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Rohan Desai', specialization: 'Cardiology', consultationFee: 1200, isAvailable: false },
];

async function seedDoctors() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 7000 });
    for (const doctor of doctors) {
      const { name, specialization } = doctor;
      if (await Doctor.exists({ name, specialization })) continue;
      const id = createHash('sha256').update(name + specialization).digest('hex').slice(0, 24);
      const now = new Date();
      await Doctor.updateOne(
        { _id: id },
        { $setOnInsert: { ...doctor, approvalStatus: 'approved', createdAt: now, updatedAt: now } },
        { upsert: true, timestamps: false, runValidators: true },
      );
    }
    console.log(`Doctor seed verified in ${mongoose.connection.name}.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors().catch((error) => {
  console.error('Doctor seed failed:', error.code ?? error.name);
  process.exitCode = 1;
});
