<template>
  <!--
    Fixed to the viewport, so it always fills the screen however the page scrolls. Two layers of stars drift at
    different rates with the pointer and the scroll (parallax); still for reduced motion or "skip cinematics".
  -->
  <div class="wbd" aria-hidden="true">
    <div
      v-for="(theme, key) in themes"
      :key="key"
      class="wbd-sky"
      :class="{ 'is-on': key === worldKey }"
      :style="{ background: `radial-gradient(ellipse 60% 55% at 42% 48%, ${theme.stage.light}33, transparent 70%), linear-gradient(${theme.stage.top}, ${theme.stage.bottom})` }"
    ></div>
    <div v-if="worldKey === 'magnetwin'" class="wbd-blueprint"></div>
    <canvas ref="farEl" class="wbd-stars wbd-stars--far" :style="{ transform: `translate3d(${par.x * 0.4}px, ${par.y * 0.4}px, 0)` }"></canvas>
    <canvas ref="nearEl" class="wbd-stars wbd-stars--near" :style="{ transform: `translate3d(${par.x}px, ${par.y}px, 0)` }"></canvas>
    <canvas ref="canvasEl" class="wbd-particles"></canvas>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { WorldId } from '@/data/v3/caseStudies'
import { themes, type WorldTheme } from '@/data/v3/themes'

const props = defineProps<{ world: WorldId | null; still: boolean }>()
const worldKey = computed(() => props.world ?? 'none')
const stage = computed<WorldTheme['stage']>(() => themes[worldKey.value].stage)

const canvasEl = ref<HTMLCanvasElement | null>(null)
interface Particle { x: number; y: number; vx: number; vy: number; size: number; life: number; phase: number; tint: number }
let particles: Particle[] = []
let frame = 0
let width = 0
let height = 0
let resizeObserver: ResizeObserver | null = null

function spawn(kind: WorldTheme['stage']['particles'], fresh = false): Particle {
  const r = Math.random
  const base: Particle = { x: r() * width, y: r() * height, vx: 0, vy: 0, size: 2, life: r(), phase: r() * Math.PI * 2, tint: r() < 0.5 ? 0 : 1 }
  if (kind === 'mote') return { ...base, y: fresh ? r() * height : height + 4, vx: (r() - 0.5) * 0.15, vy: -(0.25 + r() * 0.45), size: 2 + Math.round(r() * 2) }
  if (kind === 'glitch') return { ...base, size: 3 + Math.round(r() * 8) }
  if (kind === 'data') return { ...base, y: fresh ? r() * height : height + 4, vy: -(0.6 + r() * 0.9), size: 3 }
  if (kind === 'leaf') return { ...base, y: fresh ? r() * height : -6, vx: 0.25 + r() * 0.35, vy: 0.35 + r() * 0.4, size: 3 + Math.round(r() * 2), tint: r() < 0.8 ? 0 : 1 }
  if (kind === 'field') {
    const upper = base.y < height / 2
    return { ...base, tint: upper ? 0 : 1, vx: (upper ? 1 : -1) * (0.6 + r() * 0.8), size: 14 + Math.round(r() * 24) }
  }
  return { ...base, vx: (r() - 0.5) * 0.12, vy: (r() - 0.5) * 0.12 }
}

function reseed() {
  const kind = stage.value.particles
  const count = kind === 'field' ? 26 : kind === 'glitch' ? 22 : kind === 'leaf' ? 30 : 46
  particles = Array.from({ length: count }, () => spawn(kind, true))
}

function draw(step: boolean) {
  const ctx = canvasEl.value?.getContext('2d')
  if (!ctx) return
  const { light, accent, particles: kind } = stage.value
  ctx.clearRect(0, 0, width, height)
  for (const p of particles) {
    if (step) {
      p.x += kind === 'leaf' ? p.vx + Math.sin(p.life * 4 + p.phase) * 0.4 : p.vx
      p.y += p.vy
      p.life += 0.006
      if (kind === 'glitch' && Math.random() < 0.02) Object.assign(p, spawn(kind, true))
      if (p.y < -10 || p.y > height + 10 || p.x < -60 || p.x > width + 60) Object.assign(p, spawn(kind))
    }
    const alpha = kind === 'mote' ? 0.35 + 0.35 * Math.sin(p.life * 6 + p.phase)
      : kind === 'glitch' ? (Math.sin(p.life * 40 + p.phase) > 0.2 ? 0.8 : 0)
        : kind === 'leaf' ? 0.55 : 0.45
    ctx.globalAlpha = Math.max(0, alpha)
    ctx.fillStyle = p.tint ? accent : light
    // Whole pixels only, so particles stay as crisp as the pixel art.
    const x = Math.round(p.x)
    const y = Math.round(p.y)
    if (kind === 'field') ctx.fillRect(x, y, p.size, 2)
    else if (kind === 'glitch') ctx.fillRect(x, y, p.size * 2, Math.max(1, p.size / 2))
    else if (kind === 'leaf') ctx.fillRect(x, y, p.size + 1, Math.max(2, p.size - 1))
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

/* ---------- Star field: two static layers drawn once, moved for parallax ---------- */
const farEl = ref<HTMLCanvasElement | null>(null)
const nearEl = ref<HTMLCanvasElement | null>(null)
const par = reactive({ x: 0, y: 0 })
const pointer = { x: 0, y: 0 }
function drawStars(el: HTMLCanvasElement | null, count: number, sizes: number[], alpha: number, seed: number) {
  if (!el) return
  const w = el.clientWidth
  const h = el.clientHeight
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) return
  let n = seed
  const rand = () => ((n = (n * 16807) % 2147483647) / 2147483647)
  ctx.clearRect(0, 0, w, h)
  for (let i = 0; i < count; i++) {
    const size = sizes[Math.floor(rand() * sizes.length)]
    ctx.globalAlpha = alpha * (0.45 + rand() * 0.55)
    ctx.fillStyle = rand() < 0.15 ? '#f4cb52' : '#f1eee4'
    ctx.fillRect(Math.round(rand() * w), Math.round(rand() * h), size, size)
  }
  ctx.globalAlpha = 1
}
function paintStars() {
  const area = window.innerWidth * window.innerHeight
  drawStars(farEl.value, Math.round(area / 9000), [1, 1, 2], 0.55, 7)
  drawStars(nearEl.value, Math.round(area / 26000), [2, 2, 3], 0.8, 29)
}
let parFrame = 0
function updateParallax() {
  parFrame = 0
  if (props.still) {
    par.x = 0
    par.y = 0
    return
  }
  // Pointer: up to ±14 px on the near layer; scroll: the near layer drifts up a little as the page moves.
  par.x = Math.round(pointer.x * -14)
  par.y = Math.round(pointer.y * -10 - Math.min(window.scrollY, 1200) * 0.08)
}
const schedule = () => { if (!parFrame) parFrame = requestAnimationFrame(updateParallax) }
function onPointer(event: PointerEvent) {
  pointer.x = event.clientX / window.innerWidth - 0.5
  pointer.y = event.clientY / window.innerHeight - 0.5
  schedule()
}

function resize() {
  const canvas = canvasEl.value
  if (!canvas) return
  width = canvas.clientWidth
  height = canvas.clientHeight
  canvas.width = width
  canvas.height = height
  paintStars()
  restart()
}

watch(() => [worldKey.value, props.still], () => { restart(); updateParallax() })
onMounted(() => {
  resizeObserver = new ResizeObserver(resize)
  if (canvasEl.value) resizeObserver.observe(canvasEl.value)
  resize()
  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('scroll', schedule, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  cancelAnimationFrame(parFrame)
  resizeObserver?.disconnect()
  window.removeEventListener('pointermove', onPointer)
  window.removeEventListener('scroll', schedule)
})
</script>

<style scoped>
.wbd { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
/* A margin of sky beyond the screen so the shifted layers never show an edge. */
.wbd-stars { position: absolute; inset: -40px; width: calc(100% + 80px); height: calc(100% + 80px); image-rendering: pixelated; transition: transform 600ms cubic-bezier(0.2, 0.7, 0.2, 1); will-change: transform; }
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
  .wbd-sky, .wbd-stars { transition: none; transform: none !important; }
}
</style>
