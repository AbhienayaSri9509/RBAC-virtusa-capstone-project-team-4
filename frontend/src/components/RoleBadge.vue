<script setup>
import { roleLabel } from '@/constants/roles';
defineProps({
  role: { type: String, required: true },
  short: { type: Boolean, default: false },
});
</script>

<template>
  <span class="role-badge" :class="`role-badge--${role}`">
    <span class="role-badge__dot" />
    {{ short ? role : roleLabel(role) }}
  </span>
</template>
