export function timeAgo(iso) {
  if (!iso) return 'never';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 45) return 'just now';
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
  if (diff < 86400 * 7) return `${Math.round(diff / 86400)} d ago`;
  return formatDate(iso);
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AUDIT_LABELS = {
  LOGIN_SUCCESS: 'Signed in',
  LOGIN_FAILED: 'Failed sign-in',
  ACCESS_DENIED: 'Access denied',
  ROLE_CHANGED: 'Role changed',
  STATUS_CHANGED: 'Status changed',
  USER_CREATED: 'User created',
  USER_DELETED: 'User deleted',
};

export const AUDIT_TONE = {
  LOGIN_SUCCESS: 'ok',
  LOGIN_FAILED: 'warn',
  ACCESS_DENIED: 'bad',
  ROLE_CHANGED: 'info',
  STATUS_CHANGED: 'info',
  USER_CREATED: 'ok',
  USER_DELETED: 'warn',
};
