<script setup>
import { watchEffect } from 'vue';
import { useAuthStore } from '@/stores/auth';
import ToastHost from '@/components/ToastHost.vue';

const auth = useAuthStore();

// The accent colour of the whole app follows the signed-in role,
// so admins and regular users can tell their areas apart at a glance.
watchEffect(() => {
  document.documentElement.dataset.role = auth.role ?? 'guest';
});
</script>

<template>
  <RouterView />
  <ToastHost />
</template>
