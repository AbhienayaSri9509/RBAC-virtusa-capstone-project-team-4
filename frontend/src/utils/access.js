/**
 * One function decides whether the signed-in user may open a route.
 * It is used by BOTH the router guard and the sidebar, so navigation
 * visibility and route protection can never drift apart.
 *
 * Route meta options:
 *   requiresAuth: true          → must be signed in
 *   roles: ['admin']            → must have one of these roles
 *   permission: 'users:view'    → must have this permission (string or array = all)
 */
export function checkAccess(meta = {}, auth) {
  if (meta.roles?.length && !auth.hasRole(meta.roles)) {
    return { allowed: false, reason: 'role', required: meta.roles };
  }
  if (meta.permission && !auth.can(meta.permission)) {
    const required = Array.isArray(meta.permission) ? meta.permission : [meta.permission];
    return { allowed: false, reason: 'permission', required };
  }
  return { allowed: true };
}
