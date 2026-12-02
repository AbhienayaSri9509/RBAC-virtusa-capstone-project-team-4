<script setup>
import { onMounted, ref, watch } from 'vue';
import { adminApi } from '@/api/services';
import { errorMessage } from '@/api/http';
import { formatDateTime, AUDIT_LABELS, AUDIT_TONE } from '@/utils/format';
import { useToast } from '@/composables/useToast';
import PageHeader from '@/components/PageHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const toast = useToast();
const logs = ref([]);
const total = ref(0);
const type = ref('');
const loading = ref(true);

const TYPES = ['', 'ACCESS_DENIED', 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'ROLE_CHANGED', 'STATUS_CHANGED', 'USER_CREATED', 'USER_DELETED'];

async function load() {
  loading.value = true;
  try {
    const { data } = await adminApi.auditLogs({ type: type.value || undefined });
    logs.value = data.logs;
    total.value = data.total;
  } catch (err) {
    toast.error(errorMessage(err));
  } finally {
    loading.value = false;
  }
}

watch(type, load);
onMounted(load);
</script>

<template>
  <div class="page">
    <PageHeader
      eyebrow="Administrator"
      title="Audit log"
      lead="Written by the backend. 'Access denied' rows come from the authorization middleware — they appear even if someone skips the UI and calls the API directly."
    >
      <template #actions>
        <button class="btn" @click="load"><AppIcon name="activity" :size="16" /> Refresh</button>
      </template>
    </PageHeader>

    <div class="chips">
      <button v-for="t in TYPES" :key="t || 'all'" class="chip" :class="{ on: type === t }" @click="type = t">
        {{ t ? AUDIT_LABELS[t] : 'Everything' }}
      </button>
    </div>

    <section class="card card--flush">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>When</th><th>Event</th><th>Account</th><th>Details</th></tr>
          </thead>
          <tbody>
            <tr v-if="loading && !logs.length"><td colspan="4" class="empty">Loading…</td></tr>
            <tr v-else-if="!logs.length"><td colspan="4" class="empty">No events of this type yet.</td></tr>
            <tr v-for="l in logs" :key="l.id">
              <td class="muted nowrap">{{ formatDateTime(l.at) }}</td>
              <td><span class="pill" :class="`pill--${AUDIT_TONE[l.type]}`">{{ AUDIT_LABELS[l.type] ?? l.type }}</span></td>
              <td>
                <div class="who">
                  <strong>{{ l.email }}</strong>
                  <span v-if="l.role">{{ l.role }}</span>
                </div>
              </td>
              <td>
                <code v-if="l.path" class="perm">{{ l.method }} {{ l.path }}</code>
                <span v-if="l.detail" class="detail">{{ l.detail }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="table-foot muted">Showing {{ logs.length }} of {{ total }} events · newest first · last 500 kept</p>
    </section>
  </div>
</template>
