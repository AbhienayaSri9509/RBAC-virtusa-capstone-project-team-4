<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { tasksApi, adminApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import { useAuthStore } from '@/stores/auth';
import PageHeader from '@/components/PageHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const auth = useAuthStore();
const router = useRouter();

const tasks = ref([]);
const loading = ref(true);
const probe = ref(null);
const probing = ref(false);

onMounted(async () => {
  try {
    tasks.value = (await tasksApi.list()).data.tasks;
  } finally {
    loading.value = false;
  }
});

const open = computed(() => tasks.value.filter((t) => !t.done));
const done = computed(() => tasks.value.filter((t) => t.done).length);
const pct = computed(() => (tasks.value.length ? Math.round((done.value / tasks.value.length) * 100) : 0));

/** Show the backend layer: call an admin endpoint directly and display the 403. */
async function probeApi() {
  probing.value = true;
  probe.value = null;
  try {
    const res = await adminApi.stats({ skipForbiddenRedirect: true });
    probe.value = { status: res.status, body: { note: 'Allowed (unexpected for a regular user)' } };
  } catch (err) {
    probe.value = err.response
      ? { status: err.response.status, body: err.response.data }
      : { status: 'ERR', body: { message: errorMessage(err) } };
  } finally {
    probing.value = false;
  }
}

function tryAdminPage() {
  router.push({ name: 'admin-users' });
}
</script>

<template>
  <div class="page">
    <PageHeader
      eyebrow="Workspace"
      :title="`Hi ${auth.user?.name?.split(' ')[0]}`"
      lead="Your personal space. Only you can see your tasks."
    />

    <section class="stats stats--3">
      <article class="stat">
        <p class="stat__label">Open tasks</p>
        <p class="stat__value">{{ loading ? '–' : open.length }}</p>
        <p class="stat__meta">{{ done }} completed</p>
      </article>
      <article class="stat">
        <p class="stat__label">Progress</p>
        <p class="stat__value">{{ loading ? '–' : `${pct}%` }}</p>
        <div class="bar"><span :style="{ width: `${pct}%` }" /></div>
      </article>
      <article class="stat">
        <p class="stat__label">Your role</p>
        <p class="stat__value stat__value--sm">Regular user</p>
        <p class="stat__meta">{{ auth.permissions.length }} permissions</p>
      </article>
    </section>

    <div class="split">
      <section class="card">
        <header class="card__head">
          <h2>Up next</h2>
          <RouterLink :to="{ name: 'user-tasks' }" class="link-arrow">All tasks <AppIcon name="arrowRight" :size="14" /></RouterLink>
        </header>
        <p v-if="!loading && !open.length" class="empty">Nothing open. Add something on the tasks page.</p>
        <ul class="task-preview">
          <li v-for="t in open.slice(0, 5)" :key="t.id">
            <span class="prio" :class="`prio--${t.priority}`">{{ t.priority }}</span>
            {{ t.title }}
          </li>
        </ul>
      </section>

      <section class="card">
        <header class="card__head"><h2>What you can do</h2></header>
        <div class="perm-list">
          <code v-for="p in auth.permissions" :key="p" class="perm">{{ p }}</code>
        </div>
        <p class="hint">Sent by the server when you signed in. The sidebar is built from this list.</p>
      </section>
    </div>

    <section class="card probe">
      <header class="card__head">
        <div>
          <h2>See the protection work</h2>
          <p class="muted">Two layers stop a regular user from reaching admin areas. Try both.</p>
        </div>
      </header>
      <div class="probe__grid">
        <div class="probe__item">
          <p class="probe__step">Layer 1 · Vue route guard</p>
          <p>Open <code>/admin/users</code>. The guard sees you lack the <code>admin</code> role and sends you to the 403 page before the page loads.</p>
          <button class="btn" @click="tryAdminPage"><AppIcon name="lock" :size="16" /> Open admin page</button>
        </div>
        <div class="probe__item">
          <p class="probe__step">Layer 2 · Express middleware</p>
          <p>Call <code>GET /api/admin/stats</code> directly, skipping the UI. <code>authorizeRoles('admin')</code> answers 403 and logs it.</p>
          <button class="btn" :disabled="probing" @click="probeApi">
            <AppIcon name="activity" :size="16" /> {{ probing ? 'Calling…' : 'Call admin API' }}
          </button>
        </div>
      </div>
      <Transition name="drop">
        <pre v-if="probe" class="response"><span class="response__status" :class="{ bad: probe.status >= 400 }">HTTP {{ probe.status }}</span>
{{ JSON.stringify(probe.body, null, 2) }}</pre>
      </Transition>
    </section>
  </div>
</template>
