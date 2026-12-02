<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 18 },
});

// Hand-picked stroke icons (24×24 grid)
const ICONS = {
  grid: ['M4 4h7v7H4z', 'M13 4h7v4h-7z', 'M13 10h7v10h-7z', 'M4 13h7v7H4z'],
  users: ['M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20', 'M10 11.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5z', 'M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35', 'M15.5 5.2a3.25 3.25 0 0 1 0 6.1'],
  shield: ['M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z', 'M9 12l2 2 4-4'],
  scroll: ['M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7', 'M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2', 'M9 9h6', 'M9 13h6', 'M9 17h3'],
  check: ['M5 5h14v14H5z', 'M8.5 12l2.5 2.5 4.5-5'],
  user: ['M19 20v-1.5A3.5 3.5 0 0 0 15.5 15h-7A3.5 3.5 0 0 0 5 18.5V20', 'M12 11.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5z'],
  logout: ['M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3', 'M10 16l-4-4 4-4', 'M6 12h10'],
  lock: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3', 'M12 15v2'],
  key: ['M14.5 9.5a4 4 0 1 1-1.2-2.8', 'M13.3 6.7L20 13.4V16h-2.6v-2h-2v-2', 'M7.5 9.5h.01'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'],
  plus: ['M12 5v14', 'M5 12h14'],
  trash: ['M5 7h14', 'M10 11v6', 'M14 11v6', 'M6.5 7l1 13h9l1-13', 'M9.5 7V4.5h5V7'],
  alert: ['M12 4l9 16H3z', 'M12 10v4', 'M12 17h.01'],
  arrowLeft: ['M19 12H5', 'M11 18l-6-6 6-6'],
  arrowRight: ['M5 12h14', 'M13 6l6 6-6 6'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  activity: ['M3 12h4l3-8 4 16 3-8h4'],
  eye: ['M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12z', 'M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  ban: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M5.7 5.7l12.6 12.6'],
};

const paths = computed(() => ICONS[props.name] ?? ICONS.alert);
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="icon"
  >
    <path v-for="(d, i) in paths" :key="i" :d="d" />
  </svg>
</template>
