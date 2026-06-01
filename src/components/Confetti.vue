<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useSettingsStore } from '@/stores/settings'

/** Конфетти на canvas. Включается пропом `active`. Уважает «меньше движения». */
const props = withDefaults(defineProps<{ active: boolean; count?: number }>(), { count: 90 })
const settings = useSettingsStore()
const canvas = ref<HTMLCanvasElement | null>(null)

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  rot: number
  vr: number
}

const PALETTE = ['#FFD23F', '#FF8A3D', '#FF6FA5', '#4FB0E6', '#8AC926', '#9B5DE5', '#FFFFFF']
let raf = 0
let particles: Particle[] = []
let ctx: CanvasRenderingContext2D | null = null

function spawn(w: number): Particle {
  return {
    x: Math.random() * w,
    y: -20 - Math.random() * 60,
    vx: (Math.random() - 0.5) * 2.2,
    vy: 2 + Math.random() * 3.5,
    size: 7 + Math.random() * 9,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
  }
}

function loop(): void {
  const c = canvas.value
  if (!c || !ctx) return
  ctx.clearRect(0, 0, c.width, c.height)
  let alive = 0
  for (const p of particles) {
    p.x += p.vx
    p.y += p.vy
    p.vy += 0.04
    p.rot += p.vr
    if (p.y < c.height + 20) alive++
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.color
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
    ctx.restore()
  }
  if (alive > 0) {
    raf = requestAnimationFrame(loop)
  } else {
    ctx.clearRect(0, 0, c.width, c.height)
  }
}

function start(): void {
  const c = canvas.value
  if (!c || settings.reducedMotion) return
  c.width = c.clientWidth
  c.height = c.clientHeight
  ctx = c.getContext('2d')
  if (!ctx) return
  particles = Array.from({ length: props.count }, () => spawn(c.width))
  cancelAnimationFrame(raf)
  loop()
}

watch(
  () => props.active,
  (v) => {
    if (v) start()
    else cancelAnimationFrame(raf)
  },
)

onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <canvas ref="canvas" class="confetti" aria-hidden="true" />
</template>

<style scoped>
.confetti {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
}
</style>
