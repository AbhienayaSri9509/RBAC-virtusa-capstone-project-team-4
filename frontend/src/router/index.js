import { createRouter, createWebHistory } from 'vue-router';
import { ROLES, PERMISSIONS } from '@/constants/roles';
import { installGuards } from './guards';
import { useAuthStore } from '@/stores/auth';

import AppLayout from '@/layouts/AppLayout.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';

const routes = [
  {
    path: '/login',
    component: AuthLayout,
    meta: { guestOnly: true },
    children: [{ path: '', name: 'login', component: () => import('@/views/auth/LoginView.vue'), meta: { title: 'Sign in' } }],
  },
  {
    path: '/register',
    component: AuthLayout,
    meta: { guestOnly: true },
    children: [{ path: '', name: 'register', component: () => import('@/views/auth/RegisterView.vue'), meta: { title: 'Create account' } }],
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      // "/" sends each role to its own home page
      {
        path: '',
        name: 'home',
        component: { render: () => null },
        beforeEnter: () => useAuthStore().homeRoute,
      },

      // ---- Administrator area ----
      {
        path: 'admin',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/AdminDashboard.vue'),
        meta: { title: 'Admin overview', roles: [ROLES.ADMIN], permission: PERMISSIONS.STATS_VIEW },
      },
      {
        path: 'admin/users',
        name: 'admin-users',
        component: () => import('@/views/admin/UsersView.vue'),
        meta: { title: 'Users', roles: [ROLES.ADMIN], permission: PERMISSIONS.USERS_VIEW },
      },
      {
        path: 'admin/roles',
        name: 'admin-roles',
        component: () => import('@/views/admin/RolesView.vue'),
        meta: { title: 'Roles & permissions', roles: [ROLES.ADMIN], permission: PERMISSIONS.ROLES_VIEW },
      },
      {
        path: 'admin/audit',
        name: 'admin-audit',
        component: () => import('@/views/admin/AuditLogView.vue'),
        meta: { title: 'Audit log', roles: [ROLES.ADMIN], permission: PERMISSIONS.AUDIT_VIEW },
      },

      // ---- Regular user area ----
      {
        path: 'dashboard',
        name: 'user-dashboard',
        component: () => import('@/views/user/UserDashboard.vue'),
        meta: { title: 'Dashboard', roles: [ROLES.USER], permission: PERMISSIONS.DASHBOARD_VIEW },
      },
      {
        path: 'tasks',
        name: 'user-tasks',
        component: () => import('@/views/user/TasksView.vue'),
        meta: { title: 'My tasks', roles: [ROLES.USER], permission: PERMISSIONS.TASKS_VIEW },
      },

      // ---- Shared (any signed-in role) ----
      {
        path: 'profile',
        name: 'profile',
        component: () => import('@/views/shared/ProfileView.vue'),
        meta: { title: 'Profile', permission: PERMISSIONS.PROFILE_VIEW },
      },
      {
        path: 'unauthorized',
        name: 'unauthorized',
        component: () => import('@/views/errors/UnauthorizedView.vue'),
        meta: { title: 'Access denied' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/errors/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

installGuards(router);

export default router;
