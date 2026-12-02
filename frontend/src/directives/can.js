import { useAuthStore } from '@/stores/auth';

/**
 * Element-level permission check.
 *
 *   <button v-can="'users:manage'">Delete</button>
 *   <section v-can="['users:view', 'users:manage']">…</section>
 *
 * Hides the element when the permission is missing. This is purely
 * cosmetic — the backend re-checks every request.
 */
function apply(el, binding) {
  const auth = useAuthStore();
  const allowed = auth.can(binding.value);
  if (!el.__vCanDisplay) el.__vCanDisplay = el.style.display || '';
  el.style.display = allowed ? el.__vCanDisplay : 'none';
  if (allowed) el.removeAttribute('aria-hidden');
  else el.setAttribute('aria-hidden', 'true');
}

export const vCan = {
  mounted: apply,
  updated: apply,
};
