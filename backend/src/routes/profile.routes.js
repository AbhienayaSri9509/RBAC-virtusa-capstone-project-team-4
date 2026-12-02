const express = require('express');
const bcrypt = require('bcryptjs');
const store = require('../data/store');
const { authenticate } = require('../middleware/authenticate');
const { requirePermission } = require('../middleware/authorize');
const { PERMISSIONS } = require('../config/roles');
const { asyncHandler, badRequest } = require('../middleware/errorHandler');

const router = express.Router();
router.use(authenticate);

router.get('/', requirePermission(PERMISSIONS.PROFILE_VIEW), (req, res) => {
  res.json({ user: store.publicUser(store.findUserById(req.user.id)), permissions: req.user.permissions });
});

// Users may edit their name/department — never their own role.
router.put('/', requirePermission(PERMISSIONS.PROFILE_EDIT), (req, res) => {
  const { name, department } = req.body || {};
  const changes = {};
  if (name !== undefined) {
    if (String(name).trim().length < 2) return badRequest(res, 'Name is too short.', { name: 'Name is too short.' });
    changes.name = String(name).trim();
  }
  if (department !== undefined) changes.department = String(department).trim().slice(0, 80);
  const user = store.updateUser(req.user.id, changes);
  return res.json({ user: store.publicUser(user) });
});

router.put(
  '/password',
  requirePermission(PERMISSIONS.PROFILE_EDIT),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    const user = store.findUserById(req.user.id);
    if (!currentPassword || !(await bcrypt.compare(String(currentPassword), user.passwordHash))) {
      return badRequest(res, 'Current password is incorrect.', { currentPassword: 'Incorrect password.' });
    }
    if (!newPassword || String(newPassword).length < 6) {
      return badRequest(res, 'New password must be at least 6 characters.', { newPassword: 'At least 6 characters.' });
    }
    store.updateUser(user.id, { passwordHash: await bcrypt.hash(String(newPassword), 10) });
    return res.json({ message: 'Password updated.' });
  }),
);

module.exports = router;
