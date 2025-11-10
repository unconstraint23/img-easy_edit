import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';
import EditorBase from '../views/EditorBase.vue';
import EditorWasm from '../views/EditorWasm.vue';
import EditorWorker from '../views/EditorWorker.vue';
import EditorOffscreen from '../views/EditorOffscreen.vue';
import EditorIdle from '../views/EditorIdle.vue';

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/editor-base', name: 'EditorBase', component: EditorBase },
  { path: '/editor-wasm', name: 'EditorWasm', component: EditorWasm },
  { path: '/editor-worker', name: 'EditorWorker', component: EditorWorker },
  { path: '/editor-offscreen', name: 'EditorOffscreen', component: EditorOffscreen },
  { path: '/editor-idle', name: 'EditorIdle', component: EditorIdle },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
