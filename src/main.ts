import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './style.css'

import { APP_CONFIG } from '@/config/app.config'
import { StorageService } from '@/services/storage'
import { useSettingsStore } from '@/stores/settings'
import { useProgressStore } from '@/stores/progress'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// --- Гидратация из localStorage ---
const saved = StorageService.load()
const settings = useSettingsStore(pinia)
const progress = useProgressStore(pinia)
settings.hydrate(saved?.settings)
progress.hydrate(saved?.progress)

// --- Автосохранение при любом изменении ---
function persist(): void {
  StorageService.save({
    version: APP_CONFIG.version,
    settings: { ...settings.$state },
    progress: JSON.parse(JSON.stringify(progress.$state)),
  })
}
settings.$subscribe(persist)
progress.$subscribe(persist)

app.mount('#app')
