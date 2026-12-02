<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { usersApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import { useAuthStore } from '@/stores/auth';
import { useToast } from '@/composables/useToast';
import { ROLES, PERMISSIONS, roleLabel } from '@/constants/roles';
import { formatDate, timeAgo } from '@/utils/format';
import PageHeader from '@/components/PageHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const auth = useAuthStore();
const toast = useToast();

const users = ref([]);
const loading = ref(true);
const filters = reactive({ search: '', role: '' });
const showForm = ref(false);
const form = reactive({ name: '', email: '', password: '', role: ROLES.USER, department: '' });
const fieldErrors = ref({});
const saving = ref(false);

const canManage = computed(() => auth.can(PERMISSIONS.USERS_MANAGE));

async function load() {
  loading.value = true;
  try {
    const { data } = await usersApi.list({ search: filters.search || undefined, role: filters.role || undefined });
    users.value = data.users;
  } catch (err) {
    toast.error(errorMessage(err));
  } finally {
    loading.value = false;
  }
}

let t;
watch(filters, () => {
  clearTimeout(t);
  t = setTimeout(load, 250);
});
onMounted(load);

async function createUser() {
  saving.value = true;
  fieldErrors.value = {};
  try {
    const { data } = await usersApi.create({ ...form });
    users.value.unshift(data.user);
    toast.success(`${data.user.name} added as ${roleLabel(data.user.role).toLowerCase()}.`);
    Object.assign(form, { name: '', email: '', password: '', role: ROLES.USER, department: '' });
    showForm.value = false;
  } catch (err) {
    fieldErrors.value = err.response?.data?.fields ?? {};
    toast.error(errorMessage(err));
  } finally {
    saving.value = false;
  }
}

async function patch(user, changes, message) {
  try {
    const { data } = await usersApi.update(user.id, changes);
    Object.assign(user, data.user);
    toast.success(message);
  } catch (err) {
    toast.error(errorMessage(err));
    await load(); // put the select back to the real value
  }
}

const changeRole = (user, role) => patch(user, { role }, `${user.name} is now ${roleLabel(role).toLowerCase()}.`);
const toggleStatus = (user) => {
  const status = user.status === 'active' ? 'suspended' : 'active';
  return patch(user, { status }, `${user.name} ${status === 'active' ? 'reactivated' : 'suspended'}.`);
};

async function remove(user) {
  if (!window.confirm(`Delete ${user.name}? This also deletes their tasks.`)) return;
  try {
    await usersApi.remove(user.id);
    users.value = users.value.filter((u) => u.id !== user.id);
    toast.success(`${user.name} deleted.`);
  } catch (err) {
    toast.error(errorMessage(err));
  }
}
</script>

<template>
  <div class="page">
    <PageHeader
      eyebrow="Administrator"
      title="Users"
      lead="Role changes apply on the user's very next request — the server re-reads the role every time."
    >
      <template #actions>
        <button v-can="PERMISSIONS.USERS_MANAGE" class="btn btn--primary" @click="showForm = !showForm">
          <AppIcon :name="showForm ? 'x' : 'plus'" :size="16" /> {{ showForm ? 'Close' : 'Add user' }}
        </button>
      </template>
    </PageHeader>

    <Transition name="drop">
      <form v-if="showForm" class="card form-grid" novalidate @submit.prevent="createUser">
        <label class="field" :class="{ 'has-error': fieldErrors.name }">
          <span>Full name</span><input v-model="form.name" />
          <small v-if="fieldErrors.name">{{ fieldErrors.name }}</small>
        </label>
        <label class="field" :class="{ 'has-error': fieldErrors.email }">
          <span>Email</span><input v-model="form.email" type="email" />
          <small v-if="fieldErrors.email">{{ fieldErrors.email }}</small>
        </label>
        <label class="field" :class="{ 'has-error': fieldErrors.password }">
          <span>Temporary password</span><input v-model="form.password" type="text" />
          <small v-if="fieldErrors.password">{{ fieldErrors.password }}</small>
        </label>
        <label class="field">
          <span>Role</span>
          <select v-model="form.role">
            <option :value="ROLES.USER">Regular user</option>
            <option :value="ROLES.ADMIN">Administrator</option>
          </select>
        </label>
        <label class="field">
          <span>Department</span><input v-model="form.department" />
        </label>
        <div class="form-grid__actions">
          <button class="btn btn--primary" :disabled="saving">{{ saving ? 'Saving…' : 'Create user' }}</button>
        </div>
      </form>
    </Transition>

    <section class="card card--flush">
      <div class="toolbar">
        <label class="search">
          <AppIcon name="search" :size="16" />
          <input v-model="filters.search" placeholder="Search name or email" />
        </label>
        <div class="segmented">
          <button :class="{ on: filters.role === '' }" @click="filters.role = ''">All</button>
          <button :class="{ on: filters.role === ROLES.ADMIN }" @click="filters.role = ROLES.ADMIN">Admins</button>
          <button :class="{ on: filters.role === ROLES.USER }" @click="filters.role = ROLES.USER">Users</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Last sign-in</th>
              <th v-if="canManage" class="right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && !users.length"><td colspan="6" class="empty">Loading…</td></tr>
            <tr v-else-if="!users.length"><td colspan="6" class="empty">No users match.</td></tr>
            <tr v-for="u in users" :key="u.id" :class="{ dim: u.status !== 'active' }">
              <td>
                <div class="who">
                  <strong>{{ u.name }} <em v-if="u.id === auth.user?.id" class="you">you</em></strong>
                  <span>{{ u.email }}</span>
                </div>
              </td>
              <td>
                <select
                  v-if="canManage"
                  class="select-inline"
                  :class="`select-inline--${u.role}`"
                  :value="u.role"
                  :disabled="u.id === auth.user?.id"
                  @change="changeRole(u, $event.target.value)"
                >
                  <option :value="ROLES.ADMIN">Administrator</option>
                  <option :value="ROLES.USER">Regular user</option>
                </select>
                <span v-else>{{ roleLabel(u.role) }}</span>
              </td>
              <td>
                <span class="status" :class="`status--${u.status}`">{{ u.status }}</span>
              </td>
              <td class="muted">{{ formatDate(u.createdAt) }}</td>
              <td class="muted">{{ timeAgo(u.lastLoginAt) }}</td>
              <td v-if="canManage" class="right">
                <div class="row-actions">
                  <button
                    class="btn btn--small"
                    :disabled="u.id === auth.user?.id"
                    :title="u.status === 'active' ? 'Suspend' : 'Reactivate'"
                    @click="toggleStatus(u)"
                  >
                    <AppIcon :name="u.status === 'active' ? 'ban' : 'check'" :size="15" />
                    {{ u.status === 'active' ? 'Suspend' : 'Activate' }}
                  </button>
                  <button
                    class="btn btn--small btn--danger"
                    :disabled="u.id === auth.user?.id"
                    title="Delete"
                    @click="remove(u)"
                  >
                    <AppIcon name="trash" :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
