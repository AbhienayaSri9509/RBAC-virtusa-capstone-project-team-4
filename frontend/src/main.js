import { createApp } from 'vue';
import { createPinia } from 'pinia';

import App from './App.vue';
import router from './router';
import { setupInterceptors } from './api/http';
import { useAuthStore } from './stores/auth';
import { vCan } from './directives/can';

import './styles/main.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.directive('can', vCan);

setupInterceptors(router, () => useAuthStore(pinia));

app.mount('#app');
