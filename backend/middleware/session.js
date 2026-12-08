const cookieName = 'medislot_session';
const frontendOrigin = new URL(process.env.FRONTEND_ORIGIN || 'http://localhost:5173').origin;
const originUrl = new URL(frontendOrigin);
const local = ['localhost', '127.0.0.1', '[::1]'].includes(originUrl.hostname);
const secure = originUrl.protocol === 'https:' || process.env.NODE_ENV === 'production';

if (originUrl.protocol !== 'https:' && (secure || !local || originUrl.protocol !== 'http:')) {
  throw new Error('FRONTEND_ORIGIN must use HTTPS outside local development.');
}

const cookieOptions = { httpOnly: true, sameSite: 'lax', secure, path: '/' };
const cookieToken = (req) => (req.get('Cookie') ?? '').split(';')
  .map((part) => part.trim())
  .find((part) => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);

function requireTrustedOrigin(req, res, next) {
  const origin = req.get('Origin');
  if (origin !== frontendOrigin && (origin || cookieToken(req))) {
    return res.status(403).json({ success: false, message: 'Request origin is not trusted.' });
  }
  next();
}

module.exports = { cookieName, cookieOptions, cookieToken, frontendOrigin, requireTrustedOrigin };
