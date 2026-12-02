import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { authApi } from '@/api/services';
import { TOKEN_KEY } from '@/api/http';
import { ROLES, ROLE_META } from '@/constants/roles';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY));
  const user = ref(null);
  const permissions = ref([]);
  const ready = ref(false);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const role = computed(() => user.value?.role ?? null);
  const isAdmin = computed(() => role.value === ROLES.ADMIN);
  const homeRoute = computed(() => ROLE_META[role.value]?.home ?? { name: 'login' });

  function setSession(data) {
    token.value = data.token;
    user.value = data.user;
    permissions.value = data.permissions ?? [];
    localStorage.setItem(TOKEN_KEY, data.token);
  }

  function clearSession() {
    token.value = null;
    user.value = null;
    permissions.value = [];
    localStorage.removeItem(TOKEN_KEY);
  }

  /** Restore the session on page load (called once by the router guard). */
  async function init() {
    if (token.value) {
      try {
        await refresh();
      } catch {
        clearSession();
      }
    }
    ready.value = true;
  }

  async function refresh() {
    const { data } = await authApi.me();
    user.value = data.user;
    permissions.value = data.permissions;
  }

  async function login(email, password) {
    const { data } = await authApi.login(email, password);
    setSession(data);
  }

  async function register(payload) {
    const { data } = await authApi.register(payload);
    setSession(data);
  }

  function logout() {
    clearSession();
  }

  /** hasRole('admin') or hasRole(['admin', 'user']) → true if ANY match */
  function hasRole(roles) {
    const list = Array.isArray(roles) ? roles : [roles];
    return Boolean(role.value) && list.includes(role.value);
  }

  /** can('users:view') or can(['a', 'b']) → true only if ALL are granted */
  function can(perms) {
    const list = Array.isArray(perms) ? perms : [perms];
    return list.every((p) => permissions.value.includes(p));
  }

  return {
    token,
    user,
    permissions,
    ready,
    isAuthenticated,
    role,
    isAdmin,
    homeRoute,
    init,
    refresh,
    login,
    register,
    logout,
    clearSession,
    hasRole,
    can,
  };
});
