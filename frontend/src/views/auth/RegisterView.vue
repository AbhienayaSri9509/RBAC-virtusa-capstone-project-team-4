<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { errorMessage } from '@/api/http';
import { useToast } from '@/composables/useToast';

const auth = useAuthStore();
const router = useRouter();
const toast = useToast();

const form = reactive({ name: '', email: '', department: '', password: '' });
const fieldErrors = ref({});
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  fieldErrors.value = {};
  loading.value = true;
  try {
    await auth.register({ ...form });
    toast.success('Account created. You are signed in as a regular user.');
    router.replace(auth.homeRoute);
  } catch (err) {
    fieldErrors.value = err.response?.data?.fields ?? {};
    error.value = errorMessage(err, 'Could not create the account.');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="form-card">
    <h1>Create account</h1>
    <p class="muted">
      Self sign-up always creates a <strong>regular user</strong>. Only an administrator can grant admin access.
    </p>

    <form novalidate @submit.prevent="submit">
      <label class="field" :class="{ 'has-error': fieldErrors.name }">
        <span>Full name</span>
        <input v-model="form.name" autocomplete="name" placeholder="e.g. Raveen T" />
        <small v-if="fieldErrors.name">{{ fieldErrors.name }}</small>
      </label>
      <label class="field" :class="{ 'has-error': fieldErrors.email }">
        <span>Email</span>
        <input v-model="form.email" type="email" autocomplete="email" placeholder="you@sec.edu" />
        <small v-if="fieldErrors.email">{{ fieldErrors.email }}</small>
      </label>
      <label class="field">
        <span>Department <em>(optional)</em></span>
        <input v-model="form.department" placeholder="CSE" />
      </label>
      <label class="field" :class="{ 'has-error': fieldErrors.password }">
        <span>Password</span>
        <input v-model="form.password" type="password" autocomplete="new-password" placeholder="At least 6 characters" />
        <small v-if="fieldErrors.password">{{ fieldErrors.password }}</small>
      </label>

      <p v-if="error" class="form-error" role="alert">{{ error }}</p>

      <button class="btn btn--primary btn--block btn--lg" :disabled="loading">
        {{ loading ? 'Creating…' : 'Create account' }}
      </button>
    </form>

    <p class="switch">Already registered? <RouterLink :to="{ name: 'login' }">Sign in</RouterLink></p>
  </div>
</template>
