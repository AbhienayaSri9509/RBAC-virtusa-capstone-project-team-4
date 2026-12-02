const express = require('express');
const bcrypt = require('bcryptjs');
const store = require('../data/store');
const { authenticate, signToken } = require('../middleware/authenticate');
const { ROLES, getPermissionsForRole } = require('../config/roles');
const { asyncHandler, badRequest } = require('../middleware/errorHandler');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sessionPayload(user) {
  return {
    token: signToken(user),
    user: store.publicUser(user),
    permissions: getPermissionsForRole(user.role),
  };
}

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return badRequest(res, 'Email and password are required.');

    const user = store.findUserByEmail(email);
    const ok = user ? await bcrypt.compare(String(password), user.passwordHash) : false;

    if (!ok) {
      store.addAudit({ type: 'LOGIN_FAILED', email: String(email), detail: 'Wrong email or password' });
      return res.status(401).json({ error: 'Unauthorized', code: 'BAD_CREDENTIALS', message: 'Wrong email or password.' });
    }

    if (user.status !== 'active') {
      store.addAudit({ type: 'LOGIN_FAILED', userId: user.id, email: user.email, role: user.role, detail: 'Account suspended' });
      return res.status(403).json({
        error: 'Forbidden',
        code: 'ACCOUNT_SUSPENDED',
        message: 'This account has been suspended. Contact an administrator.',
      });
    }

    store.updateUser(user.id, { lastLoginAt: new Date().toISOString() });
    store.addAudit({ type: 'LOGIN_SUCCESS', userId: user.id, email: user.email, role: user.role });
    return res.json(sessionPayload(user));
  }),
);

// POST /api/auth/register — public sign-up always creates a regular user.
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, department } = req.body || {};
    const fields = {};
    if (!name || String(name).trim().length < 2) fields.name = 'Enter your full name.';
    if (!email || !EMAIL_RE.test(email)) fields.email = 'Enter a valid email address.';
    if (!password || String(password).length < 6) fields.password = 'Use at least 6 characters.';
    if (Object.keys(fields).length) return badRequest(res, 'Please fix the highlighted fields.', fields);

    if (store.findUserByEmail(email)) {
      return res.status(409).json({ error: 'Conflict', code: 'EMAIL_TAKEN', message: 'An account with this email already exists.' });
    }

    // NOTE: role is never read from the request body. Nobody can sign
    // themselves up as an admin — only an existing admin can promote.
    const user = store.createUser({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash: await bcrypt.hash(String(password), 10),
      role: ROLES.USER,
      department: department ? String(department).trim() : '',
      lastLoginAt: new Date().toISOString(),
    });

    store.addAudit({ type: 'USER_CREATED', userId: user.id, email: user.email, role: user.role, detail: 'Self sign-up' });
    return res.status(201).json(sessionPayload(user));
  }),
);

// GET /api/auth/me — who am I + what can I do
router.get('/me', authenticate, (req, res) => {
  const user = store.findUserById(req.user.id);
  res.json({ user: store.publicUser(user), permissions: req.user.permissions });
});

module.exports = router;
