<script setup>
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import AppIcon from '@/components/AppIcon.vue';

const route = useRoute();
const auth = useAuthStore();
</script>

<template>
  <div class="standalone">
    <div class="page error-page">
      <div class="error-page__code error-page__code--muted">
        <AppIcon name="search" :size="28" />
        <span>404</span>
      </div>
      <h1>Nothing lives here</h1>
      <p class="lead">No page matches <code>{{ route.fullPath }}</code>.</p>
      <div class="error-actions">
        <RouterLink class="btn btn--primary" :to="auth.isAuthenticated ? auth.homeRoute : { name: 'login' }">
          <AppIcon name="arrowLeft" :size="16" /> {{ auth.isAuthenticated ? 'Back to my dashboard' : 'Go to sign in' }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>
