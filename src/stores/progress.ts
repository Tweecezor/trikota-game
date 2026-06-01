import { defineStore } from 'pinia'
import type { GameType, LocationId, ProgressState, UnlockResult } from '@/types'
import { LOCATIONS } from '@/config/locations.config'
import { RewardService } from '@/services/rewards'

const FIRST_LOCATION = LOCATIONS[0].id

function defaultState(): ProgressState {
  return {
    byGame: {},
    totalStars: 0,
    unlockedLocations: [FIRST_LOCATION],
    earnedMedals: [],
    earnedStickers: [],
  }
}

export const useProgressStore = defineStore('progress', {
  state: defaultState,

  getters: {
    isLocationUnlocked:
      (s) =>
      (id: LocationId): boolean =>
        s.unlockedLocations.includes(id),

    starsForGame:
      (s) =>
      (game: GameType): number =>
        Object.values(s.byGame[game] ?? {}).reduce((sum, r) => sum + r.stars, 0),

    levelResult:
      (s) =>
      (game: GameType, levelId: number) =>
        s.byGame[game]?.[levelId],

    completedCount:
      (s) =>
      (game: GameType): number =>
        Object.values(s.byGame[game] ?? {}).filter((r) => r.completed).length,
  },

  actions: {
    hydrate(saved?: Partial<ProgressState>): void {
      Object.assign(this, defaultState(), saved)
      // первая локация всегда открыта
      if (!this.unlockedLocations.includes(FIRST_LOCATION)) {
        this.unlockedLocations.unshift(FIRST_LOCATION)
      }
    },

    /**
     * Завершить уровень. Засчитывается ЛУЧШИЙ результат (звёзды только растут).
     * Возвращает, что нового открылось — для празднования в UI.
     */
    completeLevel(game: GameType, levelId: number, stars: number): UnlockResult {
      const byGame = this.byGame[game] ?? (this.byGame[game] = {})
      const prev = byGame[levelId]
      const best = Math.max(prev?.stars ?? 0, stars)
      const gained = best - (prev?.stars ?? 0)

      byGame[levelId] = {
        stars: best,
        completed: true,
        attempts: (prev?.attempts ?? 0) + 1,
      }
      this.totalStars += gained
      this.lastGame = game

      return this.applyUnlocks()
    },

    applyUnlocks(): UnlockResult {
      const result = RewardService.recomputeUnlocks(this)
      if (result.newLocations.length) this.unlockedLocations.push(...result.newLocations)
      if (result.newStickers.length) this.earnedStickers.push(...result.newStickers)
      if (result.newMedals.length) this.earnedMedals.push(...result.newMedals)
      return result
    },

    reset(): void {
      Object.assign(this, defaultState())
    },
  },
})
