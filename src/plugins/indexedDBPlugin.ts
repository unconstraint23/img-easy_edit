import type { PiniaPluginContext } from 'pinia';
import localforage from 'localforage';

// 配置 localforage 使用 IndexedDB
localforage.config({
  name: 'image-editor',
  storeName: 'pinia-store',
  driver: localforage.INDEXEDDB, // 强制使用 IndexedDB
  description: 'Storage for image editor Pinia state',
});

// 定义需要持久化的 store 配置
const persistConfig: Record<string, { pick?: string[] }> = {
  image: {
    pick: ['imageUrl'], // 只保存 imageUrl 字段
  },
};

/**
 * Pinia IndexedDB 持久化插件
 * 使用 localforage 实现异步 IndexedDB 存储
 * 支持选择性保存字段
 */
export function indexedDBPlugin(context: PiniaPluginContext) {
  const { store } = context;
  const config = persistConfig[store.$id];

  // 如果没有配置，则不进行持久化
  if (!config) {
    return;
  }

  // 从 IndexedDB 恢复状态
  localforage.getItem(store.$id).then((storedState) => {
    if (storedState) {
      try {
        const state = typeof storedState === 'string' 
          ? JSON.parse(storedState) 
          : storedState;
        
        // 如果配置了 pick，只恢复指定的字段
        if (config.pick && Array.isArray(config.pick)) {
          const partialState: Record<string, any> = {};
          config.pick.forEach((key) => {
            if (key in state) {
              partialState[key] = state[key];
            }
          });
          store.$patch(partialState);
        } else {
          store.$patch(state);
        }
      } catch (error) {
        console.error(`Error restoring state for ${store.$id}:`, error);
      }
    }
  }).catch((error) => {
    console.error(`Error loading state for ${store.$id}:`, error);
  });

  // 监听 state 变化，自动保存到 IndexedDB
  store.$subscribe((_mutation, state) => {
    try {
      let stateToSave: any = state;

      // 如果配置了 pick，只保存指定的字段
      if (config.pick && Array.isArray(config.pick)) {
        stateToSave = {};
        config.pick.forEach((key) => {
          if (key in state) {
            stateToSave[key] = (state as any)[key];
          }
        });
      }

      localforage.setItem(store.$id, stateToSave).catch((error) => {
        console.error(`Error saving state for ${store.$id}:`, error);
      });
    } catch (error) {
      console.error(`Error processing state for ${store.$id}:`, error);
    }
  });
}

