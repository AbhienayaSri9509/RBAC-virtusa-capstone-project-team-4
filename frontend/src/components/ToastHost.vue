<script setup>
import { useToast } from '@/composables/useToast';
const toast = useToast();
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <TransitionGroup name="toast">
      <button
        v-for="t in toast.items"
        :key="t.id"
        class="toast"
        :class="`toast--${t.tone}`"
        @click="toast.dismiss(t.id)"
      >
        {{ t.message }}
      </button>
    </TransitionGroup>
  </div>
</template>
