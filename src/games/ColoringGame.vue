<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { ColoringLevel } from '@/types'
import { COLORS, coloringOutline, itemAsset } from '@/services/assets'
import { useGameSession } from '@/composables/useGameSession'
import { AudioService } from '@/services/audio'
import AssetImage from '@/components/AssetImage.vue'

/**
 * Раскраска на Canvas. Рисуем пальцем выбранным цветом.
 * Если есть контур assets/coloring/<outline>.png — он показывается поверх
 * (раскрашиваем «внутри линий»); иначе эмодзи-подсказка просвечивает снизу.
 * Открытая активность — «победа» по кнопке «Готово» (без проигрыша).
 */
const { game, correct } = useGameSession()
const level = computed(() => game.current as ColoringLevel)

const palette = computed(() =>
  level.value.palette?.length
    ? level.value.palette
    : ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown'],
)
const current = ref<string>('red')
const outlineUrl = computed(() => coloringOutline(level.value.outline))
const guide = computed(() => itemAsset(level.value.outline))

interface Pt {
  x: number
  y: number
}
const BRUSH = 24
const canvas = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let drawing = false
let last: Pt | null = null
let W = 0
let H = 0
let DPR = 1

function resize(): void {
  const c = canvas.value
  if (!c) return
  DPR = Math.min(window.devicePixelRatio || 1, 2)
  W = c.clientWidth
  H = c.clientHeight
  c.width = Math.floor(W * DPR)
  c.height = Math.floor(H * DPR)
  ctx = c.getContext('2d')
  ctx?.setTransform(DPR, 0, 0, DPR, 0, 0)
}

onMounted(() => {
  current.value = palette.value[0]
  resize()
  window.addEventListener('resize', resize)
})
onBeforeUnmount(() => window.removeEventListener('resize', resize))

function pos(e: PointerEvent): Pt {
  const r = canvas.value!.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}
function color(): string {
  return COLORS[current.value]?.hex ?? current.value
}
function dot(p: Pt): void {
  if (!ctx) return
  ctx.fillStyle = color()
  ctx.beginPath()
  ctx.arc(p.x, p.y, BRUSH / 2, 0, Math.PI * 2)
  ctx.fill()
}
function start(e: PointerEvent): void {
  drawing = true
  last = pos(e)
  dot(last)
}
function move(e: PointerEvent): void {
  if (!drawing || !ctx || !last) return
  const p = pos(e)
  ctx.strokeStyle = color()
  ctx.lineWidth = BRUSH
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(last.x, last.y)
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
  last = p
}
function end(): void {
  drawing = false
  last = null
}
function clear(): void {
  ctx?.clearRect(0, 0, W, H)
  AudioService.sfx('tap')
}
function pick(c: string): void {
  current.value = c
  AudioService.sfx('tap')
}
function done(): void {
  correct()
}
</script>

<template>
  <div class="paint">
    <div class="paint__stage">
      <div v-if="!outlineUrl" class="paint__guide">
        <AssetImage :asset="guide" />
      </div>
      <canvas
        ref="canvas"
        class="paint__canvas"
        @pointerdown.prevent="start"
        @pointermove="move"
        @pointerup="end"
        @pointerleave="end"
        @pointercancel="end"
      />
      <img v-if="outlineUrl" :src="outlineUrl" class="paint__outline" alt="" draggable="false" />
    </div>

    <div class="paint__tools">
      <button
        v-for="c in palette"
        :key="c"
        class="swatch"
        :class="{ 'swatch--on': current === c }"
        :style="{ background: COLORS[c]?.hex || c }"
        :aria-label="COLORS[c]?.name || c"
        @click="pick(c)"
      />
      <button class="btn btn--ghost paint__btn" @click="clear" aria-label="Стереть">🧽</button>
      <button class="btn btn--accent paint__btn" @click="done" aria-label="Готово">✓</button>
    </div>
  </div>
</template>

<style scoped>
.paint {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-1);
}
.paint__stage {
  position: relative;
  flex: 1;
  min-height: 0;
  background: var(--c-white);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}
.paint__guide {
  position: absolute;
  inset: 8%;
  opacity: 0.18;
  filter: grayscale(1);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.paint__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: none;
}
.paint__outline {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.paint__tools {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
}
.swatch {
  width: clamp(44px, 10vmin, 68px);
  height: clamp(44px, 10vmin, 68px);
  border-radius: 50%;
  box-shadow: var(--shadow-sm);
  border: 4px solid transparent;
  transition: transform 0.1s ease;
}
.swatch--on {
  border-color: var(--c-text);
  transform: scale(1.15);
}
.paint__btn {
  width: clamp(56px, 12vmin, 84px);
  height: clamp(56px, 12vmin, 84px);
  min-width: 0;
  min-height: 0;
  font-size: var(--fs-lg);
}
</style>
