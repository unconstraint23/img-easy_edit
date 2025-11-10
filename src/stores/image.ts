import { defineStore } from 'pinia';

export const useImageStore = defineStore('image', {
  state: () => ({
    imageUrl: null as string | null,
  }),
  actions: {
    setImageUrl(url: string | null) {
      this.imageUrl = url;
    },
  },
  // 注意：持久化通过 indexedDBPlugin 插件自动处理
  // imageUrl 字段会自动保存到 IndexedDB（在插件中配置了 pick: ['imageUrl']）
  // IndexedDB 支持存储大量数据，非常适合存储 base64 图片数据
});
