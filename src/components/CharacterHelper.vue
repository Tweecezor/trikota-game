<script setup lang="ts">
import { computed } from 'vue'
import type { Pose } from '@/types'
import { useSettingsStore } from '@/stores/settings'
import { characterAsset } from '@/services/assets'
import { AudioService } from '@/services/audio'
import AssetImage from './AssetImage.vue'

/**
 * Персонаж-помощник. Показывает активного героя в нужной позе и реплику.
 * Тап по персонажу — повторить реплику голосом (важная для малышей функция).
 */
const props = withDefaults(
  defineProps<{
    pose?: Pose
    speech?: string
    size?: string
  }>(),
  { pose: 'idle', speech: '', size: 'clamp(96px, 26vmin, 220px)' },
)

const emit = defineEmits<{ repeat: [] }>()

const settings = useSettingsStore()
const asset = computed(() => characterAsset(settings.activeHelper, props.pose))

function onTap(): void {
  if (props.speech) AudioService.say(props.speech)
  emit('repeat')
}
</script>

<template>
  <div class="helper">
    <transition name="bubble">
      <div v-if="speech" class="helper__bubble" :key="speech">
        <span>{{ speech }}</span>
        <span class="helper__hinticon">🔊</span>
      </div>
    </transition>
    <button class="helper__char float" :style="{ width: size, height: size }" @click="onTap" aria-label="Повторить">
      <AssetImage :asset="asset" />
    </button>
  </div>
</template>

<style scoped>
.helper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}
.helper__char {
  background: none;
  display: block;
}
.helper__bubble {
  background: var(--c-white);
  color: var(--c-text);
  font-size: var(--fs-md);
  font-weight: 800;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  max-width: min(80vw, 520px);
  text-align: center;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}
.helper__bubble::after {
  content: '';
  position: absolute;
  bottom: -14px;
  left: 50%;
  transform: translateX(-50%);
  border: 10px solid transparent;
  border-top-color: var(--c-white);
}
.helper__hinticon {
  font-size: 0.8em;
  opacity: 0.7;
}
.bubble-enter-active {
  transition:
    transform 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.3),
    opacity 0.3s ease;
}
.bubble-enter-from {
  transform: scale(0.7) translateY(10px);
  opacity: 0;
}
</style>
