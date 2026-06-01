import { defineStore } from 'pinia'
import type { AnyLevel, GameType, UnlockResult } from '@/types'
import { APP_CONFIG } from '@/config/app.config'
import { LevelService } from '@/services/levels'
import { useProgressStore } from './progress'

/** Статусы игровой сессии. */
export type GameStatus = 'intro' | 'playing' | 'correct' | 'finished'

interface GameSessionState {
  type: GameType | null
  queue: AnyLevel[]
  index: number
  /** Число ошибок на текущем уровне (для звёзд и уровня подсказки). */
  attempts: number
  /** Уровень подсказки 0..maxHintLevel (растёт при ошибках, никогда не «проигрыш»). */
  hintLevel: number
  status: GameStatus
  sessionStars: number
  lastUnlocks: UnlockResult | null
  lastStars: number
}

export const useGameStore = defineStore('game', {
  state: (): GameSessionState => ({
    type: null,
    queue: [],
    index: 0,
    attempts: 0,
    hintLevel: 0,
    status: 'intro',
    sessionStars: 0,
    lastUnlocks: null,
    lastStars: 0,
  }),

  getters: {
    current: (s): AnyLevel | null => s.queue[s.index] ?? null,
    total: (s): number => s.queue.length,
    position: (s): number => Math.min(s.index + 1, s.queue.length),
    isLast: (s): boolean => s.index >= s.queue.length - 1,
  },

  actions: {
    /** Начать игру: берём первую порцию уровней (короткая сессия для малышей). */
    start(type: GameType): void {
      const all = LevelService.getLevels(type)
      this.type = type
      this.queue = all.slice(0, APP_CONFIG.levelsPerSession)
      this.index = 0
      this.attempts = 0
      this.hintLevel = 0
      this.sessionStars = 0
      this.lastUnlocks = null
      this.lastStars = 0
      this.status = this.queue.length ? 'intro' : 'finished'
    },

    /** Перейти от заставки к игре. */
    begin(): void {
      this.status = 'playing'
    },

    /** Ошибка — НЕ проигрыш. Растёт уровень подсказки. */
    registerWrong(): void {
      this.attempts++
      this.hintLevel = Math.min(this.hintLevel + 1, APP_CONFIG.maxHintLevel)
    },

    /** Правильный ответ. Звёзды зависят от числа попыток (но всегда ≥ 1). */
    registerCorrect(): number {
      const stars = this.attempts === 0 ? 3 : this.attempts === 1 ? 2 : 1
      this.sessionStars += stars
      this.lastStars = stars
      this.status = 'correct'

      const progress = useProgressStore()
      const cur = this.current
      if (cur && this.type) {
        this.lastUnlocks = progress.completeLevel(this.type, cur.id, stars)
      }
      return stars
    },

    /** Следующий уровень или финиш сессии. */
    next(): void {
      if (this.index < this.queue.length - 1) {
        this.index++
        this.attempts = 0
        this.hintLevel = 0
        this.status = 'playing'
      } else {
        this.status = 'finished'
      }
    },

    /** Сбросить состояние (выход из игры). */
    quit(): void {
      this.type = null
      this.queue = []
      this.index = 0
      this.status = 'intro'
    },
  },
})
