/**
 * Authentication middleware: "who is calling?"
 *
 * Verifies the Bearer JWT, then re-reads the user from the store so that
 * a role change or suspension takes effect on the very next request
 * (we never trust the role baked into an old token).
 */
const jwt = require('jsonwebtoken');
const store = require('../data/store');
const { getPermissionsForRole } = require('../config/roles');

const JWT_SECRET = () => process.env.JWT_SECRET || 'dev-only-secret-change-me';

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      error: 'Unauthorized',
      code: 'NO_TOKEN',
      message: 'Please sign in to continue.',
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET());
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    return res.status(401).json({
      error: 'Unauthorized',
      code: expired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
      message: expired ? 'Your session has expired. Please sign in again.' : 'Invalid session token.',
    });
  }

  const user = store.findUserById(payload.sub);
  if (!user) {
    return res.status(401).json({
      error: 'Unauthorized',
      code: 'USER_NOT_FOUND',
      message: 'This account no longer exists.',
    });
  }

  if (user.status !== 'active') {
    return res.status(403).json({
      error: 'Forbidden',
      code: 'ACCOUNT_SUSPENDED',
      message: 'This account has been suspended by an administrator.',
    });
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    permissions: getPermissionsForRole(user.role),
  };
  return next();
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

module.exports = { authenticate, signToken };
