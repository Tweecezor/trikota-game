<script setup lang="ts">
import { computed } from 'vue'
import type { AssetDescriptor } from '@/types'

/**
 * Универсальный рендер ассета. Если есть картинка (url) — показывает её,
 * иначе — эмодзи или цветной кружок (плейсхолдер). Так игра работает без арта.
 */
const props = withDefaults(
  defineProps<{
    asset: AssetDescriptor
    /** Размер квадратной области (CSS-значение). */
    size?: string
    round?: boolean
  }>(),
  { size: '100%', round: false },
)

const mode = computed<'img' | 'color' | 'emoji'>(() => {
  if (props.asset.url) return 'img'
  if (props.asset.color && !props.asset.emoji) return 'color'
  return 'emoji'
})
</script>

<template>
  <div class="asset" :class="{ 'asset--round': round }" :style="{ width: size, height: size }">
    <img v-if="mode === 'img'" :src="asset.url" :alt="asset.label || ''" draggable="false" />
    <div v-else-if="mode === 'color'" class="asset__color" :style="{ background: asset.color }" />
    <span v-else class="asset__emoji">{{ asset.emoji }}</span>
  </div>
</template>

<style scoped>
.asset {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  container-type: size;
}
.asset--round {
  border-radius: 50%;
}
.asset img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.asset__color {
  width: 86%;
  height: 86%;
  border-radius: 24%;
  box-shadow: inset 0 -6px 0 rgba(0, 0, 0, 0.12);
}
.asset__emoji {
  line-height: 1;
  /* эмодзи-иконка масштабируется от размера контейнера (container query units) */
  font-size: 62cqmin;
}
</style>
