/**
 * Admin-only endpoints. Note the two layers:
 *   1. authorizeRoles('admin') on the whole router (role check)
 *   2. requirePermission(...) on each route (permission check)
 */
const express = require('express');
const store = require('../data/store');
const { authenticate } = require('../middleware/authenticate');
const { authorizeRoles, requirePermission } = require('../middleware/authorize');
const {
  ROLES,
  PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  ROLE_PERMISSIONS,
  ROLE_LABELS,
} = require('../config/roles');

const router = express.Router();

router.use(authenticate, authorizeRoles(ROLES.ADMIN));

// GET /api/admin/stats
router.get('/stats', requirePermission(PERMISSIONS.STATS_VIEW), (req, res) => {
  const users = store.listUsers();
  const logs = store.listAudit();
  const tasks = store.allTasks();
  const dayAgo = Date.now() - 86400000;
  const recent = (l) => new Date(l.at).getTime() >= dayAgo;

  res.json({
    users: {
      total: users.length,
      admins: users.filter((u) => u.role === ROLES.ADMIN).length,
      regular: users.filter((u) => u.role === ROLES.USER).length,
      active: users.filter((u) => u.status === 'active').length,
      suspended: users.filter((u) => u.status === 'suspended').length,
    },
    tasks: {
      total: tasks.length,
      done: tasks.filter((t) => t.done).length,
    },
    security: {
      deniedLast24h: logs.filter((l) => l.type === 'ACCESS_DENIED' && recent(l)).length,
      failedLoginsLast24h: logs.filter((l) => l.type === 'LOGIN_FAILED' && recent(l)).length,
      loginsLast24h: logs.filter((l) => l.type === 'LOGIN_SUCCESS' && recent(l)).length,
    },
    recentActivity: logs.slice(0, 8),
  });
});

// GET /api/admin/audit-logs?type=&limit=
router.get('/audit-logs', requirePermission(PERMISSIONS.AUDIT_VIEW), (req, res) => {
  const { type } = req.query;
  const limit = Math.min(Number(req.query.limit) || 200, 500);
  const logs = store.listAudit().filter((l) => !type || l.type === type);
  res.json({ logs: logs.slice(0, limit), total: logs.length });
});

// GET /api/admin/roles — role/permission matrix
router.get('/roles', requirePermission(PERMISSIONS.ROLES_VIEW), (req, res) => {
  const users = store.listUsers();
  res.json({
    roles: Object.values(ROLES).map((role) => ({
      key: role,
      label: ROLE_LABELS[role],
      permissions: ROLE_PERMISSIONS[role],
      memberCount: users.filter((u) => u.role === role).length,
    })),
    permissions: Object.values(PERMISSIONS).map((key) => ({
      key,
      description: PERMISSION_DESCRIPTIONS[key],
    })),
  });
});

module.exports = router;
