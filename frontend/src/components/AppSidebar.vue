<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { NAVIGATION } from '@/config/navigation';
import { checkAccess } from '@/utils/access';
import AppIcon from './AppIcon.vue';
import RoleBadge from './RoleBadge.vue';

defineProps({ open: { type: Boolean, default: false } });
const emit = defineEmits(['close']);

const router = useRouter();
const auth = useAuthStore();

/**
 * Navigation visibility rule: show an item only if the user could
 * actually open its route. Same check the router guard uses.
 */
const sections = computed(() =>
  NAVIGATION.map((section) => ({
    ...section,
    items: section.items.filter((item) => checkAccess(router.resolve(item.to).meta, auth).allowed),
  })).filter((section) => section.items.length > 0),
);

const initials = computed(() =>
  (auth.user?.name ?? '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase(),
);

function signOut() {
  auth.logout();
  router.push({ name: 'login' });
}
</script>

<template>
  <aside class="sidebar" :class="{ 'is-open': open }">
    <div class="sidebar__brand">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--accent)" />
        <path d="M9 25V13a7 7 0 0 1 14 0v12" fill="none" stroke="#15181d" stroke-width="2.6" />
        <path d="M13 25v-7h6v7" fill="none" stroke="#15181d" stroke-width="2.2" />
      </svg>
      <div>
        <strong>Gatehouse</strong>
        <span>{{ auth.isAdmin ? 'Admin console' : 'Member workspace' }}</span>
      </div>
      <button class="sidebar__close" aria-label="Close menu" @click="emit('close')">
        <AppIcon name="x" />
      </button>
    </div>

    <nav class="sidebar__nav" aria-label="Main">
      <div v-for="section in sections" :key="section.section" class="sidebar__section">
        <p class="sidebar__label">{{ section.section }}</p>
        <RouterLink
          v-for="item in section.items"
          :key="item.label"
          :to="item.to"
          class="sidebar__link"
          @click="emit('close')"
        >
          <AppIcon :name="item.icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </div>
    </nav>

    <div class="sidebar__footer">
      <div class="sidebar__me">
        <span class="avatar">{{ initials }}</span>
        <div>
          <strong>{{ auth.user?.name }}</strong>
          <RoleBadge :role="auth.role" short />
        </div>
      </div>
      <button class="btn btn--ghost-dark btn--block" @click="signOut">
        <AppIcon name="logout" :size="16" /> Sign out
      </button>
    </div>
  </aside>
</template>
