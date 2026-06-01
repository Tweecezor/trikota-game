import type {
  GameType,
  LocationId,
  MedalCondition,
  ProgressState,
  StickerCondition,
  UnlockResult,
} from '@/types'
import { LOCATIONS } from '@/config/locations.config'
import { MEDALS, STICKERS } from '@/config/rewards.config'
import { LevelService } from './levels'

/**
 * Логика наград. Чистые функции: на вход — состояние прогресса,
 * на выход — что нового открылось (локации, наклейки, медали).
 */
export const RewardService = {
  recomputeUnlocks(p: ProgressState): UnlockResult {
    // 1. локации (по суммарным звёздам)
    const newLocations: LocationId[] = []
    for (const loc of LOCATIONS) {
      if (!p.unlockedLocations.includes(loc.id) && p.totalStars >= loc.unlockStars) {
        newLocations.push(loc.id)
      }
    }
    const unlocked = [...p.unlockedLocations, ...newLocations]

    // 2. наклейки
    const newStickers: string[] = []
    for (const s of STICKERS) {
      if (p.earnedStickers.includes(s.id)) continue
      if (this.stickerEarned(s.condition, p, unlocked)) newStickers.push(s.id)
    }

    // 3. медали
    const newMedals: string[] = []
    for (const m of MEDALS) {
      if (p.earnedMedals.includes(m.id)) continue
      if (this.medalEarned(m.condition, p, unlocked)) newMedals.push(m.id)
    }

    return { newLocations, newStickers, newMedals }
  },

  stickerEarned(c: StickerCondition, p: ProgressState, unlocked: LocationId[]): boolean {
    switch (c.kind) {
      case 'location-unlocked':
        return unlocked.includes(c.location)
      case 'game-completed':
        return this.isGameCompleted(c.game, p)
      case 'total-stars':
        return p.totalStars >= c.stars
    }
  },

  medalEarned(c: MedalCondition, p: ProgressState, unlocked: LocationId[]): boolean {
    switch (c.kind) {
      case 'game-mastered':
        return this.isGameMastered(c.game, p)
      case 'all-locations':
        return LOCATIONS.every((l) => unlocked.includes(l.id))
      case 'total-stars':
        return p.totalStars >= c.stars
    }
  },

  /** Игра «пройдена» — все её уровни хотя бы раз завершены. */
  isGameCompleted(game: GameType, p: ProgressState): boolean {
    const total = LevelService.count(game)
    if (total === 0) return false
    const done = Object.values(p.byGame[game] ?? {}).filter((r) => r.completed).length
    return done >= total
  },

  /** Игра «освоена» — все уровни на 3 звезды. */
  isGameMastered(game: GameType, p: ProgressState): boolean {
    const total = LevelService.count(game)
    if (total === 0) return false
    const perfect = Object.values(p.byGame[game] ?? {}).filter((r) => r.stars >= 3).length
    return perfect >= total
  },
}
