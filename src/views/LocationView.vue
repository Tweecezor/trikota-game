<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { GameConfig, LocationId } from '@/types'
import { getLocation } from '@/config/locations.config'
import { getGame } from '@/config/games.config'
import { useProgressStore } from '@/stores/progress'
import { LevelService } from '@/services/levels'
import { AudioService } from '@/services/audio'
import TopBar from '@/components/TopBar.vue'

const props = defineProps<{ id: string }>()
const router = useRouter()
const progress = useProgressStore()

const location = computed(() => getLocation(props.id as LocationId))
const games = computed<GameConfig[]>(() => location.value.games.map(getGame))

function play(game: GameConfig): void {
  if (!game.implemented || !LevelService.has(game.type)) {
    AudioService.say('Эта игра скоро появится!')
    return
  }
  AudioService.sfx('tap')
  router.push(`/play/${game.type}`)
}
</script>

<template>
  <div class="screen" :style="{ '--loc-color': location.color }">
    <TopBar @back="router.push('/map')" />

    <h1 class="title loc-view__title">{{ location.emoji }} {{ location.name }}</h1>

    <div class="screen__body loc-view__scroll">
      <div class="loc-view__grid">
        <button
          v-for="game in games"
          :key="game.type"
          class="gamecard"
          :class="{ 'gamecard--soon': !game.implemented }"
          :style="{ '--g-color': game.color }"
          @click="play(game)"
        >
          <span class="gamecard__icon">{{ game.icon }}</span>
          <span class="gamecard__title">{{ game.title }}</span>
          <span v-if="!game.implemented" class="gamecard__soon">скоро</span>
          <span v-else-if="progress.completedCount(game.type)" class="gamecard__done">
            ⭐ {{ progress.starsForGame(game.type) }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loc-view__title {
  flex: 0 0 auto;
  margin: var(--space-1) 0;
}
.loc-view__scroll {
  justify-content: flex-start;
  overflow-y: auto;
  width: 100%;
}
.loc-view__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(clamp(140px, 30vmin, 240px), 1fr));
  gap: var(--space-3);
  width: 100%;
  max-width: 1000px;
  padding: var(--space-2);
}
.gamecard {
  background: var(--c-white);
  border-radius: var(--r-md);
  padding: var(--space-3) var(--space-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  box-shadow: var(--shadow-md);
  border-bottom: 8px solid var(--g-color);
  transition: transform 0.1s ease;
  min-height: var(--tap);
}
.gamecard:active {
  transform: scale(0.96);
}
.gamecard--soon {
  filter: grayscale(0.8);
  opacity: 0.6;
}
.gamecard__icon {
  font-size: clamp(48px, 12vmin, 90px);
}
.gamecard__title {
  font-size: var(--fs-md);
  font-weight: 800;
  text-align: center;
}
.gamecard__soon {
  font-size: var(--fs-sm);
  font-weight: 800;
  color: var(--c-text-soft);
  text-transform: uppercase;
}
.gamecard__done {
  font-size: var(--fs-sm);
  font-weight: 800;
  color: var(--c-primary-d);
}
</style>
