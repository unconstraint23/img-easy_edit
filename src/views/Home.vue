<template>
  <div class="container mx-auto p-8">
    <h1 class="text-4xl font-bold text-center mb-4">图像处理器</h1>
    <p class="text-center text-gray-600 dark:text-gray-400 mb-8">请选择一种优化方式进入编辑器</p>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
      <router-link to="/editor-base" class="card">
        <div class="card-icon bg-blue-100 dark:bg-blue-900">
          <svg class="w-12 h-12 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 class="card-title">Fabric.js 基础版</h3>
        <p class="card-description">使用 Fabric.js 库进行图像编辑，功能完整，操作流畅</p>
      </router-link>

      <router-link to="/editor-worker" class="card">
        <div class="card-icon bg-green-100 dark:bg-green-900">
          <svg class="w-12 h-12 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
        </div>
        <h3 class="card-title">Web Worker 优化</h3>
        <p class="card-description">使用 Web Worker 在后台线程处理图像，不阻塞主线程</p>
      </router-link>

      <router-link to="/editor-offscreen" class="card">
        <div class="card-icon bg-purple-100 dark:bg-purple-900">
          <svg class="w-12 h-12 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
          </svg>
        </div>
        <h3 class="card-title">OffscreenCanvas 优化</h3>
        <p class="card-description">使用 OffscreenCanvas 在 Worker 中处理 Canvas，性能更优</p>
      </router-link>

      <router-link to="/editor-idle" class="card">
        <div class="card-icon bg-yellow-100 dark:bg-yellow-900">
          <svg class="w-12 h-12 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 class="card-title">requestIdleCallback 优化</h3>
        <p class="card-description">利用浏览器空闲时间处理图像，不占用主线程资源</p>
      </router-link>

      <router-link to="/editor-wasm" class="card">
        <div class="card-icon bg-red-100 dark:bg-red-900">
          <svg class="w-12 h-12 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 class="card-title">WASM 优化</h3>
        <p class="card-description">使用 WebAssembly 进行高性能图像处理（基础实现）</p>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.card {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300 border border-gray-200 dark:border-gray-700;
}

.card-icon {
  @apply w-16 h-16 rounded-full flex items-center justify-center mb-4;
}

.card-title {
  @apply text-xl font-semibold mb-2 text-gray-800 dark:text-white;
}

.card-description {
  @apply text-gray-600 dark:text-gray-400 text-sm;
}
</style>
