/**
 * User management — administrators only (enforced by permissions).
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const store = require('../data/store');
const { authenticate } = require('../middleware/authenticate');
const { requirePermission } = require('../middleware/authorize');
const { PERMISSIONS, ROLES, isValidRole } = require('../config/roles');
const { asyncHandler, badRequest } = require('../middleware/errorHandler');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.use(authenticate);

// GET /api/users?search=&role=&status=
router.get('/', requirePermission(PERMISSIONS.USERS_VIEW), (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const { role, status } = req.query;

  const users = store
    .listUsers()
    .filter((u) => (!role || u.role === role) && (!status || u.status === status))
    .filter((u) => !search || u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(store.publicUser);

  res.json({ users, total: users.length });
});

// POST /api/users — admin creates an account with any role
router.post(
  '/',
  requirePermission(PERMISSIONS.USERS_MANAGE),
  asyncHandler(async (req, res) => {
    const { name, email, password, role = ROLES.USER, department = '' } = req.body || {};
    const fields = {};
    if (!name || String(name).trim().length < 2) fields.name = 'Enter a full name.';
    if (!email || !EMAIL_RE.test(email)) fields.email = 'Enter a valid email.';
    if (!password || String(password).length < 6) fields.password = 'At least 6 characters.';
    if (!isValidRole(role)) fields.role = 'Unknown role.';
    if (Object.keys(fields).length) return badRequest(res, 'Please fix the highlighted fields.', fields);

    if (store.findUserByEmail(email)) {
      return res.status(409).json({ error: 'Conflict', code: 'EMAIL_TAKEN', message: 'That email is already registered.' });
    }

    const user = store.createUser({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash: await bcrypt.hash(String(password), 10),
      role,
      department: String(department).trim(),
    });

    store.addAudit({
      type: 'USER_CREATED',
      userId: req.user.id,
      email: req.user.email,
      role: req.user.role,
      detail: `Created ${user.email} as ${role}`,
    });
    return res.status(201).json({ user: store.publicUser(user) });
  }),
);

// PATCH /api/users/:id — change role / status / name / department
router.patch('/:id', requirePermission(PERMISSIONS.USERS_MANAGE), (req, res) => {
  const target = store.findUserById(req.params.id);
  if (!target) return res.status(404).json({ error: 'Not Found', code: 'USER_NOT_FOUND', message: 'User not found.' });

  const { role, status, name, department } = req.body || {};
  const changes = {};
  const isSelf = target.id === req.user.id;

  if (role !== undefined && role !== target.role) {
    if (!isValidRole(role)) return badRequest(res, 'Unknown role.');
    if (isSelf) return badRequest(res, 'You cannot change your own role.');
    if (target.role === ROLES.ADMIN && target.status === 'active' && store.countActiveAdmins() <= 1) {
      return badRequest(res, 'The portal needs at least one active administrator.');
    }
    changes.role = role;
  }

  if (status !== undefined && status !== target.status) {
    if (!['active', 'suspended'].includes(status)) return badRequest(res, 'Status must be active or suspended.');
    if (isSelf) return badRequest(res, 'You cannot suspend your own account.');
    if (status === 'suspended' && target.role === ROLES.ADMIN && store.countActiveAdmins() <= 1) {
      return badRequest(res, 'The portal needs at least one active administrator.');
    }
    changes.status = status;
  }

  if (name !== undefined) {
    if (String(name).trim().length < 2) return badRequest(res, 'Name is too short.');
    changes.name = String(name).trim();
  }
  if (department !== undefined) changes.department = String(department).trim();

  const before = { role: target.role, status: target.status };
  const updated = store.updateUser(target.id, changes);

  if (changes.role) {
    store.addAudit({
      type: 'ROLE_CHANGED',
      userId: req.user.id,
      email: req.user.email,
      role: req.user.role,
      detail: `${target.email}: ${before.role} → ${changes.role}`,
    });
  }
  if (changes.status) {
    store.addAudit({
      type: 'STATUS_CHANGED',
      userId: req.user.id,
      email: req.user.email,
      role: req.user.role,
      detail: `${target.email}: ${before.status} → ${changes.status}`,
    });
  }

  return res.json({ user: store.publicUser(updated) });
});

// DELETE /api/users/:id
router.delete('/:id', requirePermission(PERMISSIONS.USERS_MANAGE), (req, res) => {
  const target = store.findUserById(req.params.id);
  if (!target) return res.status(404).json({ error: 'Not Found', code: 'USER_NOT_FOUND', message: 'User not found.' });
  if (target.id === req.user.id) return badRequest(res, 'You cannot delete your own account.');
  if (target.role === ROLES.ADMIN && target.status === 'active' && store.countActiveAdmins() <= 1) {
    return badRequest(res, 'The portal needs at least one active administrator.');
  }

  store.deleteUser(target.id);
  store.addAudit({
    type: 'USER_DELETED',
    userId: req.user.id,
    email: req.user.email,
    role: req.user.role,
    detail: `Deleted ${target.email}`,
  });
  return res.status(204).end();
});

module.exports = router;
