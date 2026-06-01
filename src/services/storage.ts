import { APP_CONFIG } from '@/config/app.config'
import type { PersistedState } from '@/types'

/**
 * Сохранение прогресса в localStorage. Версионируется: при смене версии схемы
 * старое сохранение игнорируется (простая безопасная «миграция» = сброс).
 */
export const StorageService = {
  load(): Partial<PersistedState> | null {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKey)
      if (!raw) return null
      const data = JSON.parse(raw) as PersistedState
      if (data.version !== APP_CONFIG.version) return null
      return data
    } catch {
      return null
    }
  },

  save(state: PersistedState): void {
    try {
      localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(state))
    } catch {
      // приватный режим / переполнение — молча игнорируем, игра продолжает работать
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(APP_CONFIG.storageKey)
    } catch {
      /* noop */
    }
  },
}
