/**
 * Authorization middleware: "is this caller allowed to do this?"
 *
 * Must run AFTER `authenticate` (it relies on req.user).
 *
 *   router.get('/stats', authorizeRoles('admin'), handler)
 *   router.delete('/:id', requirePermission('users:manage'), handler)
 *
 * Every denial is written to the audit log, so admins can see who tried
 * to reach what — even if they bypassed the frontend entirely.
 */
const store = require('../data/store');

function deny(req, res, { reason, required }) {
  store.addAudit({
    type: 'ACCESS_DENIED',
    userId: req.user?.id ?? null,
    email: req.user?.email ?? 'anonymous',
    role: req.user?.role ?? null,
    method: req.method,
    path: req.originalUrl,
    detail: reason,
    required,
  });

  return res.status(403).json({
    error: 'Forbidden',
    code: 'FORBIDDEN',
    message: reason,
    required,
    yourRole: req.user?.role ?? null,
  });
}

function ensureAuthenticated(req, res) {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized', code: 'NO_TOKEN', message: 'Please sign in to continue.' });
    return false;
  }
  return true;
}

/** Allow the request only if the user has ONE of the given roles. */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!ensureAuthenticated(req, res)) return undefined;
    if (allowedRoles.includes(req.user.role)) return next();
    return deny(req, res, {
      reason: `This action needs the ${allowedRoles.join(' or ')} role.`,
      required: { roles: allowedRoles },
    });
  };
}

/** Allow the request only if the user has ALL of the given permissions. */
function requirePermission(...needed) {
  return (req, res, next) => {
    if (!ensureAuthenticated(req, res)) return undefined;
    const missing = needed.filter((p) => !req.user.permissions.includes(p));
    if (missing.length === 0) return next();
    return deny(req, res, {
      reason: `Missing permission: ${missing.join(', ')}.`,
      required: { permissions: needed, missing },
    });
  };
}

module.exports = { authorizeRoles, requirePermission };
