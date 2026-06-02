import type { AssetCategory, AssetDescriptor, CharacterId, LocationId, Pose } from '@/types'
import { getCharacter } from '@/config/characters.config'

/**
 * Сервис ассетов.
 * Автоматически подхватывает любые картинки, которые положат в src/assets/**.
 * Если файла нет — отдаёт эмодзи/цвет-плейсхолдер, чтобы игра работала без арта.
 * Замена арта = просто положить PNG с правильным именем (ключ = имя файла без расширения).
 */

// import.meta.glob требует строковый литерал пути (без alias).
// Авто-обнаружение ассетов: положи PNG в src/assets/** — подхватится при пересборке.
const FILES = import.meta.glob('../assets/**/*.{png,webp,jpg,jpeg,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

// Нормализуем: '../assets/items/apple.png' -> 'items/apple'
const URL_MAP: Record<string, string> = {}
for (const path in FILES) {
  const key = path.replace(/^\.\.\/assets\//, '').replace(/\.[^.]+$/, '')
  URL_MAP[key] = FILES[path]
}

function url(key: string): string | undefined {
  return URL_MAP[key]
}

// ============================================================
//  Палитра цветов (для игры «Найди цвет» и шариков)
// ============================================================
export const COLORS: Record<string, { hex: string; name: string }> = {
  red: { hex: '#FF595E', name: 'красный' },
  orange: { hex: '#FF924C', name: 'оранжевый' },
  yellow: { hex: '#FFCA3A', name: 'жёлтый' },
  green: { hex: '#8AC926', name: 'зелёный' },
  blue: { hex: '#1982C4', name: 'синий' },
  lightblue: { hex: '#4FB0E6', name: 'голубой' },
  purple: { hex: '#9B5DE5', name: 'фиолетовый' },
  pink: { hex: '#FF6FA5', name: 'розовый' },
  brown: { hex: '#A0522D', name: 'коричневый' },
  white: { hex: '#FFFFFF', name: 'белый' },
  black: { hex: '#333333', name: 'чёрный' },
}

// ============================================================
//  Эмодзи-плейсхолдеры предметов (пока нет PNG)
// ============================================================
export const ITEM_FALLBACK: Record<string, { emoji: string; label: string }> = {
  // предметы
  apple: { emoji: '🍎', label: 'яблоко' },
  ball: { emoji: '⚽', label: 'мяч' },
  car: { emoji: '🚗', label: 'машинка' },
  cup: { emoji: '🥤', label: 'стакан' },
  book: { emoji: '📕', label: 'книга' },
  key: { emoji: '🔑', label: 'ключ' },
  hat: { emoji: '🎩', label: 'шляпа' },
  shoe: { emoji: '👟', label: 'ботинок' },
  clock: { emoji: '⏰', label: 'часы' },
  umbrella: { emoji: '☂️', label: 'зонт' },
  star: { emoji: '⭐', label: 'звезда' },
  house: { emoji: '🏠', label: 'дом' },
  flower: { emoji: '🌸', label: 'цветок' },
  sun: { emoji: '☀️', label: 'солнце' },
  // фрукты
  banana: { emoji: '🍌', label: 'банан' },
  grapes: { emoji: '🍇', label: 'виноград' },
  orange: { emoji: '🍊', label: 'апельсин' },
  strawberry: { emoji: '🍓', label: 'клубника' },
  watermelon: { emoji: '🍉', label: 'арбуз' },
  pear: { emoji: '🍐', label: 'груша' },
  cherry: { emoji: '🍒', label: 'вишня' },
  lemon: { emoji: '🍋', label: 'лимон' },
  peach: { emoji: '🍑', label: 'персик' },
  pineapple: { emoji: '🍍', label: 'ананас' },
  // животные
  cat: { emoji: '🐱', label: 'кошка' },
  dog: { emoji: '🐶', label: 'собака' },
  cow: { emoji: '🐮', label: 'корова' },
  pig: { emoji: '🐷', label: 'свинка' },
  duck: { emoji: '🦆', label: 'утка' },
  frog: { emoji: '🐸', label: 'лягушка' },
  bear: { emoji: '🐻', label: 'мишка' },
  rabbit: { emoji: '🐰', label: 'зайка' },
  fox: { emoji: '🦊', label: 'лиса' },
  bird: { emoji: '🐦', label: 'птичка' },
  horse: { emoji: '🐴', label: 'лошадка' },
  sheep: { emoji: '🐑', label: 'овечка' },
  // фигуры
  circle: { emoji: '🔵', label: 'круг' },
  square: { emoji: '🟦', label: 'квадрат' },
  triangle: { emoji: '🔺', label: 'треугольник' },
  heart: { emoji: '❤️', label: 'сердце' },
  diamond: { emoji: '🔷', label: 'ромб' },
  // игрушки
  teddy: { emoji: '🧸', label: 'мишка' },
  blocks: { emoji: '🧱', label: 'кубики' },
  robot: { emoji: '🤖', label: 'робот' },
  doll: { emoji: '🪆', label: 'кукла' },
  train: { emoji: '🚂', label: 'поезд' },
  drum: { emoji: '🥁', label: 'барабан' },
}

/** Папка ассета для категории. */
const CATEGORY_DIR: Record<AssetCategory, string> = {
  items: 'items',
  fruits: 'fruits',
  animals: 'animals',
  shapes: 'shapes',
  toys: 'toys',
  colors: 'colors',
  characters: 'characters',
}

/**
 * Получить ассет предмета по ключу. Сначала ищем картинку в указанной категории
 * (или во всех), иначе — эмодзи/цвет-плейсхолдер.
 */
export function itemAsset(key: string, category?: AssetCategory): AssetDescriptor {
  // персонаж? (для «Кто это?»)
  if (category === 'characters') return characterAsset(key)

  // цвет?
  if (category === 'colors' || COLORS[key]) {
    const c = COLORS[key]
    if (c) return { color: c.hex, label: c.name }
  }

  // ищем картинку: в заданной категории, иначе по всем папкам
  const dirs = category ? [CATEGORY_DIR[category]] : ['items', 'fruits', 'animals', 'shapes', 'toys']
  let found: string | undefined
  for (const d of dirs) {
    found = url(`${d}/${key}`)
    if (found) break
  }

  const fb = ITEM_FALLBACK[key]
  return {
    url: found,
    emoji: fb?.emoji ?? '❓',
    label: fb?.label ?? key,
  }
}

/** Ассет персонажа в заданной позе (с откатом на idle). */
export function characterAsset(id: CharacterId, pose: Pose = 'idle'): AssetDescriptor {
  const u = url(`characters/${id}/${pose}`) ?? url(`characters/${id}/idle`) ?? url(`characters/${id}`)
  const c = getCharacter(id)
  return { url: u, emoji: c.emoji, color: c.color, label: c.name }
}

/** Фон локации. */
export function locationAsset(id: LocationId): AssetDescriptor {
  return { url: url(`backgrounds/${id}`) }
}

/** Контур-картинка для раскраски (assets/coloring/<key>.png), если есть. */
export function coloringOutline(key: string): string | undefined {
  return url(`coloring/${key}`)
}

/** Есть ли вообще хоть один реальный ассет (для отладки/онбординга). */
export function hasAnyRealAsset(): boolean {
  return Object.keys(URL_MAP).length > 0
}
