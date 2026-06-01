/**
 * Модели данных игры «Три Кота — Развивайка».
 * Здесь описаны все сущности: уровни, персонажи, локации, прогресс, награды, озвучка.
 */

// ============================================================
//  Базовые идентификаторы
// ============================================================

/** Локации карты мира. */
export type LocationId =
  | 'home'
  | 'nursery'
  | 'garden'
  | 'playground'
  | 'school'
  | 'park'
  | 'beach'
  | 'forest'

/** Типы мини-игр (14 штук). */
export type GameType =
  | 'find-object' // Найди предмет
  | 'find-color' // Найди цвет
  | 'who-is-this' // Кто это?
  | 'who-says' // Кто как говорит?
  | 'big-small' // Большой и маленький
  | 'find-shape' // Найди фигуру
  | 'puzzle' // Простые пазлы
  | 'pop-balloons' // Лопай шарики
  | 'coloring' // Раскраска
  | 'sorting' // Сортировка предметов
  | 'find-animal' // Найди животное
  | 'find-fruit' // Найди фрукт
  | 'cleanup' // Уборка игрушек
  | 'find-pair' // Найди пару

/**
 * Движки. 14 игр сводятся к 5 переиспользуемым движкам —
 * это ключ к масштабированию «14 игр × 20 уровней».
 */
export type EngineType =
  | 'tap-select' // выбрать правильный вариант (7 игр)
  | 'big-small' // сравнение размеров (большой/маленький)
  | 'drag-target' // перетащить в зону (сортировка, уборка, пазлы)
  | 'memory' // найди пару
  | 'canvas-pop' // лопай шарики
  | 'canvas-paint' // раскраска

/** id персонажа (главные/родители — фиксированные, друзья — произвольные слаги). */
export type CharacterId = string

/** Позы/эмоции персонажа (соответствуют именам файлов в characters/<id>/<pose>.png). */
export type Pose = 'idle' | 'happy' | 'point' | 'celebrate' | 'sad'

/** Роль персонажа. */
export type CharacterRole = 'main' | 'parent' | 'friend'

// ============================================================
//  Уровни
// ============================================================

export interface BaseLevel {
  id: number
  type: GameType
  /** Текст вопроса (всегда дублируется озвучкой). */
  prompt: string
  /** id строки озвучки или прямой текст; если не задано — берётся prompt. */
  audio?: string
}

/** Движок «выбери правильный» — для 8 игр. options/correct — ключи ассетов. */
export interface TapSelectLevel extends BaseLevel {
  type:
    | 'find-object'
    | 'find-color'
    | 'who-is-this'
    | 'who-says'
    | 'find-shape'
    | 'find-animal'
    | 'find-fruit'
  options: string[]
  correct: string
  /** Категория ассетов для вариантов: items | fruits | animals | shapes | colors | characters. */
  category?: AssetCategory
  /** who-says: звук, который проиграется при выборе варианта (key -> id звука). */
  sounds?: Record<string, string>
}

/** Лопай шарики. */
export interface PopBalloonsLevel extends BaseLevel {
  type: 'pop-balloons'
  /** Сколько шариков на экране. */
  count: number
  /** Палитра цветов шариков (ключи из COLORS). */
  colors: string[]
  /** Если задан — лопать только шарики этого цвета. */
  targetColor?: string
  /** Сколько надо лопнуть, чтобы пройти (по умолчанию — все/целевые). */
  goal?: number
}

/** Найди пару (memory). */
export interface FindPairLevel extends BaseLevel {
  type: 'find-pair'
  /** Ключи карточек: каждый встретится дважды. Сетка считается автоматически. */
  cards: string[]
  /** Категория ассетов для карточек. */
  category?: AssetCategory
}

/** Большой и маленький: один предмет в двух размерах, выбрать нужный. */
export interface BigSmallLevel extends BaseLevel {
  type: 'big-small'
  /** Ключ предмета (рисуется в двух размерах). */
  item: string
  /** Какой размер правильный. */
  correct: 'big' | 'small'
  category?: AssetCategory
}

/** Зона-приёмник для drag-target игр. */
export interface DragZone {
  id: string
  /** Подпись бина (сортировка/уборка). */
  label?: string
  /** Эмодзи-иконка бина. */
  emoji?: string
  /** Ключ предмета-силуэта (пазлы: показываем контур, куда класть). */
  silhouette?: string
}

/** Перетаскивание в зону: Сортировка, Уборка игрушек, Простые пазлы. */
export interface DragTargetLevel extends BaseLevel {
  type: 'sorting' | 'cleanup' | 'puzzle'
  zones: DragZone[]
  /** Предметы и их правильная зона. */
  items: { key: string; zone: string }[]
  category?: AssetCategory
}

/** Раскраска (canvas-paint). */
export interface ColoringLevel extends BaseLevel {
  type: 'coloring'
  /** Ключ контура (assets/coloring/<key>.png) или эмодзи-подсказка для заливки. */
  outline: string
  /** Палитра доступных цветов (ключи COLORS). */
  palette: string[]
}

/** Объединение всех типов уровней. */
export type AnyLevel =
  | TapSelectLevel
  | PopBalloonsLevel
  | FindPairLevel
  | BigSmallLevel
  | DragTargetLevel
  | ColoringLevel

/** Категория ассета — определяет, в какой папке искать картинку. */
export type AssetCategory =
  | 'items'
  | 'fruits'
  | 'animals'
  | 'shapes'
  | 'toys'
  | 'colors'
  | 'characters'

// ============================================================
//  Конфигурация (персонажи / игры / локации)
// ============================================================

export interface CharacterConfig {
  id: CharacterId
  name: string
  role: CharacterRole
  /** Эмодзи-плейсхолдер, пока нет PNG. */
  emoji: string
  /** Цвет-плейсхолдер (фон-кружок). */
  color: string
  /** Доступные позы (какие файлы есть в characters/<id>/). */
  poses: Pose[]
}

export interface GameConfig {
  type: GameType
  title: string
  engine: EngineType
  /** Эмодзи-иконка для карты/списка. */
  icon: string
  color: string
  /** Короткая инструкция (озвучивается перед игрой). */
  instruction: string
  /** Реализован ли движок (для MVP — только три true). */
  implemented: boolean
}

export interface LocationConfig {
  id: LocationId
  name: string
  /** Порядок на карте. */
  order: number
  emoji: string
  color: string
  /** Фон: backgrounds/<id>.png (необязательно). */
  background?: string
  /** Какие игры доступны в этой локации. */
  games: GameType[]
  /** Сколько всего звёзд нужно набрать, чтобы локация открылась. */
  unlockStars: number
}

// ============================================================
//  Награды
// ============================================================

export type StickerCondition =
  | { kind: 'location-unlocked'; location: LocationId }
  | { kind: 'game-completed'; game: GameType }
  | { kind: 'total-stars'; stars: number }

export type MedalCondition =
  | { kind: 'game-mastered'; game: GameType } // все уровни на 3 звезды
  | { kind: 'all-locations' }
  | { kind: 'total-stars'; stars: number }

export interface StickerDef {
  id: string
  name: string
  emoji: string
  condition: StickerCondition
}

export interface MedalDef {
  id: string
  name: string
  emoji: string
  condition: MedalCondition
}

// ============================================================
//  Прогресс и настройки (сохраняются в localStorage)
// ============================================================

export interface LevelResult {
  stars: number // 1..3 (лучший результат)
  completed: boolean
  attempts: number
}

/** levelId -> результат. */
export type GameProgress = Record<number, LevelResult>

export interface ProgressState {
  byGame: Partial<Record<GameType, GameProgress>>
  totalStars: number
  unlockedLocations: LocationId[]
  earnedMedals: string[]
  earnedStickers: string[]
  lastGame?: GameType
}

export interface SettingsState {
  soundOn: boolean
  musicOn: boolean
  voiceOn: boolean
  hapticsOn: boolean
  volume: number // 0..1
  reducedMotion: boolean
  activeHelper: CharacterId
}

export interface PersistedState {
  version: number
  progress: ProgressState
  settings: SettingsState
}

// ============================================================
//  Озвучка и ассеты
// ============================================================

export interface VoiceLine {
  id: string
  text: string
  /** Путь к mp3, если есть (иначе — синтез речи). */
  clip?: string
}

/** Описатель ассета: либо картинка (url), либо плейсхолдер (emoji/color). */
export interface AssetDescriptor {
  url?: string
  emoji?: string
  color?: string
  label?: string
}

/** Результат пересчёта наград после прохождения уровня. */
export interface UnlockResult {
  newLocations: LocationId[]
  newStickers: string[]
  newMedals: string[]
}
