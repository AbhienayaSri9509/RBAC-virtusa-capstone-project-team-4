import http from './http';

export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }, { skipAuthRedirect: true }),
  register: (payload) => http.post('/auth/register', payload, { skipAuthRedirect: true }),
  me: () => http.get('/auth/me', { skipAuthRedirect: true }),
};

export const profileApi = {
  get: () => http.get('/profile'),
  update: (payload) => http.put('/profile', payload),
  changePassword: (payload) => http.put('/profile/password', payload),
};

export const tasksApi = {
  list: () => http.get('/tasks'),
  create: (payload) => http.post('/tasks', payload),
  update: (id, payload) => http.patch(`/tasks/${id}`, payload),
  remove: (id) => http.delete(`/tasks/${id}`),
};

export const usersApi = {
  list: (params) => http.get('/users', { params }),
  create: (payload) => http.post('/users', payload),
  update: (id, payload) => http.patch(`/users/${id}`, payload),
  remove: (id) => http.delete(`/users/${id}`),
};

export const adminApi = {
  stats: (opts = {}) => http.get('/admin/stats', opts),
  auditLogs: (params) => http.get('/admin/audit-logs', { params }),
  roles: () => http.get('/admin/roles'),
};
