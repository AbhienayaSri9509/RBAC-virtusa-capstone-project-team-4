<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { tasksApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import { useToast } from '@/composables/useToast';
import { PERMISSIONS } from '@/constants/roles';
import { timeAgo } from '@/utils/format';
import PageHeader from '@/components/PageHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const toast = useToast();
const tasks = ref([]);
const loading = ref(true);
const filter = ref('open');
const draft = reactive({ title: '', priority: 'medium' });
const adding = ref(false);

onMounted(async () => {
  try {
    tasks.value = (await tasksApi.list()).data.tasks;
  } catch (err) {
    toast.error(errorMessage(err));
  } finally {
    loading.value = false;
  }
});

const counts = computed(() => ({
  all: tasks.value.length,
  open: tasks.value.filter((t) => !t.done).length,
  done: tasks.value.filter((t) => t.done).length,
}));

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const visible = computed(() =>
  tasks.value
    .filter((t) => (filter.value === 'all' ? true : filter.value === 'done' ? t.done : !t.done))
    .slice()
    .sort((a, b) => Number(a.done) - Number(b.done) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]),
);

async function add() {
  if (draft.title.trim().length < 2) return;
  adding.value = true;
  try {
    const { data } = await tasksApi.create({ ...draft });
    tasks.value.unshift(data.task);
    draft.title = '';
    if (filter.value === 'done') filter.value = 'open';
  } catch (err) {
    toast.error(errorMessage(err));
  } finally {
    adding.value = false;
  }
}

async function toggle(task) {
  const previous = task.done;
  task.done = !task.done; // optimistic
  try {
    await tasksApi.update(task.id, { done: task.done });
  } catch (err) {
    task.done = previous;
    toast.error(errorMessage(err));
  }
}

async function remove(task) {
  try {
    await tasksApi.remove(task.id);
    tasks.value = tasks.value.filter((t) => t.id !== task.id);
    toast.info('Task deleted.');
  } catch (err) {
    toast.error(errorMessage(err));
  }
}
</script>

<template>
  <div class="page page--narrow">
    <PageHeader eyebrow="Workspace" title="My tasks" lead="Stored per account. The API only ever returns tasks you own." />

    <form v-can="PERMISSIONS.TASKS_MANAGE" class="task-add" @submit.prevent="add">
      <input v-model="draft.title" placeholder="What needs doing?" maxlength="140" />
      <select v-model="draft.priority" aria-label="Priority">
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <button class="btn btn--primary" :disabled="adding || draft.title.trim().length < 2">
        <AppIcon name="plus" :size="16" /> Add
      </button>
    </form>

    <div class="segmented segmented--wide">
      <button :class="{ on: filter === 'open' }" @click="filter = 'open'">Open <b>{{ counts.open }}</b></button>
      <button :class="{ on: filter === 'done' }" @click="filter = 'done'">Done <b>{{ counts.done }}</b></button>
      <button :class="{ on: filter === 'all' }" @click="filter = 'all'">All <b>{{ counts.all }}</b></button>
    </div>

    <section class="card card--flush">
      <p v-if="loading" class="empty">Loading…</p>
      <p v-else-if="!visible.length" class="empty">
        {{ filter === 'done' ? 'Nothing finished yet.' : 'All clear.' }}
      </p>
      <TransitionGroup v-else tag="ul" name="list" class="tasks">
        <li v-for="t in visible" :key="t.id" class="task" :class="{ 'is-done': t.done }">
          <button class="task__check" :aria-pressed="t.done" :aria-label="t.done ? 'Mark as open' : 'Mark as done'" @click="toggle(t)">
            <AppIcon v-if="t.done" name="check" :size="14" />
          </button>
          <div class="task__body">
            <p>{{ t.title }}</p>
            <span><span class="prio" :class="`prio--${t.priority}`">{{ t.priority }}</span> · added {{ timeAgo(t.createdAt) }}</span>
          </div>
          <button v-can="PERMISSIONS.TASKS_MANAGE" class="icon-btn" aria-label="Delete task" @click="remove(t)">
            <AppIcon name="trash" :size="16" />
          </button>
        </li>
      </TransitionGroup>
    </section>
  </div>
</template>
