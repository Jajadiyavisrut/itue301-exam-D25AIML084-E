const NodeCache = require('node-cache');
const Doctor = require('./models/Doctor');

const cache = new NodeCache({ stdTTL: 60 });
const key = 'doctors:all';
const publicFields = 'name specialization consultationFee isAvailable';
let revision = 0;

async function readDoctors() {
  const cached = cache.get(key);
  if (cached !== undefined) return { doctors: cached, outcome: 'HIT' };

  const started = revision;
  const doctors = await Doctor.find({ approvalStatus: 'approved' })
    .select(publicFields).sort({ name: 1 }).lean();
  if (started === revision) cache.set(key, doctors);
  return { doctors, outcome: 'MISS' };
}

function invalidateDoctors() {
  revision++;
  cache.del(key);
}

module.exports = { readDoctors, invalidateDoctors };
