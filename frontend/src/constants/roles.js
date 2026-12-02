/**
 * Role & permission data on the client.
 *
 * These mirror backend/src/config/roles.js. The client uses them only to
 * decide what to SHOW; the real list of permissions for the signed-in
 * user always comes from the server (/api/auth/me), and the server
 * enforces every rule again.
 */

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
});

export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: 'dashboard:view',
  PROFILE_VIEW: 'profile:view',
  PROFILE_EDIT: 'profile:edit',
  TASKS_VIEW: 'tasks:view',
  TASKS_MANAGE: 'tasks:manage',
  USERS_VIEW: 'users:view',
  USERS_MANAGE: 'users:manage',
  ROLES_VIEW: 'roles:view',
  AUDIT_VIEW: 'audit:view',
  STATS_VIEW: 'stats:view',
});

export const ROLE_META = Object.freeze({
  [ROLES.ADMIN]: {
    label: 'Administrator',
    short: 'Admin',
    home: { name: 'admin-dashboard' },
  },
  [ROLES.USER]: {
    label: 'Regular user',
    short: 'User',
    home: { name: 'user-dashboard' },
  },
});

export const roleLabel = (role) => ROLE_META[role]?.label ?? role;
