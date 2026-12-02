<script setup>
import { reactive, ref } from 'vue';
import { profileApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import { useAuthStore } from '@/stores/auth';
import { useToast } from '@/composables/useToast';
import { formatDate } from '@/utils/format';
import { PERMISSIONS } from '@/constants/roles';
import PageHeader from '@/components/PageHeader.vue';
import RoleBadge from '@/components/RoleBadge.vue';

const auth = useAuthStore();
const toast = useToast();

const form = reactive({ name: auth.user?.name ?? '', department: auth.user?.department ?? '' });
const pw = reactive({ currentPassword: '', newPassword: '' });
const savingProfile = ref(false);
const savingPw = ref(false);
const pwErrors = ref({});

async function saveProfile() {
  savingProfile.value = true;
  try {
    await profileApi.update({ ...form });
    await auth.refresh();
    toast.success('Profile saved.');
  } catch (err) {
    toast.error(errorMessage(err));
  } finally {
    savingProfile.value = false;
  }
}

async function savePassword() {
  savingPw.value = true;
  pwErrors.value = {};
  try {
    await profileApi.changePassword({ ...pw });
    pw.currentPassword = '';
    pw.newPassword = '';
    toast.success('Password changed.');
  } catch (err) {
    pwErrors.value = err.response?.data?.fields ?? {};
    toast.error(errorMessage(err));
  } finally {
    savingPw.value = false;
  }
}
</script>

<template>
  <div class="page page--narrow">
    <PageHeader eyebrow="Account" title="Profile" lead="Shared page — both roles can open it, each sees only their own data." />

    <section class="card profile-head">
      <div>
        <h2>{{ auth.user?.name }}</h2>
        <p class="muted">{{ auth.user?.email }} · member since {{ formatDate(auth.user?.createdAt) }}</p>
      </div>
      <RoleBadge :role="auth.role" />
    </section>

    <form class="card stack" @submit.prevent="saveProfile">
      <h3>Details</h3>
      <label class="field"><span>Full name</span><input v-model="form.name" :disabled="!auth.can(PERMISSIONS.PROFILE_EDIT)" /></label>
      <label class="field"><span>Department</span><input v-model="form.department" :disabled="!auth.can(PERMISSIONS.PROFILE_EDIT)" /></label>
      <label class="field">
        <span>Role</span>
        <input :value="auth.isAdmin ? 'Administrator' : 'Regular user'" disabled />
        <small class="muted">Only an administrator can change roles.</small>
      </label>
      <div><button v-can="PERMISSIONS.PROFILE_EDIT" class="btn btn--primary" :disabled="savingProfile">{{ savingProfile ? 'Saving…' : 'Save details' }}</button></div>
    </form>

    <form v-can="PERMISSIONS.PROFILE_EDIT" class="card stack" @submit.prevent="savePassword">
      <h3>Password</h3>
      <label class="field" :class="{ 'has-error': pwErrors.currentPassword }">
        <span>Current password</span><input v-model="pw.currentPassword" type="password" autocomplete="current-password" />
        <small v-if="pwErrors.currentPassword">{{ pwErrors.currentPassword }}</small>
      </label>
      <label class="field" :class="{ 'has-error': pwErrors.newPassword }">
        <span>New password</span><input v-model="pw.newPassword" type="password" autocomplete="new-password" />
        <small v-if="pwErrors.newPassword">{{ pwErrors.newPassword }}</small>
      </label>
      <div><button class="btn" :disabled="savingPw">{{ savingPw ? 'Updating…' : 'Change password' }}</button></div>
    </form>

    <section class="card">
      <h3>Your permissions</h3>
      <div class="perm-list"><code v-for="p in auth.permissions" :key="p" class="perm">{{ p }}</code></div>
    </section>
  </div>
</template>
