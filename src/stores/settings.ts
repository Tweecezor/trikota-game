import { defineStore } from 'pinia'
import type { CharacterId, SettingsState } from '@/types'
import { APP_CONFIG } from '@/config/app.config'
import { AudioService } from '@/services/audio'
import { Haptics } from '@/services/haptics'

const DEFAULTS: SettingsState = {
  soundOn: true,
  musicOn: true,
  voiceOn: true,
  hapticsOn: true,
  volume: 1,
  reducedMotion: false,
  activeHelper: APP_CONFIG.defaultHelper,
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({ ...DEFAULTS }),

  actions: {
    /** Загрузка из сохранения + применение к сервисам. */
    hydrate(saved?: Partial<SettingsState>): void {
      Object.assign(this, DEFAULTS, saved)
      this.applyToServices()
    },

    /** Прокинуть текущие настройки в сервисы звука/тактилки. */
    applyToServices(): void {
      AudioService.setMuted(!this.soundOn)
      AudioService.setVoiceOn(this.voiceOn)
      AudioService.setVolume(this.volume)
      AudioService.setMusicOn(this.musicOn && this.soundOn)
      Haptics.setEnabled(this.hapticsOn)
    },

    set<K extends keyof SettingsState>(key: K, value: SettingsState[K]): void {
      this.$state[key] = value
      this.applyToServices()
    },

    toggle(key: 'soundOn' | 'musicOn' | 'voiceOn' | 'hapticsOn' | 'reducedMotion'): void {
      this[key] = !this[key]
      this.applyToServices()
    },

    setHelper(id: CharacterId): void {
      this.activeHelper = id
    },

    reset(): void {
      Object.assign(this, DEFAULTS)
      this.applyToServices()
    },
  },
})
