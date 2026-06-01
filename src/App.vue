<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { AudioService } from '@/services/audio'

/**
 * Корневой компонент. Главная задача — разблокировать звук по первому жесту
 * (мобильные браузеры запрещают автозвук и синтез речи без взаимодействия).
 */
function unlockAudio(): void {
  AudioService.unlock()
}

onMounted(() => {
  window.addEventListener('pointerdown', unlockAudio, { once: true })
  window.addEventListener('touchstart', unlockAudio, { once: true })
  window.addEventListener('keydown', unlockAudio, { once: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', unlockAudio)
  window.removeEventListener('touchstart', unlockAudio)
  window.removeEventListener('keydown', unlockAudio)
})
</script>

<template>
  <div id="game-root">
    <router-view v-slot="{ Component }">
      <transition name="page" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<style scoped>
#game-root {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

/* Плавный переход между экранами */
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s ease;
}
.page-enter-from {
  opacity: 0;
  transform: scale(0.98);
}
.page-leave-to {
  opacity: 0;
  transform: scale(1.02);
}

/* Уважение к настройке «меньше движения» */
@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: opacity 0.15s ease;
  }
  .page-enter-from,
  .page-leave-to {
    transform: none;
  }
}
</style>
