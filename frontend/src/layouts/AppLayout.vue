<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppSidebar from '@/components/AppSidebar.vue';
import AppIcon from '@/components/AppIcon.vue';
import RoleBadge from '@/components/RoleBadge.vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const route = useRoute();
const menuOpen = ref(false);
watch(() => route.fullPath, () => (menuOpen.value = false));
</script>

<template>
  <div v-if="auth.isAuthenticated" class="shell">
    <AppSidebar :open="menuOpen" @close="menuOpen = false" />
    <div v-if="menuOpen" class="shell__scrim" @click="menuOpen = false" />

    <div class="shell__main">
      <header class="topbar">
        <button class="topbar__menu" aria-label="Open menu" @click="menuOpen = true">
          <AppIcon name="menu" />
        </button>
        <p class="topbar__crumb">
          <span>{{ auth.isAdmin ? 'Admin' : 'Workspace' }}</span>
          <span class="sep">/</span>
          <strong>{{ route.meta.title }}</strong>
        </p>
        <div class="topbar__right">
          <span class="topbar__email">{{ auth.user?.email }}</span>
          <RoleBadge v-if="auth.role" :role="auth.role" />
        </div>
      </header>

      <main class="content">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="route.fullPath" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>
