import type { AnyLevel, GameType } from '@/types'

/**
 * Загрузка уровней из JSON. Любой файл src/levels/<game-type>.json
 * автоматически становится набором уровней для этой игры.
 */
const FILES = import.meta.glob('../levels/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, AnyLevel[]>

const BY_TYPE: Partial<Record<GameType, AnyLevel[]>> = {}
for (const p in FILES) {
  const name = p.replace(/^\.\.\/levels\//, '').replace(/\.json$/, '') as GameType
  BY_TYPE[name] = FILES[p]
}

export const LevelService = {
  getLevels(type: GameType): AnyLevel[] {
    return BY_TYPE[type] ?? []
  },
  getLevel(type: GameType, id: number): AnyLevel | undefined {
    return this.getLevels(type).find((l) => l.id === id)
  },
  count(type: GameType): number {
    return (BY_TYPE[type] ?? []).length
  },
  has(type: GameType): boolean {
    return this.count(type) > 0
  },
}

/** Перемешать массив (Fisher–Yates). Не мутирует исходный. */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Случайный элемент массива. */
export function sample<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}
