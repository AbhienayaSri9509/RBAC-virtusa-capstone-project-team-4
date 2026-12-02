import { useAuthStore } from '@/stores/auth';
import { checkAccess } from '@/utils/access';

/**
 * Global route guards.
 *
 *  1. Restore the session once (token in localStorage → /api/auth/me).
 *  2. Not signed in + protected route  → /login?redirect=<where they wanted to go>
 *  3. Signed in + guest-only route      → their role's home page
 *  4. Wrong role / missing permission   → /unauthorized (403 page)
 */
export function installGuards(router) {
  router.beforeEach(async (to) => {
    const auth = useAuthStore();
    if (!auth.ready) await auth.init();

    const requiresAuth = to.matched.some((r) => r.meta.requiresAuth);
    const guestOnly = to.matched.some((r) => r.meta.guestOnly);

    if (requiresAuth && !auth.isAuthenticated) {
      return to.name === 'home'
        ? { name: 'login' }
        : { name: 'login', query: { redirect: to.fullPath } };
    }

    if (guestOnly && auth.isAuthenticated) {
      return auth.homeRoute;
    }

    // to.meta is the merged meta of every matched record (parent + child)
    const access = checkAccess(to.meta, auth);
    if (!access.allowed) {
      return {
        name: 'unauthorized',
        query: { from: to.fullPath, need: access.required.join(','), kind: access.reason },
        replace: true,
      };
    }

    return true;
  });

  router.afterEach((to) => {
    const title = to.meta.title;
    document.title = title ? `${title} · Gatehouse` : 'Gatehouse';
  });
}
