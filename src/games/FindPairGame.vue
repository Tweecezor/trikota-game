<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { FindPairLevel } from '@/types'
import { itemAsset } from '@/services/assets'
import { shuffle } from '@/services/levels'
import { useGameSession } from '@/composables/useGameSession'
import { AudioService } from '@/services/audio'
import { Haptics } from '@/services/haptics'
import AssetImage from '@/components/AssetImage.vue'

/** Движок «Найди пару» (memory). */
const { game, correct } = useGameSession()
const level = computed(() => game.current as FindPairLevel)

interface Card {
  uid: number
  key: string
  flipped: boolean
  matched: boolean
}

const deck = ref<Card[]>([])
const busy = ref(false)
let firstCard: Card | null = null

function setup(): void {
  const keys = shuffle(level.value.cards)
  deck.value = keys.map((key, i) => ({ uid: i, key, flipped: false, matched: false }))
  busy.value = false
  firstCard = null
}
onMounted(setup)
watch(() => game.index, setup)

const columns = computed(() => {
  const n = deck.value.length
  if (n <= 4) return 2
  if (n <= 6) return 3
  if (n <= 12) return 4
  return 5
})

function flip(card: Card): void {
  if (busy.value || card.flipped || card.matched) return
  card.flipped = true
  AudioService.sfx('tap')

  if (!firstCard) {
    firstCard = card
    return
  }

  // вторая карта
  if (firstCard.key === card.key) {
    // совпадение
    firstCard.matched = card.matched = true
    AudioService.sfx('sparkle')
    Haptics.success()
    firstCard = null
    if (deck.value.every((c) => c.matched)) {
      window.setTimeout(() => correct(), 450)
    }
  } else {
    // не совпало — мягко закрываем обратно
    busy.value = true
    AudioService.sfx('soft')
    const a = firstCard
    const b = card
    firstCard = null
    window.setTimeout(() => {
      a.flipped = false
      b.flipped = false
      busy.value = false
    }, 850)
  }
}
</script>

<template>
  <div class="pair" :style="{ '--cols': columns }">
    <div class="pair__grid">
      <button
        v-for="card in deck"
        :key="card.uid"
        class="card"
        :class="{ 'card--flipped': card.flipped || card.matched, 'card--matched': card.matched }"
        @click="flip(card)"
      >
        <div class="card__inner">
          <div class="card__back">🐱</div>
          <div class="card__front">
            <AssetImage :asset="itemAsset(card.key, level.category)" />
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.pair {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
}
.pair__grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), 1fr);
  gap: var(--space-2);
  width: 100%;
  max-width: min(92vw, 720px);
}
.card {
  aspect-ratio: 1;
  background: none;
  perspective: 600px;
}
.card__inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.4s ease;
  transform-style: preserve-3d;
}
.card--flipped .card__inner {
  transform: rotateY(180deg);
}
.card__back,
.card__front {
  position: absolute;
  inset: 0;
  border-radius: var(--r-md);
  display: flex;
  align-items: center;
  justify-content: center;
  backface-visibility: hidden;
  box-shadow: var(--shadow-md);
}
.card__back {
  background: linear-gradient(160deg, var(--c-accent), var(--c-primary));
  font-size: clamp(36px, 9vmin, 72px);
}
.card__front {
  background: var(--c-white);
  transform: rotateY(180deg);
  padding: var(--space-1);
}
.card--matched {
  animation: matched 0.5s ease;
}
@keyframes matched {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
}
@media (prefers-reduced-motion: reduce) {
  .card__inner {
    transition: none;
  }
  .card--matched {
    animation: none;
  }
}
</style>
