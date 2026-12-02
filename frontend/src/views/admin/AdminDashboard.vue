<script setup>
import { onMounted, ref } from 'vue';
import { adminApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import { useAuthStore } from '@/stores/auth';
import { timeAgo, AUDIT_LABELS, AUDIT_TONE } from '@/utils/format';
import PageHeader from '@/components/PageHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const auth = useAuthStore();
const stats = ref(null);
const error = ref('');

onMounted(async () => {
  try {
    const { data } = await adminApi.stats();
    stats.value = data;
  } catch (err) {
    error.value = errorMessage(err);
  }
});
</script>

<template>
  <div class="page">
    <PageHeader
      eyebrow="Administrator"
      :title="`Good to see you, ${auth.user?.name?.split(' ')[0]}`"
      lead="Who is in the portal, what they can do, and who tried to go where they shouldn't."
    />

    <p v-if="error" class="form-error">{{ error }}</p>
    <div v-else-if="!stats" class="skeleton-grid"><div v-for="n in 4" :key="n" class="skeleton" /></div>

    <template v-else>
      <section class="stats">
        <article class="stat">
          <p class="stat__label">Accounts</p>
          <p class="stat__value">{{ stats.users.total }}</p>
          <p class="stat__meta">{{ stats.users.admins }} admin · {{ stats.users.regular }} user</p>
        </article>
        <article class="stat">
          <p class="stat__label">Active</p>
          <p class="stat__value">{{ stats.users.active }}</p>
          <p class="stat__meta">{{ stats.users.suspended }} suspended</p>
        </article>
        <article class="stat">
          <p class="stat__label">Sign-ins · 24h</p>
          <p class="stat__value">{{ stats.security.loginsLast24h }}</p>
          <p class="stat__meta">{{ stats.security.failedLoginsLast24h }} failed</p>
        </article>
        <article class="stat stat--alert">
          <p class="stat__label">Blocked requests · 24h</p>
          <p class="stat__value">{{ stats.security.deniedLast24h }}</p>
          <p class="stat__meta">403s from authorization middleware</p>
        </article>
      </section>

      <div class="split">
        <section class="card">
          <header class="card__head">
            <h2>Recent activity</h2>
            <RouterLink :to="{ name: 'admin-audit' }" class="link-arrow">
              Full log <AppIcon name="arrowRight" :size="14" />
            </RouterLink>
          </header>
          <p v-if="!stats.recentActivity.length" class="empty">Nothing yet. Sign in as the regular user and try opening an admin page.</p>
          <ul v-else class="activity">
            <li v-for="log in stats.recentActivity" :key="log.id">
              <span class="pill" :class="`pill--${AUDIT_TONE[log.type]}`">{{ AUDIT_LABELS[log.type] ?? log.type }}</span>
              <div class="activity__body">
                <strong>{{ log.email }}</strong>
                <span v-if="log.path" class="mono">{{ log.method }} {{ log.path }}</span>
                <span v-else-if="log.detail">{{ log.detail }}</span>
              </div>
              <time>{{ timeAgo(log.at) }}</time>
            </li>
          </ul>
        </section>

        <section class="card">
          <header class="card__head"><h2>Shortcuts</h2></header>
          <nav class="shortcuts">
            <RouterLink :to="{ name: 'admin-users' }">
              <AppIcon name="users" />
              <div><strong>Manage users</strong><span>Add accounts, promote, suspend</span></div>
            </RouterLink>
            <RouterLink :to="{ name: 'admin-roles' }">
              <AppIcon name="shield" />
              <div><strong>Permission matrix</strong><span>What each role is allowed to do</span></div>
            </RouterLink>
            <RouterLink :to="{ name: 'admin-audit' }">
              <AppIcon name="scroll" />
              <div><strong>Audit log</strong><span>Sign-ins, role changes, blocked access</span></div>
            </RouterLink>
          </nav>
          <p class="hint">
            Tasks: {{ stats.tasks.done }} of {{ stats.tasks.total }} done across all users. Admins can't open
            anyone's task list — it's private to its owner.
          </p>
        </section>
      </div>
    </template>
  </div>
</template>
