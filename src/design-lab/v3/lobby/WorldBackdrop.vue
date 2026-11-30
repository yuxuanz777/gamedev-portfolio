<template>
  <div class="wbd" aria-hidden="true">
    <div
      v-for="(theme, key) in stageThemes"
      :key="key"
      class="wbd-sky"
      :class="{ 'is-on': key === worldKey }"
      :style="{ background: `radial-gradient(ellipse 60% 55% at 42% 48%, ${theme.light}33, transparent 70%), linear-gradient(${theme.top}, ${theme.bottom})` }"
    ></div>
    <div v-if="worldKey === 'magnetwin'" class="wbd-blueprint"></div>
    <canvas ref="canvasEl" class="wbd-particles"></canvas>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { WorldId } from '../content'
import { stageThemes, type StageTheme } from './data'

const props = defineProps<{ world: WorldId | null; still: boolean }>()
const worldKey = computed(() => props.world ?? 'none')
const theme = computed<StageTheme>(() => stageThemes[worldKey.value])

const canvasEl = ref<HTMLCanvasElement | null>(null)
interface Particle { x: number; y: number; vx: number; vy: number; size: number; life: number; phase: number; tint: number }
let particles: Particle[] = []
let frame = 0
let width = 0
let height = 0
let resizeObserver: ResizeObserver | null = null

function spawn(kind: StageTheme['particles'], fresh = false): Particle {
  const r = Math.random
  const base: Particle = { x: r() * width, y: r() * height, vx: 0, vy: 0, size: 2, life: r(), phase: r() * Math.PI * 2, tint: r() < 0.5 ? 0 : 1 }
  if (kind === 'mote') return { ...base, y: fresh ? r() * height : height + 4, vx: (r() - 0.5) * 0.15, vy: -(0.25 + r() * 0.45), size: 2 + Math.round(r() * 2) }
  if (kind === 'glitch') return { ...base, size: 3 + Math.round(r() * 8), vx: 0, vy: 0 }
  if (kind === 'data') return { ...base, y: fresh ? r() * height : height + 4, vy: -(0.6 + r() * 0.9), size: 3 }
  if (kind === 'field') {
    const upper = base.y < height / 2
    return { ...base, tint: upper ? 0 : 1, vx: (upper ? 1 : -1) * (0.6 + r() * 0.8), size: 14 + Math.round(r() * 24) }
  }
  return { ...base, vx: (r() - 0.5) * 0.12, vy: (r() - 0.5) * 0.12, size: 2 }
}

function reseed() {
  const kind = theme.value.particles
  const count = kind === 'field' ? 26 : kind === 'glitch' ? 22 : 46
  particles = Array.from({ length: count }, () => spawn(kind, true))
}

function draw(step: boolean) {
  const canvas = canvasEl.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return
  const { light, accent, particles: kind } = theme.value
  ctx.clearRect(0, 0, width, height)
  for (const p of particles) {
    if (step) {
      p.x += p.vx
      p.y += p.vy
      p.life += 0.006
      if (kind === 'glitch' && Math.random() < 0.02) Object.assign(p, spawn(kind, true))
      if (p.y < -10 || p.y > height + 10 || p.x < -60 || p.x > width + 60) Object.assign(p, spawn(kind))
    }
    const flicker = kind === 'mote' ? 0.35 + 0.35 * Math.sin(p.life * 6 + p.phase) : kind === 'glitch' ? (Math.sin(p.life * 40 + p.phase) > 0.2 ? 0.8 : 0) : 0.45
    ctx.globalAlpha = Math.max(0, flicker)
    ctx.fillStyle = p.tint ? accent : light
    // Snap to whole pixels so particles stay crisp, like the pixel art.
    const x = Math.round(p.x)
    const y = Math.round(p.y)
    if (kind === 'field') ctx.fillRect(x, y, p.size, 2)
    else if (kind === 'glitch') ctx.fillRect(x, y, p.size * 2, p.size / 2)
    else ctx.fillRect(x, y, p.size, p.size)
  }
  ctx.globalAlpha = 1
}

function loop() {
  draw(true)
  frame = requestAnimationFrame(loop)
}

function restart() {
  cancelAnimationFrame(frame)
  frame = 0
  reseed()
  if (props.still) draw(false)
  else frame = requestAnimationFrame(loop)
}

function resize() {
  const canvas = canvasEl.value
  if (!canvas) return
  width = canvas.clientWidth
  height = canvas.clientHeight
  canvas.width = width
  canvas.height = height
  restart()
}

watch(() => [worldKey.value, props.still], restart)
onMounted(() => {
  resizeObserver = new ResizeObserver(resize)
  if (canvasEl.value) resizeObserver.observe(canvasEl.value)
  resize()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  resizeObserver?.disconnect()
})
</script>

<style scoped>
.wbd { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.wbd-sky { position: absolute; inset: 0; opacity: 0; transition: opacity 360ms steps(4, end); }
.wbd-sky.is-on { opacity: 1; }
.wbd-blueprint {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 32px 32px,
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 32px 32px;
}
.wbd-particles { position: absolute; inset: 0; width: 100%; height: 100%; }

@media (prefers-reduced-motion: reduce) {
  .wbd-sky { transition: none; }
}
</style>
