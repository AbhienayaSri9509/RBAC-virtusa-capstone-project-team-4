<script setup>
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { errorMessage } from '@/api/http';
import { useToast } from '@/composables/useToast';
import AppIcon from '@/components/AppIcon.vue';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const toast = useToast();

const form = reactive({ email: '', password: '' });
const loading = ref(false);
const error = ref('');

const notice = computed(() => {
  if (route.query.reason === 'expired') return 'Your session ended. Sign in again to continue.';
  if (route.query.reason === 'suspended') return 'That account was suspended by an administrator.';
  if (route.query.redirect) return `Sign in to open ${route.query.redirect}`;
  return '';
});

const DEMO = [
  { label: 'Administrator', email: 'admin@sec.edu', password: 'Admin@123', hint: 'Users, roles, audit log' },
  { label: 'Regular user', email: 'user@sec.edu', password: 'User@123', hint: 'Dashboard, tasks, profile' },
];

function fill(account) {
  form.email = account.email;
  form.password = account.password;
  error.value = '';
}

async function submit() {
  error.value = '';
  if (!form.email || !form.password) {
    error.value = 'Enter your email and password.';
    return;
  }
  loading.value = true;
  try {
    await auth.login(form.email.trim(), form.password);
    toast.success(`Welcome back, ${auth.user.name.split(' ')[0]}.`);
    const target = typeof route.query.redirect === 'string' ? route.query.redirect : null;
    // The guard re-checks the redirect target, so a user can't be sent to an admin page.
    await router.replace(target || auth.homeRoute);
  } catch (err) {
    error.value = errorMessage(err, 'Could not sign in.');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="form-card">
    <h1>Sign in</h1>
    <p class="muted">Use your portal account. Your role decides where you land.</p>

    <p v-if="notice" class="notice"><AppIcon name="lock" :size="16" /> {{ notice }}</p>

    <form novalidate @submit.prevent="submit">
      <label class="field">
        <span>Email</span>
        <input v-model="form.email" type="email" autocomplete="username" placeholder="you@sec.edu" />
      </label>
      <label class="field">
        <span>Password</span>
        <input v-model="form.password" type="password" autocomplete="current-password" placeholder="••••••••" />
      </label>

      <p v-if="error" class="form-error" role="alert">{{ error }}</p>

      <button class="btn btn--primary btn--block btn--lg" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>

    <div class="demo">
      <p class="demo__title">Demo accounts — click to fill</p>
      <button v-for="a in DEMO" :key="a.email" type="button" class="demo__row" @click="fill(a)">
        <div>
          <strong>{{ a.label }}</strong>
          <span>{{ a.hint }}</span>
        </div>
        <code>{{ a.email }} · {{ a.password }}</code>
      </button>
    </div>

    <p class="switch">
      New here? <RouterLink :to="{ name: 'register' }">Create a user account</RouterLink>
    </p>
  </div>
</template>
