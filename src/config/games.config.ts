import type { GameConfig, GameType } from '@/types'

/**
 * Все 14 мини-игр. implemented=true — движок готов (MVP: 3 игры).
 * Остальные показываются на карте с пометкой «скоро» и не дают перейти.
 */
export const GAMES: GameConfig[] = [
  {
    type: 'find-object',
    title: 'Найди предмет',
    engine: 'tap-select',
    icon: '🔍',
    color: '#FF8A3D',
    instruction: 'Нажми на нужный предмет!',
    implemented: true,
  },
  {
    type: 'pop-balloons',
    title: 'Лопай шарики',
    engine: 'canvas-pop',
    icon: '🎈',
    color: '#E85D75',
    instruction: 'Лопай шарики пальчиком!',
    implemented: true,
  },
  {
    type: 'find-pair',
    title: 'Найди пару',
    engine: 'memory',
    icon: '🃏',
    color: '#4FB0E6',
    instruction: 'Найди одинаковые картинки!',
    implemented: true,
  },

  { type: 'find-color', title: 'Найди цвет', engine: 'tap-select', icon: '🎨', color: '#9B5DE5', instruction: 'Нажми на нужный цвет!', implemented: true },
  { type: 'who-is-this', title: 'Кто это?', engine: 'tap-select', icon: '🐱', color: '#FFB703', instruction: 'Слушай и нажми, кто это!', implemented: true },
  { type: 'who-says', title: 'Кто как говорит?', engine: 'tap-select', icon: '🔊', color: '#06B6D4', instruction: 'Нажми, кто так говорит!', implemented: true },
  { type: 'big-small', title: 'Большой и маленький', engine: 'big-small', icon: '📏', color: '#3DA35D', instruction: 'Нажми, где большой или маленький!', implemented: true },
  { type: 'find-shape', title: 'Найди фигуру', engine: 'tap-select', icon: '🔺', color: '#F4845F', instruction: 'Найди нужную фигуру!', implemented: true },
  { type: 'find-animal', title: 'Найди животное', engine: 'tap-select', icon: '🐶', color: '#8AC926', instruction: 'Найди животное!', implemented: true },
  { type: 'find-fruit', title: 'Найди фрукт', engine: 'tap-select', icon: '🍎', color: '#FF595E', instruction: 'Найди фрукт!', implemented: true },

  { type: 'puzzle', title: 'Простые пазлы', engine: 'drag-target', icon: '🧩', color: '#1982C4', instruction: 'Положи кусочки на места!', implemented: true },
  { type: 'sorting', title: 'Сортировка', engine: 'drag-target', icon: '🗂️', color: '#6A4C93', instruction: 'Разложи предметы по местам!', implemented: true },
  { type: 'cleanup', title: 'Уборка игрушек', engine: 'drag-target', icon: '🧸', color: '#FFCA3A', instruction: 'Убери игрушки в коробку!', implemented: true },
  { type: 'coloring', title: 'Раскраска', engine: 'canvas-paint', icon: '🖌️', color: '#FF6FA5', instruction: 'Раскрась картинку!', implemented: true },
]

export const GAME_MAP: Record<GameType, GameConfig> = Object.fromEntries(
  GAMES.map((g) => [g.type, g]),
) as Record<GameType, GameConfig>

export function getGame(type: GameType): GameConfig {
  return GAME_MAP[type]
}
