<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { roleLabel } from '@/constants/roles';
import AppIcon from '@/components/AppIcon.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const from = computed(() => route.query.from || null);
const api = computed(() => route.query.api || null);
const kind = computed(() => route.query.kind || (api.value ? 'api' : null));
const need = computed(() => (route.query.need ? String(route.query.need).split(',') : []));

const explanation = computed(() => {
  if (kind.value === 'role') return `This page is only for: ${need.value.map(roleLabel).join(', ')}.`;
  if (kind.value === 'permission') return 'Your role does not include the permission this page needs.';
  if (kind.value === 'api') return 'The server refused the request (HTTP 403).';
  return 'You do not have access to that page.';
});

function goHome() {
  router.replace(auth.homeRoute);
}

function switchAccount() {
  auth.logout();
  router.replace({ name: 'login', query: from.value ? { redirect: from.value } : {} });
}
</script>

<template>
  <div class="page error-page">
    <div class="error-page__code">
      <AppIcon name="lock" :size="28" />
      <span>403</span>
    </div>
    <h1>You can't open this page</h1>
    <p class="lead">{{ explanation }}</p>

    <dl class="error-facts">
      <div v-if="from"><dt>Tried to open</dt><dd><code>{{ from }}</code></dd></div>
      <div v-if="api"><dt>Blocked request</dt><dd><code>{{ api }}</code></dd></div>
      <div v-if="kind === 'permission' && need.length"><dt>Needs permission</dt><dd><code v-for="p in need" :key="p" class="perm">{{ p }}</code></dd></div>
      <div><dt>Signed in as</dt><dd>{{ auth.user?.email }} · <strong>{{ roleLabel(auth.role) }}</strong></dd></div>
    </dl>

    <div class="error-actions">
      <button class="btn btn--primary" @click="goHome"><AppIcon name="arrowLeft" :size="16" /> Back to my dashboard</button>
      <button class="btn" @click="switchAccount">Sign in with another account</button>
    </div>
    <p class="hint">This attempt was blocked in the browser. Direct API calls are also blocked and logged by the server.</p>
  </div>
</template>
