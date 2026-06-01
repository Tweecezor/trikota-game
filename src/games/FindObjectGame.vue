<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { TapSelectLevel } from '@/types'
import { itemAsset } from '@/services/assets'
import { shuffle } from '@/services/levels'
import { AudioService } from '@/services/audio'
import { useGameSession } from '@/composables/useGameSession'
import AssetImage from '@/components/AssetImage.vue'

/**
 * Движок «выбери правильный» (tap-select).
 * Используется для: Найди предмет, Найди цвет, Найди фигуру, Найди животное,
 * Найди фрукт, Кто это?, Кто как говорит?, Большой и маленький.
 *
 * Принцип «не проигрывает»: неверный вариант мягко гаснет, после двух ошибок
 * правильный вариант начинает подсвечиваться (эскалация подсказки).
 */
const { game, correct, wrong } = useGameSession()
const level = computed(() => game.current as TapSelectLevel)

const order = ref<string[]>([])
const wrongPicks = ref<Set<string>>(new Set())
const locked = ref(false)
const chosenCorrect = ref<string | null>(null)

function setup(): void {
  order.value = shuffle(level.value.options)
  wrongPicks.value = new Set()
  locked.value = false
  chosenCorrect.value = null
}
onMounted(setup)
watch(() => game.index, setup)

const showHint = computed(() => game.hintLevel >= 2)

const columns = computed(() => {
  const n = order.value.length
  if (n <= 2) return 2
  if (n <= 4) return 2
  if (n <= 6) return 3
  return 4
})

function asset(key: string) {
  return itemAsset(key, level.value.category)
}

function pick(key: string): void {
  if (locked.value || wrongPicks.value.has(key)) return
  if (key === level.value.correct) {
    locked.value = true
    chosenCorrect.value = key
    AudioService.sfx('tap')
    window.setTimeout(() => correct(), 600) // даём увидеть радостный «подскок»
  } else {
    wrongPicks.value.add(key)
    wrong(`Это ${asset(key).label}. Найди ${asset(level.value.correct).label}!`)
  }
}
</script>

<template>
  <div class="tapselect" :style="{ '--cols': columns }">
    <div class="tapselect__grid">
      <button
        v-for="key in order"
        :key="key"
        class="opt"
        :class="{
          'opt--wrong': wrongPicks.has(key),
          'opt--hint': showHint && key === level.correct,
          'opt--correct': chosenCorrect === key,
        }"
        :disabled="wrongPicks.has(key)"
        @click="pick(key)"
      >
        <AssetImage :asset="asset(key)" />
        <span v-if="level.category === 'colors' || level.category === 'characters'" class="opt__label">{{ asset(key).label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.tapselect {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
}
.tapselect__grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), 1fr);
  gap: var(--space-2);
  width: 100%;
  max-width: min(92vw, 760px);
  max-height: 100%;
}
.opt {
  background: var(--c-white);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-md);
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-2);
  transition:
    transform 0.12s ease,
    opacity 0.25s ease,
    box-shadow 0.2s ease;
}
.opt:active {
  transform: scale(0.95);
}
.opt--wrong {
  opacity: 0.3;
  transform: scale(0.9);
  pointer-events: none;
}
.opt--hint {
  animation: hint-pulse 0.9s ease-in-out infinite;
  box-shadow: 0 0 0 5px var(--c-primary), var(--shadow-md);
}
.opt--correct {
  box-shadow: 0 0 0 6px var(--c-green), var(--shadow-md);
  animation: opt-correct 0.55s cubic-bezier(0.2, 0.9, 0.4, 1.3);
}
@keyframes opt-correct {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.14) rotate(-3deg);
  }
  100% {
    transform: scale(1.06) rotate(0);
  }
}
.opt__label {
  font-size: var(--fs-sm);
  font-weight: 800;
}
@keyframes hint-pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.06);
  }
}
@media (prefers-reduced-motion: reduce) {
  .opt--hint {
    animation: none;
  }
}
</style>
