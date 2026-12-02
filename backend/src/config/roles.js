/**
 * Single source of truth for roles and permissions on the server.
 *
 * Roles are coarse ("who are you"), permissions are fine-grained
 * ("what may you do"). Routes check permissions wherever possible, so a
 * new role can be added later just by giving it a permission list.
 */

const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
});

const PERMISSIONS = Object.freeze({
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

const PERMISSION_DESCRIPTIONS = Object.freeze({
  [PERMISSIONS.DASHBOARD_VIEW]: 'Open the dashboard for their role',
  [PERMISSIONS.PROFILE_VIEW]: 'View their own profile',
  [PERMISSIONS.PROFILE_EDIT]: 'Edit their own profile and password',
  [PERMISSIONS.TASKS_VIEW]: 'See their personal task list',
  [PERMISSIONS.TASKS_MANAGE]: 'Create, complete and delete their tasks',
  [PERMISSIONS.USERS_VIEW]: 'List every account in the portal',
  [PERMISSIONS.USERS_MANAGE]: 'Create users, change roles, suspend or delete',
  [PERMISSIONS.ROLES_VIEW]: 'See the role and permission matrix',
  [PERMISSIONS.AUDIT_VIEW]: 'Read the security audit log',
  [PERMISSIONS.STATS_VIEW]: 'See portal-wide statistics',
});

const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.ADMIN]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROFILE_VIEW,
    PERMISSIONS.PROFILE_EDIT,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.ROLES_VIEW,
    PERMISSIONS.AUDIT_VIEW,
    PERMISSIONS.STATS_VIEW,
  ],
  [ROLES.USER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROFILE_VIEW,
    PERMISSIONS.PROFILE_EDIT,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.TASKS_MANAGE,
  ],
});

const ROLE_LABELS = Object.freeze({
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.USER]: 'Regular user',
});

function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] ? [...ROLE_PERMISSIONS[role]] : [];
}

function isValidRole(role) {
  return Object.values(ROLES).includes(role);
}

module.exports = {
  ROLES,
  PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  ROLE_PERMISSIONS,
  ROLE_LABELS,
  getPermissionsForRole,
  isValidRole,
};
