require('dotenv').config({ quiet: true });

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const { Appointment } = require('./models/Appointment');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { frontendOrigin } = require('./middleware/session');
const registerReminderListener = require('./listeners/reminderListener');

const app = express();
app.use(requestLogger);
app.use(cors({ origin: frontendOrigin, credentials: true, exposedHeaders: ['X-Cache'] }));
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    database: connected ? 'connected' : 'disconnected',
  });
});

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/doctors', require('./routes/doctors').router);
app.use('/api/v1/appointments', require('./routes/appointments'));
app.use('/api/v1/doctor', require('./routes/doctorDashboard'));
app.use('/api/v1/admin', require('./routes/admin'));
app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env.');
  }
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid backend PORT.');
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 7000,
  });
  await mongoose.connection.db.command({ ping: 1 });
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  await Doctor.updateMany(
    { approvalStatus: { $exists: false } }, { $set: { approvalStatus: 'approved' } }, { timestamps: false },
  );
  console.log(`MongoDB ping succeeded for ${mongoose.connection.name}.`);
  registerReminderListener();
  await new Promise((resolve, reject) => {
    app.listen(port, (error) => error ? reject(error) : resolve());
  });
  console.log(`MediSlot API listening on port ${port}`);
}

start().catch(async (error) => {
  const message = error.constructor === Error ? error.message : error.code ?? error.name;
  console.error('MediSlot API startup failed:', message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
