import axios from 'axios';

export const TOKEN_KEY = 'gatehouse.token';

const http = axios.create({ baseURL: '/api', timeout: 10000 });

// Attach the JWT to every request
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turn any axios error into a readable message. */
export function errorMessage(err, fallback = 'Something went wrong.') {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running on port 5000?';
  return err?.message || fallback;
}

/**
 * Global handling of 401 / 403 from the API.
 * Called once from main.js (avoids circular imports with router/store).
 *
 * Per-request opt-outs:
 *   { skipAuthRedirect: true }       → don't bounce to /login on 401
 *   { skipForbiddenRedirect: true }  → don't bounce to /unauthorized on 403
 */
export function setupInterceptors(router, getAuthStore) {
  http.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err.response?.status;
      const code = err.response?.data?.code;
      const cfg = err.config || {};
      const current = router.currentRoute.value;

      if (status === 401 && !cfg.skipAuthRedirect) {
        getAuthStore().clearSession();
        if (current.name !== 'login') {
          router.push({ name: 'login', query: { redirect: current.fullPath, reason: 'expired' } });
        }
      }

      if (status === 403 && code === 'ACCOUNT_SUSPENDED') {
        if (!cfg.skipAuthRedirect) {
          getAuthStore().clearSession();
          router.push({ name: 'login', query: { reason: 'suspended' } });
        }
      } else if (status === 403 && !cfg.skipForbiddenRedirect) {
        router.push({
          name: 'unauthorized',
          query: { from: current.fullPath, api: `${cfg.method?.toUpperCase()} /api${cfg.url}` },
        });
      }

      return Promise.reject(err);
    },
  );
}

export default http;
