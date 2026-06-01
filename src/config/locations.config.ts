import type { LocationConfig, LocationId } from '@/types'

/**
 * Карта мира. Локации открываются постепенно по суммарному числу звёзд.
 * Реализованные игры (find-object, pop-balloons, find-pair) лежат в первых
 * локациях, чтобы их можно было попробовать сразу.
 * Фон: backgrounds/<id>.png (пока нет — рисуется цветной градиент + emoji).
 */
export const LOCATIONS: LocationConfig[] = [
  {
    id: 'home',
    name: 'Дом',
    order: 0,
    emoji: '🏠',
    color: '#FFB703',
    games: ['find-object', 'find-pair', 'who-is-this'],
    unlockStars: 0,
  },
  {
    id: 'nursery',
    name: 'Детская',
    order: 1,
    emoji: '🧸',
    color: '#FF8A3D',
    games: ['pop-balloons', 'cleanup', 'sorting'],
    unlockStars: 6,
  },
  {
    id: 'garden',
    name: 'Сад',
    order: 2,
    emoji: '🌳',
    color: '#8AC926',
    games: ['find-fruit', 'find-color'],
    unlockStars: 14,
  },
  {
    id: 'playground',
    name: 'Площадка',
    order: 3,
    emoji: '🛝',
    color: '#4FB0E6',
    games: ['big-small', 'find-shape'],
    unlockStars: 24,
  },
  {
    id: 'school',
    name: 'Школа',
    order: 4,
    emoji: '🏫',
    color: '#9B5DE5',
    games: ['who-says', 'puzzle'],
    unlockStars: 36,
  },
  {
    id: 'park',
    name: 'Парк',
    order: 5,
    emoji: '🎡',
    color: '#06B6D4',
    games: ['find-animal', 'coloring'],
    unlockStars: 50,
  },
  {
    id: 'beach',
    name: 'Пляж',
    order: 6,
    emoji: '🏖️',
    color: '#FFCA3A',
    games: ['find-color', 'find-pair'],
    unlockStars: 66,
  },
  {
    id: 'forest',
    name: 'Лес',
    order: 7,
    emoji: '🌲',
    color: '#3DA35D',
    games: ['find-animal', 'pop-balloons'],
    unlockStars: 84,
  },
]

export const LOCATION_MAP: Record<LocationId, LocationConfig> = Object.fromEntries(
  LOCATIONS.map((l) => [l.id, l]),
) as Record<LocationId, LocationConfig>

export function getLocation(id: LocationId): LocationConfig {
  return LOCATION_MAP[id]
}
