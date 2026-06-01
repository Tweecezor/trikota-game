<script setup lang="ts">
import { useProgressStore } from '@/stores/progress'
import { AudioService } from '@/services/audio'

/**
 * Верхняя панель: кнопка «назад» и счётчик звёзд.
 * Кнопки крупные, в углах — удобно для маленьких пальчиков.
 */
withDefaults(defineProps<{ showStars?: boolean; showBack?: boolean }>(), {
  showStars: true,
  showBack: true,
})

const emit = defineEmits<{ back: [] }>()
const progress = useProgressStore()

function onBack(): void {
  AudioService.sfx('tap')
  emit('back')
}
</script>

<template>
  <header class="topbar">
    <button v-if="showBack" class="btn btn--round btn--ghost topbar__back" @click="onBack" aria-label="Назад">
      <span class="topbar__icon">⬅️</span>
    </button>
    <div v-else class="topbar__spacer" />

    <div v-if="showStars" class="topbar__stars">
      <span class="topbar__star">⭐</span>
      <span class="topbar__count">{{ progress.totalStars }}</span>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: var(--space-2);
  flex: 0 0 auto;
}
.topbar__back {
  width: var(--tap);
  height: var(--tap);
  min-width: 0;
  min-height: 0;
}
.topbar__icon {
  font-size: var(--fs-lg);
}
.topbar__spacer {
  width: var(--tap);
}
.topbar__stars {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  background: var(--c-white);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--r-pill);
  box-shadow: var(--shadow-sm);
  font-size: var(--fs-md);
  font-weight: 900;
}
.topbar__star {
  font-size: 1.2em;
}
.topbar__count {
  color: var(--c-primary-d);
  min-width: 1ch;
}
</style>
