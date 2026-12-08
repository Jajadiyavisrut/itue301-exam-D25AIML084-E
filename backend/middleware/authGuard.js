const jwt = require('jsonwebtoken');
const { isObjectIdOrHexString } = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { cookieToken, requireTrustedOrigin } = require('./session');

module.exports = async function authGuard(req, res, next) {
  const authorization = req.get('Authorization');
  const token = authorization ? /^Bearer (\S+)$/i.exec(authorization)?.[1] : cookieToken(req);
  if (!token) return res.status(401).json({ success: false, message: 'A bearer token is required.' });
  let id;
  try {
    ({ id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }));
    if (!isObjectIdOrHexString(id)) throw new Error('Invalid token claims');
  } catch {
    return res.status(401).json({ success: false, message: 'Your session is invalid or expired. Sign in again.' });
  }
  const user = await User.findOne({ _id: id, archivedAt: null }).select('name email role doctorId');
  if (!user) return res.status(401).json({ success: false, message: 'Your account is unavailable. Sign in again.' });
  if (user.role === 'doctor') {
    const doctor = user.doctorId && await Doctor.findOne({ _id: user.doctorId, archivedAt: null }).select('approvalStatus');
    if (!doctor) return res.status(401).json({ success: false, message: 'Your doctor account is unavailable.' });
    if (doctor.approvalStatus !== 'approved') {
      return res.status(403).json({ success: false, message: 'An approved doctor account is required.' });
    }
  }
  req.user = user;
  if (!authorization && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return requireTrustedOrigin(req, res, next);
  }
  next();
};
