import { reactive } from 'vue';

const state = reactive({ items: [] });
let seq = 0;

function push(message, tone = 'info', timeout = 3200) {
  const id = ++seq;
  state.items.push({ id, message, tone });
  setTimeout(() => dismiss(id), timeout);
}

function dismiss(id) {
  const i = state.items.findIndex((t) => t.id === id);
  if (i !== -1) state.items.splice(i, 1);
}

export function useToast() {
  return {
    items: state.items,
    dismiss,
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error', 4500),
    info: (m) => push(m, 'info'),
  };
}
