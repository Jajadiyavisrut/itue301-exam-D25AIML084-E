const NodeCache = require('node-cache');
const Doctor = require('./models/Doctor');
const { defaultWorkingHours, slotsFor } = require('./workingHours');

const cache = new NodeCache({ stdTTL: 60 });
const key = 'doctors:all';
const publicFields = 'name specialization consultationFee isAvailable workingHours';
let revision = 0;

async function readDoctors() {
  const cached = cache.get(key);
  if (cached !== undefined) return { doctors: cached, outcome: 'HIT' };

  const started = revision;
  const records = await Doctor.find({ approvalStatus: 'approved', archivedAt: null })
    .select(publicFields).sort({ name: 1 }).lean();
  const doctors = records.map(({ workingHours = defaultWorkingHours, ...doctor }) => ({
    ...doctor, workingHours, timeSlots: slotsFor(workingHours),
  }));
  if (started === revision) cache.set(key, doctors);
  return { doctors, outcome: 'MISS' };
}

function invalidateDoctors() {
  revision++;
  cache.del(key);
}

module.exports = { readDoctors, invalidateDoctors };
