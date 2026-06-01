<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { BigSmallLevel } from '@/types'
import { itemAsset } from '@/services/assets'
import { shuffle } from '@/services/levels'
import { AudioService } from '@/services/audio'
import { useGameSession } from '@/composables/useGameSession'
import AssetImage from '@/components/AssetImage.vue'

/**
 * Движок «Большой и маленький». Один и тот же предмет показывается в двух
 * размерах; нужно нажать на большой или на маленький (по вопросу уровня).
 */
const { game, correct, wrong } = useGameSession()
const level = computed(() => game.current as BigSmallLevel)

type Size = 'big' | 'small'
const order = ref<Size[]>(['big', 'small'])
const locked = ref(false)
const chosen = ref<Size | null>(null)

function setup(): void {
  order.value = shuffle<Size>(['big', 'small'])
  locked.value = false
  chosen.value = null
}
onMounted(setup)
watch(() => game.index, setup)

const asset = computed(() => itemAsset(level.value.item, level.value.category))
const showHint = computed(() => game.hintLevel >= 2)

function pick(size: Size): void {
  if (locked.value) return
  if (size === level.value.correct) {
    locked.value = true
    chosen.value = size
    AudioService.sfx('tap')
    window.setTimeout(() => correct(), 600)
  } else {
    wrong(size === 'big' ? 'Это большой. Покажи маленький!' : 'Это маленький. Покажи большой!')
  }
}
</script>

<template>
  <div class="bigsmall">
    <button
      v-for="size in order"
      :key="size"
      class="bs-card"
      :class="{ 'bs-card--hint': showHint && size === level.correct, 'bs-card--correct': chosen === size }"
      @click="pick(size)"
    >
      <div class="bs-item" :class="size === 'big' ? 'bs-item--big' : 'bs-item--small'">
        <AssetImage :asset="asset" />
      </div>
    </button>
  </div>
</template>

<style scoped>
.bigsmall {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-2);
  flex-wrap: wrap;
}
.bs-card {
  background: var(--c-white);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  width: min(40vw, 320px);
  height: min(40vw, 320px);
  max-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.12s ease,
    box-shadow 0.2s ease;
}
.bs-card:active {
  transform: scale(0.95);
}
.bs-card--hint {
  animation: bs-pulse 0.9s ease-in-out infinite;
  box-shadow: 0 0 0 5px var(--c-primary), var(--shadow-md);
}
.bs-card--correct {
  box-shadow: 0 0 0 6px var(--c-green), var(--shadow-md);
  animation: bs-correct 0.55s cubic-bezier(0.2, 0.9, 0.4, 1.3);
}
@keyframes bs-correct {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.1) rotate(-3deg);
  }
  100% {
    transform: scale(1) rotate(0);
  }
}
.bs-item {
  display: flex;
  align-items: center;
  justify-content: center;
}
.bs-item--big {
  width: 88%;
  height: 88%;
}
.bs-item--small {
  width: 42%;
  height: 42%;
}
@keyframes bs-pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}
@media (prefers-reduced-motion: reduce) {
  .bs-card--hint {
    animation: none;
  }
}
</style>
