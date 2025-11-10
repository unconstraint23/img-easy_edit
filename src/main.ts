import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import './style.css'
import App from './App.vue'
import { indexedDBPlugin } from './plugins/indexedDBPlugin'

const pinia = createPinia()
// 使用自定义的 IndexedDB 插件代替 pinia-plugin-persistedstate
pinia.use(indexedDBPlugin)

const app = createApp(App)

app.use(pinia)
app.use(router)

app.mount('#app')
