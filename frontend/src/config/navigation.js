/**
 * Navigation definition. Items carry NO role logic of their own —
 * visibility is computed from the target route's meta (see
 * utils/access.js), so the sidebar always matches what the guard allows.
 */
export const NAVIGATION = [
  {
    section: 'Administration',
    items: [
      { label: 'Overview', to: { name: 'admin-dashboard' }, icon: 'grid' },
      { label: 'Users', to: { name: 'admin-users' }, icon: 'users' },
      { label: 'Roles & permissions', to: { name: 'admin-roles' }, icon: 'shield' },
      { label: 'Audit log', to: { name: 'admin-audit' }, icon: 'scroll' },
    ],
  },
  {
    section: 'Workspace',
    items: [
      { label: 'Dashboard', to: { name: 'user-dashboard' }, icon: 'grid' },
      { label: 'My tasks', to: { name: 'user-tasks' }, icon: 'check' },
    ],
  },
  {
    section: 'Account',
    items: [{ label: 'Profile', to: { name: 'profile' }, icon: 'user' }],
  },
];
