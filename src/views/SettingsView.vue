<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '@/stores/settings'
import { useProgressStore } from '@/stores/progress'
import { HELPER_CHOICES } from '@/config/characters.config'
import { characterAsset } from '@/services/assets'
import { AudioService } from '@/services/audio'
import TopBar from '@/components/TopBar.vue'
import AssetImage from '@/components/AssetImage.vue'
import ParentalGate from '@/components/ParentalGate.vue'

const router = useRouter()
const settings = useSettingsStore()
const progress = useProgressStore()

const unlocked = ref(false)
const confirmReset = ref(false)

function chooseHelper(id: string): void {
  settings.setHelper(id)
  AudioService.say('Привет!')
}

function doReset(): void {
  progress.reset()
  confirmReset.value = false
  AudioService.sfx('tap')
}
</script>

<template>
  <div class="screen">
    <TopBar :show-stars="false" @back="router.push('/')" />
    <h1 class="title set__title">⚙️ Настройки</h1>

    <ParentalGate v-if="!unlocked" @unlock="unlocked = true" @cancel="router.push('/')" />

    <div v-else class="screen__body set__scroll">
      <div class="set__list">
        <!-- переключатели -->
        <label class="set__row">
          <span>🔊 Звук</span>
          <input type="checkbox" :checked="settings.soundOn" @change="settings.toggle('soundOn')" />
        </label>
        <label class="set__row">
          <span>🗣️ Голос (озвучка)</span>
          <input type="checkbox" :checked="settings.voiceOn" @change="settings.toggle('voiceOn')" />
        </label>
        <label class="set__row">
          <span>🎵 Музыка</span>
          <input type="checkbox" :checked="settings.musicOn" @change="settings.toggle('musicOn')" />
        </label>
        <label class="set__row">
          <span>📳 Вибрация</span>
          <input type="checkbox" :checked="settings.hapticsOn" @change="settings.toggle('hapticsOn')" />
        </label>
        <label class="set__row">
          <span>🐢 Меньше движения</span>
          <input type="checkbox" :checked="settings.reducedMotion" @change="settings.toggle('reducedMotion')" />
        </label>

        <!-- громкость -->
        <div class="set__row set__row--col">
          <span>🔈 Громкость</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            :value="settings.volume"
            @input="settings.set('volume', +($event.target as HTMLInputElement).value)"
          />
        </div>

        <!-- выбор помощника -->
        <div class="set__row set__row--col">
          <span>🐱 Помощник</span>
          <div class="set__helpers">
            <button
              v-for="c in HELPER_CHOICES"
              :key="c.id"
              class="set__helper"
              :class="{ 'set__helper--on': settings.activeHelper === c.id }"
              @click="chooseHelper(c.id)"
            >
              <AssetImage :asset="characterAsset(c.id)" size="64px" round />
              <span>{{ c.name }}</span>
            </button>
          </div>
        </div>

        <!-- сброс прогресса -->
        <div class="set__danger">
          <button v-if="!confirmReset" class="btn btn--ghost" @click="confirmReset = true">
            🗑️ Сбросить прогресс
          </button>
          <template v-else>
            <p class="set__danger-q">Точно стереть все звёзды и награды?</p>
            <div class="set__danger-actions">
              <button class="btn btn--ghost" @click="confirmReset = false">Нет</button>
              <button class="btn btn--accent" @click="doReset">Да, стереть</button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.set__title {
  flex: 0 0 auto;
  margin: var(--space-1) 0;
}
.set__scroll {
  justify-content: flex-start;
  overflow-y: auto;
  width: 100%;
}
.set__list {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.set__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--c-white);
  border-radius: var(--r-md);
  padding: var(--space-2) var(--space-3);
  font-size: var(--fs-md);
  font-weight: 700;
  box-shadow: var(--shadow-sm);
  gap: var(--space-2);
}
.set__row--col {
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-2);
}
.set__row input[type='checkbox'] {
  width: 56px;
  height: 32px;
  accent-color: var(--c-accent);
  transform: scale(1.4);
}
.set__row input[type='range'] {
  width: 100%;
  height: 36px;
  accent-color: var(--c-accent);
}
.set__helpers {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
  justify-content: center;
}
.set__helper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-1);
  border-radius: var(--r-sm);
  font-size: var(--fs-sm);
  font-weight: 700;
  background: var(--c-bg);
  border: 3px solid transparent;
}
.set__helper--on {
  border-color: var(--c-accent);
  background: color-mix(in srgb, var(--c-accent) 18%, white);
}
.set__danger {
  margin-top: var(--space-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}
.set__danger-q {
  font-size: var(--fs-sm);
  font-weight: 700;
  text-align: center;
}
.set__danger-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
