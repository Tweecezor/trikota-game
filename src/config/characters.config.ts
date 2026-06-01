import type { CharacterConfig, CharacterId } from '@/types'

/**
 * Персонажи. id = имя папки в src/assets/characters/<id>/.
 * Замена арта = положить PNG с этими именами. Пока нет — рисуется emoji+color.
 */
export const CHARACTERS: CharacterConfig[] = [
  // Главные
  { id: 'korzhik', name: 'Коржик', role: 'main', emoji: '🐱', color: '#FF8A3D', poses: ['idle', 'happy', 'point', 'celebrate'] },
  { id: 'kompot', name: 'Компот', role: 'main', emoji: '😺', color: '#4FB0E6', poses: ['idle', 'happy', 'point', 'celebrate'] },
  { id: 'karamelka', name: 'Карамелька', role: 'main', emoji: '😸', color: '#FF6FA5', poses: ['idle', 'happy', 'point', 'celebrate'] },
  // Родители
  { id: 'mama', name: 'Мама', role: 'parent', emoji: '🐈', color: '#A06CD5', poses: ['idle', 'happy'] },
  { id: 'papa', name: 'Папа', role: 'parent', emoji: '🐈‍⬛', color: '#3DA35D', poses: ['idle', 'happy'] },
  // Друзья и одноклассники
  { id: 'sazhik', name: 'Сажик', role: 'friend', emoji: '🐾', color: '#6C757D', poses: ['idle'] },
  { id: 'lapochka', name: 'Лапочка', role: 'friend', emoji: '🐈', color: '#E6B800', poses: ['idle'] },
  { id: 'nudik', name: 'Нудик', role: 'friend', emoji: '🐭', color: '#7BC47F', poses: ['idle'] },
]

export const CHARACTER_MAP: Record<CharacterId, CharacterConfig> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
)

export function getCharacter(id: CharacterId): CharacterConfig {
  return CHARACTER_MAP[id] ?? CHARACTERS[0]
}

/** Главные герои + родители — те, кого можно выбрать помощником. */
export const HELPER_CHOICES = CHARACTERS.filter((c) => c.role !== 'friend')
