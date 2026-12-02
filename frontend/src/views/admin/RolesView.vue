<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { adminApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import PageHeader from '@/components/PageHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const router = useRouter();
const data = ref(null);
const error = ref('');

onMounted(async () => {
  try {
    data.value = (await adminApi.roles()).data;
  } catch (err) {
    error.value = errorMessage(err);
  }
});

// Which frontend pages each role can open, read straight from route meta
const pagesByRole = computed(() => {
  if (!data.value) return {};
  const pages = router
    .getRoutes()
    .filter((r) => r.name && r.meta.title && r.name !== 'not-found' && r.name !== 'unauthorized' && r.path !== '/');
  const out = {};
  for (const role of data.value.roles) {
    out[role.key] = pages.filter((r) => {
      const okRole = !r.meta.roles || r.meta.roles.includes(role.key);
      const perms = r.meta.permission ? [].concat(r.meta.permission) : [];
      const okPerm = perms.every((p) => role.permissions.includes(p));
      const isPublic = !r.meta.requiresAuth && !r.meta.roles && !r.meta.permission;
      return okRole && okPerm && !isPublic;
    });
  }
  return out;
});
</script>

<template>
  <div class="page">
    <PageHeader
      eyebrow="Administrator"
      title="Roles & permissions"
      lead="Roles group permissions. Routes and API endpoints check permissions, so adding a role later is a one-line change."
    />

    <p v-if="error" class="form-error">{{ error }}</p>

    <template v-if="data">
      <section class="role-cards">
        <article v-for="role in data.roles" :key="role.key" class="card role-card" :class="`role-card--${role.key}`">
          <p class="eyebrow">{{ role.key }}</p>
          <h2>{{ role.label }}</h2>
          <p class="muted">{{ role.memberCount }} {{ role.memberCount === 1 ? 'account' : 'accounts' }} · {{ role.permissions.length }} permissions</p>
          <p class="role-card__label">Pages this role can open</p>
          <ul class="page-list">
            <li v-for="r in pagesByRole[role.key]" :key="r.name">
              <span>{{ r.meta.title }}</span><code>{{ r.path }}</code>
            </li>
          </ul>
        </article>
      </section>

      <section class="card card--flush">
        <header class="card__head card__head--pad"><h2>Permission matrix</h2></header>
        <div class="table-wrap">
          <table class="table matrix">
            <thead>
              <tr>
                <th>Permission</th>
                <th>What it allows</th>
                <th v-for="role in data.roles" :key="role.key" class="center">{{ role.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in data.permissions" :key="p.key">
                <td><code class="perm">{{ p.key }}</code></td>
                <td class="muted">{{ p.description }}</td>
                <td v-for="role in data.roles" :key="role.key" class="center">
                  <span v-if="role.permissions.includes(p.key)" class="tick" :class="`tick--${role.key}`">
                    <AppIcon name="check" :size="14" />
                  </span>
                  <span v-else class="dash">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
