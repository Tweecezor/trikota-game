<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { GameType, MedalDef, StickerDef } from '@/types'
import { getGame } from '@/config/games.config'
import { MEDALS, STICKERS } from '@/config/rewards.config'
import { sample } from '@/services/levels'
import { AudioService } from '@/services/audio'
import { FINISH, PRAISE } from '@/config/phrases.config'
import { useGameStore } from '@/stores/game'
import { ENGINE_COMPONENTS } from '@/games'
import TopBar from '@/components/TopBar.vue'
import CharacterHelper from '@/components/CharacterHelper.vue'
import RewardOverlay from '@/components/RewardOverlay.vue'

const props = defineProps<{ type: string }>()
const router = useRouter()
const game = useGameStore()

const gameType = computed(() => props.type as GameType)
const config = computed(() => getGame(gameType.value))
const engine = computed(() => ENGINE_COMPONENTS[config.value.engine] ?? null)

const stickerMap: Record<string, StickerDef> = Object.fromEntries(STICKERS.map((s) => [s.id, s]))
const medalMap: Record<string, MedalDef> = Object.fromEntries(MEDALS.map((m) => [m.id, m]))

const newStickers = computed(() =>
  (game.lastUnlocks?.newStickers ?? []).map((id) => stickerMap[id]).filter(Boolean),
)
const newMedals = computed(() =>
  (game.lastUnlocks?.newMedals ?? []).map((id) => medalMap[id]).filter(Boolean),
)

const overlayVisible = computed(() => game.status === 'correct' || game.status === 'finished')
const overlayMode = computed<'correct' | 'finish'>(() => (game.status === 'finished' ? 'finish' : 'correct'))
const overlayTitle = computed(() => (game.status === 'finished' ? sample(FINISH) : sample(PRAISE)))

function speakPrompt(): void {
  const lvl = game.current
  if (lvl) AudioService.say(lvl.audio ?? lvl.prompt)
}

function begin(): void {
  AudioService.sfx('tap')
  game.begin()
}

function onNext(): void {
  if (game.status === 'finished') {
    game.start(gameType.value)
    if (game.status !== 'finished') game.begin()
  } else {
    game.next()
  }
}

function onHome(): void {
  router.push('/map')
}

function onBack(): void {
  game.quit()
  router.back()
}

// мягкое напоминание: если малыш отвлёкся и уровень не меняется — повторяем вопрос
let idleTimer: number | undefined
function scheduleIdle(): void {
  window.clearTimeout(idleTimer)
  idleTimer = window.setTimeout(() => {
    if (game.status === 'playing') {
      speakPrompt()
      scheduleIdle()
    }
  }, 9000)
}

// Озвучиваем вопрос при входе в игровой режим
watch(
  () => game.status,
  (s) => {
    if (s === 'playing') {
      window.setTimeout(speakPrompt, 250)
      scheduleIdle()
    } else {
      window.clearTimeout(idleTimer)
    }
    if (s === 'finished') AudioService.say(sample(FINISH))
  },
)
// смена уровня сбрасывает таймер простоя
watch(
  () => game.index,
  () => {
    if (game.status === 'playing') scheduleIdle()
  },
)

onMounted(() => {
  game.start(gameType.value)
  // озвучить инструкцию на заставке игры
  window.setTimeout(() => AudioService.say(config.value.instruction), 350)
})
onBeforeUnmount(() => {
  window.clearTimeout(idleTimer)
  game.quit()
})
</script>

<template>
  <div class="screen game" :style="{ '--g-color': config.color }">
    <TopBar @back="onBack" />

    <!-- ЗАСТАВКА ИГРЫ -->
    <div v-if="game.status === 'intro'" class="screen__body">
      <span class="game__icon">{{ config.icon }}</span>
      <CharacterHelper pose="point" :speech="config.instruction" />
      <button class="btn btn--accent game__start" @click="begin">▶️ Поехали!</button>
    </div>

    <!-- ИГРА -->
    <template v-else>
      <div class="game__prompt">
        <span class="game__question">{{ game.current?.prompt }}</span>
        <button class="btn btn--round btn--ghost game__repeat" @click="speakPrompt" aria-label="Повторить вопрос">
          🔊
        </button>
      </div>
      <div class="game__stage">
        <component :is="engine" v-if="engine" :key="game.index" />
        <p v-else class="game__noengine">Эта игра скоро появится 🙂</p>
      </div>
    </template>

    <!-- НАГРАДА / ФИНИШ -->
    <RewardOverlay
      :visible="overlayVisible"
      :mode="overlayMode"
      :stars="overlayMode === 'finish' ? game.sessionStars : game.lastStars"
      :title="overlayTitle"
      :new-stickers="newStickers"
      :new-medals="newMedals"
      :next-label="overlayMode === 'finish' ? 'Ещё раз' : 'Дальше'"
      @next="onNext"
      @home="onHome"
    />
  </div>
</template>

<style scoped>
.game {
  background: radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--g-color) 16%, var(--c-bg)), var(--c-bg));
}
.game__icon {
  font-size: clamp(60px, 16vmin, 130px);
}
.game__start {
  font-size: var(--fs-lg);
  padding: var(--space-2) var(--space-4);
}
.game__prompt {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
}
.game__question {
  font-size: var(--fs-lg);
  font-weight: 900;
  text-align: center;
  text-shadow: 0 2px 0 rgba(255, 255, 255, 0.6);
}
.game__repeat {
  width: clamp(48px, 10vmin, 72px);
  height: clamp(48px, 10vmin, 72px);
  min-width: 0;
  min-height: 0;
  font-size: var(--fs-md);
  flex: 0 0 auto;
}
.game__stage {
  flex: 1;
  width: 100%;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.game__noengine {
  font-size: var(--fs-md);
  font-weight: 700;
  color: var(--c-text-soft);
}
</style>
