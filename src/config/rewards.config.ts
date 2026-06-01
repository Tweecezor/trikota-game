import type { MedalDef, StickerDef } from '@/types'

/**
 * Наклейки — выдаются за открытие локаций, прохождение игр и накопление звёзд.
 * Это «коллекция», которая мотивирует ребёнка (внутренняя мотивация, без штрафов).
 */
export const STICKERS: StickerDef[] = [
  // за открытие локаций
  { id: 'st-home', name: 'Уютный дом', emoji: '🏠', condition: { kind: 'location-unlocked', location: 'home' } },
  { id: 'st-nursery', name: 'Детская', emoji: '🧸', condition: { kind: 'location-unlocked', location: 'nursery' } },
  { id: 'st-garden', name: 'Зелёный сад', emoji: '🌻', condition: { kind: 'location-unlocked', location: 'garden' } },
  { id: 'st-playground', name: 'Весёлая горка', emoji: '🛝', condition: { kind: 'location-unlocked', location: 'playground' } },
  { id: 'st-school', name: 'Умная школа', emoji: '🎒', condition: { kind: 'location-unlocked', location: 'school' } },
  { id: 'st-park', name: 'Большой парк', emoji: '🎡', condition: { kind: 'location-unlocked', location: 'park' } },
  { id: 'st-beach', name: 'Солнечный пляж', emoji: '⛱️', condition: { kind: 'location-unlocked', location: 'beach' } },
  { id: 'st-forest', name: 'Сказочный лес', emoji: '🦊', condition: { kind: 'location-unlocked', location: 'forest' } },
  // за прохождение игр
  { id: 'st-find-object', name: 'Зоркий глаз', emoji: '🔍', condition: { kind: 'game-completed', game: 'find-object' } },
  { id: 'st-pop-balloons', name: 'Шарики-фонарики', emoji: '🎈', condition: { kind: 'game-completed', game: 'pop-balloons' } },
  { id: 'st-find-pair', name: 'Хорошая память', emoji: '🧠', condition: { kind: 'game-completed', game: 'find-pair' } },
  // за звёзды
  { id: 'st-stars-10', name: '10 звёздочек', emoji: '⭐', condition: { kind: 'total-stars', stars: 10 } },
  { id: 'st-stars-30', name: '30 звёздочек', emoji: '🌟', condition: { kind: 'total-stars', stars: 30 } },
]

/** Медали — крупные достижения. */
export const MEDALS: MedalDef[] = [
  { id: 'md-find-object', name: 'Мастер поиска', emoji: '🥇', condition: { kind: 'game-mastered', game: 'find-object' } },
  { id: 'md-pop-balloons', name: 'Король шариков', emoji: '🏅', condition: { kind: 'game-mastered', game: 'pop-balloons' } },
  { id: 'md-find-pair', name: 'Супер-память', emoji: '🎖️', condition: { kind: 'game-mastered', game: 'find-pair' } },
  { id: 'md-stars-50', name: 'Звёздный герой', emoji: '🏆', condition: { kind: 'total-stars', stars: 50 } },
  { id: 'md-explorer', name: 'Великий путешественник', emoji: '🗺️', condition: { kind: 'all-locations' } },
]
