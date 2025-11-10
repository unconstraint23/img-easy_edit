<template>
  <div id="app" class="min-h-screen bg-gray-100 dark:bg-gray-900">
    <nav class="bg-gray-800 p-4 text-white text-center">
      <router-link to="/" class="font-bold px-3 py-2 rounded hover:bg-gray-700">首页</router-link> |
      <router-link to="/editor-base" class="font-bold px-3 py-2 rounded hover:bg-gray-700">无优化</router-link> |
      <router-link to="/editor-wasm" class="font-bold px-3 py-2 rounded hover:bg-gray-700">WASM</router-link> |
      <router-link to="/editor-worker" class="font-bold px-3 py-2 rounded hover:bg-gray-700">Web Worker</router-link> |
      <router-link to="/editor-offscreen" class="font-bold px-3 py-2 rounded hover:bg-gray-700">OffscreenCanvas</router-link> |
      <router-link to="/editor-idle" class="font-bold px-3 py-2 rounded hover:bg-gray-700">requestIdleCallback</router-link>
    </nav>
    <main class="p-4">
      <router-view />
    </main>
  </div>
</template>

<style>
nav a.router-link-exact-active {
  @apply text-green-400;
}
</style>


