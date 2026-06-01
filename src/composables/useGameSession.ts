import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import { AudioService } from '@/services/audio'
import { Haptics } from '@/services/haptics'
import { sample } from '@/services/levels'
import { HINTS, PRAISE } from '@/config/phrases.config'

/**
 * Общая логика игровой сессии для всех движков мини-игр.
 * Инкапсулирует принцип «ребёнок никогда не проигрывает»:
 *   - правильный ответ → звук радости + похвала голосом + звёзды
 *   - ошибка → мягкий звук + подсказка голосом, попытка повторяется
 */
export function useGameSession() {
  const game = useGameStore()
  const current = computed(() => game.current)

  /** Озвучить вопрос текущего уровня. */
  function speakPrompt(): void {
    const lvl = game.current
    if (lvl) AudioService.say(lvl.audio ?? lvl.prompt)
  }

  /** Правильный ответ. Возвращает число заработанных звёзд. */
  function correct(): number {
    AudioService.sfx('success')
    Haptics.success()
    const stars = game.registerCorrect()
    AudioService.say(sample(PRAISE))
    return stars
  }

  /** Ошибка — мягкая подсказка, без штрафа. */
  function wrong(customHint?: string): void {
    AudioService.sfx('soft')
    Haptics.tap()
    game.registerWrong()
    AudioService.say(customHint ?? sample(HINTS))
  }

  /** Лёгкий звук касания (для нейтральных тапов). */
  function tap(): void {
    AudioService.sfx('tap')
    Haptics.tap()
  }

  return { game, current, speakPrompt, correct, wrong, tap }
}
