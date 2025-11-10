# 图像处理性能对比分析平台

本项目是一个基于 Vue 3, Vite 和 TypeScript 构建的 Web 应用，旨在演示和对比在浏览器端进行图像处理时，不同技术方案的性能表现。

## 项目背景

随着 Web 应用的复杂性日益增加，将计算密集型任务（如图像处理）从主线程中卸载，对于维持应用的响应性和流畅性至关重要。本项目通过实现多个版本的图像编辑器，直观地展示了不同优化策略带来的性能差异。

## 功能模块

应用包含一个基础的图像编辑器，并计划通过以下技术进行优化和对比：

1.  **基础版本 (Baseline)**: 所有图像处理逻辑均在主线程的 Canvas 2D 上下文中执行。
2.  **Web Worker 版本**: 将图像处理计算转移到后台的 Web Worker 线程中，避免阻塞 UI。
3.  **OffscreenCanvas 版本**: 结合 Web Worker 和 OffscreenCanvas，在后台线程中完成图像渲染，完全释放主线程。
4.  **requestIdleCallback 版本**: 利用浏览器的空闲时间来执行非关键的图像处理任务。

### 已实现功能

- **图像加载**: 从本地文件系统加载图像。
- **滤镜**: 灰度、复古效果。
- **变换**: 旋转、裁剪。
- **压缩**: 调整图像质量并进行压缩。
- **下载**: 将处理后的图像下载到本地。

## 技术栈

- **前端框架**: [Vue 3](https://vuejs.org/)
- **构建工具**: [Vite](https://vitejs.dev/)
- **语言**: [TypeScript](https://www.typescriptlang.org/)
- **路由**: [Vue Router](https://router.vuejs.org/)
- **状态管理**: [Pinia](https://pinia.vuejs.org/)
- **样式**: [Tailwind CSS](https://tailwindcss.com/)

## 项目设置

### 环境要求

- [Node.js](https://nodejs.org/) (建议版本 18.x 或更高)
- [pnpm](https://pnpm.io/) (可选，推荐)

### 安装依赖

在项目根目录下执行以下命令：

```bash
npm install
```

### 运行开发服务器

```bash
npm run dev
```

应用将在本地启动 (通常是 `http://localhost:5173`)。

## 项目结构

```
/
├── public/              # 静态资源
├── src/
│   ├── assets/          # 静态资源 (会被 Vite 处理)
│   ├── components/      # 全局组件
│   ├── router/          # 路由配置
│   ├── stores/          # Pinia 状态管理
│   ├── views/           # 页面级组件
│   │   ├── Home.vue
│   │   ├── EditorBase.vue
│   │   ├── EditorWasm.vue
│   │   ├── EditorWorker.vue
│   │   ├── EditorOffscreen.vue
│   │   └── EditorIdle.vue
│   ├── App.vue          # 应用根组件
│   ├── main.ts          # 应用入口
│   └── style.css        # 全局样式
├── tailwind.config.js   # Tailwind CSS 配置文件
└── vite.config.ts       # Vite 配置文件
```