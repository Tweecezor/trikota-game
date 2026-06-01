<script setup lang="ts">
import { useRouter } from 'vue-router'
import { LOCATIONS } from '@/config/locations.config'
import { locationAsset } from '@/services/assets'
import { useProgressStore } from '@/stores/progress'
import { AudioService } from '@/services/audio'
import type { LocationConfig } from '@/types'
import TopBar from '@/components/TopBar.vue'
import AssetImage from '@/components/AssetImage.vue'

const router = useRouter()
const progress = useProgressStore()

function open(loc: LocationConfig): void {
  if (progress.isLocationUnlocked(loc.id)) {
    AudioService.sfx('tap')
    router.push(`/location/${loc.id}`)
  } else {
    const left = loc.unlockStars - progress.totalStars
    AudioService.say(`Эта локация откроется. Собери ещё ${left} звёздочек!`)
  }
}
</script>

<template>
  <div class="screen">
    <TopBar @back="router.push('/')" />

    <h1 class="title map__title">Карта мира</h1>

    <div class="screen__body map__scroll">
      <div class="map__grid">
        <button
          v-for="loc in LOCATIONS"
          :key="loc.id"
          class="loc"
          :class="{ 'loc--locked': !progress.isLocationUnlocked(loc.id) }"
          :style="{ '--loc-color': loc.color }"
          @click="open(loc)"
        >
          <div class="loc__art">
            <AssetImage v-if="locationAsset(loc.id).url" :asset="locationAsset(loc.id)" />
            <span v-else class="loc__emoji">{{ loc.emoji }}</span>
            <span v-if="!progress.isLocationUnlocked(loc.id)" class="loc__lock">🔒</span>
          </div>
          <span class="loc__name">{{ loc.name }}</span>
          <span v-if="!progress.isLocationUnlocked(loc.id)" class="loc__req">⭐ {{ loc.unlockStars }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.map__title {
  flex: 0 0 auto;
  margin: var(--space-1) 0;
}
.map__scroll {
  justify-content: flex-start;
  overflow-y: auto;
  width: 100%;
}
.map__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(clamp(130px, 28vmin, 220px), 1fr));
  gap: var(--space-2);
  width: 100%;
  max-width: 1100px;
  padding: var(--space-1);
}
.loc {
  background: var(--c-white);
  border-radius: var(--r-md);
  padding: var(--space-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  box-shadow: var(--shadow-sm);
  border: 4px solid var(--loc-color);
  transition: transform 0.1s ease;
}
.loc:active {
  transform: scale(0.96);
}
.loc--locked {
  filter: grayscale(0.7);
  opacity: 0.7;
  border-color: var(--c-locked);
}
.loc__art {
  position: relative;
  width: 100%;
  aspect-ratio: 1.2;
  background: color-mix(in srgb, var(--loc-color) 22%, white);
  border-radius: var(--r-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.loc__emoji {
  font-size: clamp(48px, 12vmin, 96px);
}
.loc__lock {
  position: absolute;
  font-size: clamp(34px, 8vmin, 64px);
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.3));
}
.loc__name {
  font-size: var(--fs-md);
  font-weight: 800;
}
.loc__req {
  font-size: var(--fs-sm);
  font-weight: 800;
  color: var(--c-text-soft);
}
</style>
