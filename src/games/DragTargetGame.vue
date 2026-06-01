<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { DragTargetLevel } from '@/types'
import { itemAsset } from '@/services/assets'
import { shuffle } from '@/services/levels'
import { useGameSession } from '@/composables/useGameSession'
import { AudioService } from '@/services/audio'
import { Haptics } from '@/services/haptics'
import AssetImage from '@/components/AssetImage.vue'

/**
 * Универсальный движок перетаскивания в зону.
 * Покрывает три игры через конфиг уровня:
 *   - cleanup  — одна зона (коробка), все предметы туда;
 *   - sorting  — несколько зон-категорий, каждый предмет в свою;
 *   - puzzle   — зоны-силуэты, каждый кусочек на свой контур.
 * «Не проигрывает»: неверная зона — предмет возвращается + мягкая подсказка;
 * после двух ошибок правильная зона подсвечивается во время перетаскивания.
 */
const { game, correct, wrong } = useGameSession()
const level = computed(() => game.current as DragTargetLevel)

interface PlayItem {
  uid: number
  key: string
  zone: string
  placed: boolean
}
const items = ref<PlayItem[]>([])

function setup(): void {
  items.value = shuffle(level.value.items).map((it, i) => ({
    uid: i,
    key: it.key,
    zone: it.zone,
    placed: false,
  }))
  dragUid.value = null
}
onMounted(setup)
watch(() => game.index, setup)

const trayItems = computed(() => items.value.filter((i) => !i.placed))
function placedIn(zoneId: string): PlayItem[] {
  return items.value.filter((i) => i.placed && i.zone === zoneId)
}

// --- перетаскивание ---
const dragUid = ref<number | null>(null)
const ghost = reactive({ x: 0, y: 0, key: '' })
const dragItem = computed(() => items.value.find((i) => i.uid === dragUid.value) ?? null)
const showHint = computed(() => game.hintLevel >= 2)
const shakeZone = ref<string | null>(null)

function startDrag(e: PointerEvent, it: PlayItem): void {
  dragUid.value = it.uid
  ghost.key = it.key
  ghost.x = e.clientX
  ghost.y = e.clientY
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onCancel)
}
function onMove(e: PointerEvent): void {
  ghost.x = e.clientX
  ghost.y = e.clientY
}
function detach(): void {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerup', onUp)
  window.removeEventListener('pointercancel', onCancel)
}
function onCancel(): void {
  detach()
  dragUid.value = null
}
function onUp(e: PointerEvent): void {
  detach()
  const it = dragItem.value
  dragUid.value = null
  if (!it) return
  const el = document.elementFromPoint(e.clientX, e.clientY)
  const zoneEl = el ? (el.closest('[data-zone]') as HTMLElement | null) : null
  const zoneId = zoneEl?.dataset.zone
  if (zoneId && zoneId === it.zone) {
    it.placed = true
    if (items.value.every((i) => i.placed)) {
      correct() // все на местах — победа
    } else {
      AudioService.sfx('sparkle')
      Haptics.pop()
    }
  } else if (zoneId) {
    shakeZone.value = zoneId
    window.setTimeout(() => {
      if (shakeZone.value === zoneId) shakeZone.value = null
    }, 500)
    wrong('Не сюда. Попробуй другое место!')
  }
  // брошено мимо зон — предмет просто остаётся в лотке
}
onBeforeUnmount(detach)

function asset(key: string) {
  return itemAsset(key, level.value.category)
}
</script>

<template>
  <div class="drag">
    <div class="drag__zones">
      <div
        v-for="z in level.zones"
        :key="z.id"
        class="zone"
        :class="{
          'zone--hint': showHint && dragItem !== null && dragItem.zone === z.id,
          'zone--shake': shakeZone === z.id,
        }"
        :data-zone="z.id"
      >
        <div v-if="z.silhouette && !placedIn(z.id).length" class="zone__sil">
          <AssetImage :asset="asset(z.silhouette)" />
        </div>
        <div v-if="z.emoji" class="zone__bin">
          <span class="zone__binicon">{{ z.emoji }}</span>
          <span v-if="z.label" class="zone__binlabel">{{ z.label }}</span>
        </div>
        <div class="zone__placed">
          <div v-for="p in placedIn(z.id)" :key="p.uid" class="zone__item">
            <AssetImage :asset="asset(p.key)" />
          </div>
        </div>
      </div>
    </div>

    <div class="drag__tray">
      <button
        v-for="it in trayItems"
        :key="it.uid"
        class="piece"
        :class="{ 'piece--dragging': dragUid === it.uid }"
        @pointerdown.prevent="startDrag($event, it)"
      >
        <AssetImage :asset="asset(it.key)" />
      </button>
    </div>

    <div v-if="dragItem" class="ghost" :style="{ left: ghost.x + 'px', top: ghost.y + 'px' }">
      <AssetImage :asset="asset(ghost.key)" />
    </div>
  </div>
</template>

<style scoped>
.drag {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-1);
  touch-action: none;
}
.drag__zones {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: center;
  min-height: 0;
}
.zone {
  position: relative;
  flex: 1 1 clamp(120px, 28vmin, 240px);
  max-width: 320px;
  align-self: stretch;
  background: rgba(255, 255, 255, 0.6);
  border: 4px dashed var(--c-locked);
  border-radius: var(--r-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-2);
  gap: var(--space-1);
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}
.zone--hint {
  border-color: var(--c-primary);
  background: color-mix(in srgb, var(--c-primary) 18%, white);
  animation: zone-pulse 0.9s ease-in-out infinite;
}
.zone--shake {
  border-color: var(--c-pink);
  background: color-mix(in srgb, var(--c-pink) 16%, white);
  animation: zone-shake 0.45s ease;
}
@keyframes zone-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-9px);
  }
  40% {
    transform: translateX(9px);
  }
  60% {
    transform: translateX(-6px);
  }
  80% {
    transform: translateX(6px);
  }
}
.zone__sil {
  position: absolute;
  inset: 18%;
  opacity: 0.22;
  filter: grayscale(1);
}
.zone__bin {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.zone__binicon {
  font-size: clamp(40px, 11vmin, 80px);
}
.zone__binlabel {
  font-size: var(--fs-sm);
  font-weight: 800;
  color: var(--c-text-soft);
}
.zone__placed {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
  align-content: center;
  width: 100%;
}
.zone__item {
  width: clamp(36px, 9vmin, 64px);
  height: clamp(36px, 9vmin, 64px);
}
.drag__tray {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  justify-content: center;
  align-items: center;
  background: rgba(255, 255, 255, 0.5);
  border-radius: var(--r-md);
  padding: var(--space-2);
  min-height: clamp(90px, 20vmin, 160px);
}
.piece {
  width: clamp(64px, 15vmin, 120px);
  height: clamp(64px, 15vmin, 120px);
  background: var(--c-white);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
  touch-action: none;
}
.piece--dragging {
  opacity: 0.25;
}
.ghost {
  position: fixed;
  transform: translate(-50%, -50%);
  width: clamp(64px, 15vmin, 120px);
  height: clamp(64px, 15vmin, 120px);
  pointer-events: none;
  z-index: 40;
  filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.3));
}
@keyframes zone-pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.03);
  }
}
@media (prefers-reduced-motion: reduce) {
  .zone--hint {
    animation: none;
  }
}
</style>
