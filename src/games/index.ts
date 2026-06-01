import type { Component } from 'vue'
import type { EngineType } from '@/types'
import FindObjectGame from './FindObjectGame.vue'
import PopBalloonsGame from './PopBalloonsGame.vue'
import FindPairGame from './FindPairGame.vue'
import BigSmallGame from './BigSmallGame.vue'
import DragTargetGame from './DragTargetGame.vue'
import ColoringGame from './ColoringGame.vue'

/**
 * Регистр движков: тип движка -> компонент.
 * Добавляем новый движок — просто дописываем сюда строку.
 */
export const ENGINE_COMPONENTS: Partial<Record<EngineType, Component>> = {
  'tap-select': FindObjectGame, // Найди предмет/цвет/фигуру/животное/фрукт, Кто это?, Кто как говорит?
  'big-small': BigSmallGame,
  'canvas-pop': PopBalloonsGame,
  memory: FindPairGame,
  'drag-target': DragTargetGame, // Сортировка, Уборка игрушек, Простые пазлы
  'canvas-paint': ColoringGame, // Раскраска
}
