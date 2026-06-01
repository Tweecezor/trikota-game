<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { MEDALS, STICKERS } from '@/config/rewards.config'
import { useProgressStore } from '@/stores/progress'
import TopBar from '@/components/TopBar.vue'

const router = useRouter()
const progress = useProgressStore()

const medals = computed(() =>
  MEDALS.map((m) => ({ ...m, earned: progress.earnedMedals.includes(m.id) })),
)
const stickers = computed(() =>
  STICKERS.map((s) => ({ ...s, earned: progress.earnedStickers.includes(s.id) })),
)
</script>

<template>
  <div class="screen">
    <TopBar @back="router.push('/')" />

    <h1 class="title rewards__title">🏆 Мои награды</h1>

    <div class="screen__body rewards__scroll">
      <section class="rewards__section">
        <h2 class="rewards__h2">Медали</h2>
        <div class="rewards__grid">
          <div
            v-for="m in medals"
            :key="m.id"
            class="award"
            :class="{ 'award--locked': !m.earned, 'award--medal': true }"
          >
            <span class="award__icon">{{ m.earned ? m.emoji : '❓' }}</span>
            <span class="award__name">{{ m.earned ? m.name : '???' }}</span>
          </div>
        </div>
      </section>

      <section class="rewards__section">
        <h2 class="rewards__h2">Наклейки</h2>
        <div class="rewards__grid">
          <div v-for="s in stickers" :key="s.id" class="award" :class="{ 'award--locked': !s.earned }">
            <span class="award__icon">{{ s.earned ? s.emoji : '❓' }}</span>
            <span class="award__name">{{ s.earned ? s.name : '???' }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.rewards__title {
  flex: 0 0 auto;
  margin: var(--space-1) 0;
}
.rewards__scroll {
  justify-content: flex-start;
  overflow-y: auto;
  width: 100%;
  gap: var(--space-3);
}
.rewards__section {
  width: 100%;
  max-width: 1000px;
}
.rewards__h2 {
  font-size: var(--fs-md);
  font-weight: 800;
  color: var(--c-text-soft);
  margin-bottom: var(--space-1);
  text-align: center;
}
.rewards__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(clamp(96px, 22vmin, 150px), 1fr));
  gap: var(--space-2);
}
.award {
  background: var(--c-white);
  border-radius: var(--r-md);
  padding: var(--space-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  box-shadow: var(--shadow-sm);
  aspect-ratio: 1;
  justify-content: center;
}
.award--medal {
  background: linear-gradient(180deg, #fff6d6, #ffe9a8);
}
.award--locked {
  filter: grayscale(1);
  opacity: 0.45;
  background: var(--c-white);
}
.award__icon {
  font-size: clamp(34px, 9vmin, 64px);
}
.award__name {
  font-size: var(--fs-sm);
  font-weight: 700;
  text-align: center;
}
</style>
