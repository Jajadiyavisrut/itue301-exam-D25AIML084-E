const jwt = require('jsonwebtoken');
const { isObjectIdOrHexString } = require('mongoose');

module.exports = function authGuard(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '')?.[1];
  if (!token) return res.status(401).json({ success: false, message: 'A bearer token is required.' });
  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!isObjectIdOrHexString(id) || !['patient', 'doctor', 'admin'].includes(role)) {
      throw new Error('Invalid token claims');
    }
    req.user = { id, role };
  } catch {
    return res.status(401).json({ success: false, message: 'Your session is invalid or expired. Sign in again.' });
  }
  next();
};
