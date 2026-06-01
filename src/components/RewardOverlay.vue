<script setup lang="ts">
import { computed, watch } from 'vue'
import type { MedalDef, StickerDef } from '@/types'
import { APP_CONFIG } from '@/config/app.config'
import { AudioService } from '@/services/audio'
import CharacterHelper from './CharacterHelper.vue'
import Confetti from './Confetti.vue'

/**
 * Оверлей награды. mode='correct' — после уровня, mode='finish' — конец сессии.
 * Показывает звёзды, конфетти, новые наклейки/медали и крупные кнопки.
 */
const props = withDefaults(
  defineProps<{
    visible: boolean
    mode?: 'correct' | 'finish'
    stars: number
    title: string
    newStickers?: StickerDef[]
    newMedals?: MedalDef[]
    nextLabel?: string
  }>(),
  { mode: 'correct', newStickers: () => [], newMedals: () => [], nextLabel: 'Дальше' },
)

const emit = defineEmits<{ next: []; home: [] }>()

// для mode='correct' рисуем 3 звезды и заполняем заработанные
const starSlots = computed(() =>
  Array.from({ length: APP_CONFIG.starsPerLevel }, (_, i) => i < props.stars),
)

// звёзды появляются по очереди — на каждую играем искорку
watch(
  () => props.visible,
  (v) => {
    if (v && props.mode === 'correct') {
      for (let i = 0; i < props.stars; i++) {
        window.setTimeout(() => AudioService.sfx('sparkle'), 220 + i * 240)
      }
    }
  },
)
</script>

<template>
  <transition name="reward">
    <div v-if="visible" class="reward">
      <Confetti :active="visible" />

      <div class="reward__card pop-in">
        <CharacterHelper pose="celebrate" size="clamp(110px, 28vmin, 240px)" :speech="''" />

        <h2 class="reward__title">{{ title }}</h2>

        <!-- звёзды за уровень -->
        <div v-if="mode === 'correct'" class="reward__stars">
          <span
            v-for="(filled, i) in starSlots"
            :key="i"
            class="reward__star"
            :class="{ 'reward__star--on': filled }"
            :style="filled ? { animationDelay: i * 0.22 + 's' } : {}"
            >⭐</span
          >
        </div>

        <!-- итог сессии -->
        <div v-else class="reward__total">
          <span class="reward__star reward__star--on">⭐</span>
          <span class="reward__totalnum">{{ stars }}</span>
        </div>

        <!-- новые награды -->
        <div v-if="newStickers.length || newMedals.length" class="reward__new">
          <div v-for="m in newMedals" :key="m.id" class="reward__badge reward__badge--medal pop-in">
            <span class="reward__badgeicon">{{ m.emoji }}</span>
            <span class="reward__badgename">{{ m.name }}</span>
          </div>
          <div v-for="s in newStickers" :key="s.id" class="reward__badge pop-in">
            <span class="reward__badgeicon">{{ s.emoji }}</span>
            <span class="reward__badgename">{{ s.name }}</span>
          </div>
        </div>

        <div class="reward__actions">
          <button v-if="mode === 'finish'" class="btn btn--ghost" @click="emit('home')">🗺️ На карту</button>
          <button class="btn btn--accent" @click="emit('next')">{{ nextLabel }} ▶️</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.reward {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 59, 42, 0.45);
  backdrop-filter: blur(3px);
  padding: var(--space-2);
}
.reward__card {
  position: relative;
  z-index: 6;
  background: var(--c-bg);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  max-width: min(92vw, 560px);
  max-height: 92vh;
  overflow: auto;
}
.reward__title {
  font-size: var(--fs-lg);
  font-weight: 900;
  color: var(--c-accent);
}
.reward__stars {
  display: flex;
  gap: var(--space-1);
}
.reward__star {
  font-size: var(--fs-xl);
  filter: grayscale(1);
  opacity: 0.35;
  transform: scale(0.8);
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.3);
}
.reward__star--on {
  filter: none;
  opacity: 1;
  transform: scale(1);
  animation: star-pop 0.5s cubic-bezier(0.2, 0.9, 0.4, 1.3) both;
}
@keyframes star-pop {
  0% {
    transform: scale(0.2) rotate(-40deg);
    opacity: 0;
  }
  60% {
    transform: scale(1.3) rotate(10deg);
    opacity: 1;
  }
  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .reward__star--on {
    animation: none;
  }
}
.reward__total {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--fs-xl);
  font-weight: 900;
}
.reward__totalnum {
  color: var(--c-primary-d);
}
.reward__new {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  justify-content: center;
}
.reward__badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--c-white);
  border-radius: var(--r-md);
  padding: var(--space-2);
  box-shadow: var(--shadow-sm);
  min-width: 96px;
}
.reward__badge--medal {
  background: linear-gradient(180deg, #fff6d6, #ffe9a8);
}
.reward__badgeicon {
  font-size: var(--fs-lg);
}
.reward__badgename {
  font-size: var(--fs-sm);
  font-weight: 700;
  text-align: center;
}
.reward__actions {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
  justify-content: center;
  margin-top: var(--space-1);
}
.reward-enter-active,
.reward-leave-active {
  transition: opacity 0.25s ease;
}
.reward-enter-from,
.reward-leave-to {
  opacity: 0;
}
</style>
