<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { PopBalloonsLevel } from '@/types'
import { COLORS } from '@/services/assets'
import { useGameSession } from '@/composables/useGameSession'
import { AudioService } from '@/services/audio'
import { Haptics } from '@/services/haptics'

/** Движок «Лопай шарики» на HTML5 Canvas. */
const { game, correct } = useGameSession()
const level = computed(() => game.current as PopBalloonsLevel)
const goal = computed(() => level.value.goal ?? level.value.count)
const popped = ref(0)

const canvas = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let raf = 0
let W = 0
let H = 0
let DPR = 1
let done = false

interface Balloon {
  x: number
  y: number
  r: number
  vy: number
  sway: number
  phase: number
  color: string
  target: boolean
  popping: number
}
let balloons: Balloon[] = []

function colorOf(key: string): string {
  return COLORS[key]?.hex ?? '#FF595E'
}

function makeBalloon(): Balloon {
  const keys = level.value.colors.length ? level.value.colors : ['red', 'blue', 'green', 'yellow']
  let key = keys[Math.floor(Math.random() * keys.length)]
  // гарантируем достаточно «целевых» шариков на экране
  if (level.value.targetColor && Math.random() < 0.55) key = level.value.targetColor
  const r = Math.min(W, H) * (0.07 + Math.random() * 0.04)
  return {
    x: r + Math.random() * (W - 2 * r),
    y: H + r + Math.random() * H * 0.6,
    r,
    vy: (0.4 + Math.random() * 0.55) * (H / 600),
    sway: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    color: colorOf(key),
    target: !level.value.targetColor || key === level.value.targetColor,
    popping: 0,
  }
}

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

function drawBalloon(b: Balloon): void {
  if (!ctx) return
  const scale = b.popping ? 1 + b.popping * 0.4 : 1
  ctx.globalAlpha = b.popping ? Math.max(0, 1 - b.popping) : 1
  ctx.save()
  ctx.translate(b.x, b.y)
  ctx.scale(scale, scale)
  // нить
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, b.r)
  ctx.quadraticCurveTo(b.r * 0.3, b.r * 1.5, 0, b.r * 2)
  ctx.stroke()
  // тело
  ctx.fillStyle = b.color
  ctx.beginPath()
  ctx.ellipse(0, 0, b.r * 0.82, b.r, 0, 0, Math.PI * 2)
  ctx.fill()
  // блик
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.beginPath()
  ctx.ellipse(-b.r * 0.28, -b.r * 0.3, b.r * 0.18, b.r * 0.28, -0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.globalAlpha = 1
}

function loop(): void {
  if (!ctx) return
  ctx.clearRect(0, 0, W, H)
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i]
    if (b.popping) {
      b.popping += 0.08
      if (b.popping >= 1) {
        balloons.splice(i, 1)
        balloons.push(makeBalloon())
        continue
      }
    } else {
      b.phase += 0.02
      b.y -= b.vy
      b.x += Math.sin(b.phase) * b.sway
      if (b.y < -b.r * 2) {
        b.y = H + b.r
        b.x = b.r + Math.random() * (W - 2 * b.r)
      }
    }
    drawBalloon(b)
  }
  raf = requestAnimationFrame(loop)
}

function init(): void {
  resize()
  balloons = Array.from({ length: level.value.count }, makeBalloon)
  popped.value = 0
  done = false
  cancelAnimationFrame(raf)
  loop()
}

function onPointer(e: PointerEvent): void {
  const c = canvas.value
  if (!c || done) return
  const rect = c.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i]
    if (b.popping) continue
    const dx = (x - b.x) / (b.r * 0.9)
    const dy = (y - b.y) / b.r
    if (dx * dx + dy * dy <= 1) {
      b.popping = 0.001
      if (b.target) {
        AudioService.sfx('pop')
        Haptics.pop()
        popped.value++
        if (popped.value >= goal.value && !done) {
          done = true
          window.setTimeout(() => correct(), 350)
        }
      } else {
        AudioService.sfx('soft')
      }
      break
    }
  }
}

onMounted(() => {
  init()
  window.addEventListener('resize', resize)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <div class="pop">
    <div class="pop__goal">
      <span v-for="i in goal" :key="i" class="pop__dot" :class="{ 'pop__dot--on': i <= popped }">🎈</span>
    </div>
    <canvas ref="canvas" class="pop__canvas" @pointerdown="onPointer" />
  </div>
</template>

<style scoped>
.pop {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
}
.pop__goal {
  display: flex;
  justify-content: center;
  gap: var(--space-1);
  flex: 0 0 auto;
  padding: var(--space-1);
  flex-wrap: wrap;
}
.pop__dot {
  font-size: clamp(20px, 4vmin, 34px);
  filter: grayscale(1);
  opacity: 0.4;
  transition: all 0.25s ease;
}
.pop__dot--on {
  filter: none;
  opacity: 1;
  transform: scale(1.15);
}
.pop__canvas {
  flex: 1;
  width: 100%;
  height: 100%;
  touch-action: none;
}
</style>
