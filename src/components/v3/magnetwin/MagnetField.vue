<template>
  <canvas ref="canvasEl" class="mf" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Background field lines of a two-pole magnet. The positive (red) pole always sits in the left half and the negative
 * (blue) in the right half: the cursor holds whichever pole owns its half, the other pole mirrors it across the
 * centre, and the lines bend between them. Redraws only while the poles are moving. Reduced motion or no hover
 * (touch): one static drawing.
 */
const props = withDefaults(defineProps<{ still?: boolean }>(), { still: false })
const canvasEl = ref<HTMLCanvasElement | null>(null)

const RED = '216, 68, 58'
const BLUE = '58, 111, 216'
let w = 0
let h = 0
let dpr = 1
let raf = 0
// Current and target position of the positive pole, as fractions of the viewport.
const pos = { x: 0.22, y: 0.32 }
const target = { x: 0.22, y: 0.32 }

function size() {
  const canvas = canvasEl.value!
  dpr = Math.min(2, window.devicePixelRatio || 1)
  w = window.innerWidth
  h = window.innerHeight
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
}

function draw() {
  const ctx = canvasEl.value?.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const p = { x: pos.x * w, y: pos.y * h }
  const n = { x: w - p.x, y: p.y }
  const field = (x: number, y: number) => {
    let ex = 0
    let ey = 0
    for (const [cx, cy, q] of [[p.x, p.y, 1], [n.x, n.y, -1]] as const) {
      const dx = x - cx
      const dy = y - cy
      const r2 = dx * dx + dy * dy + 40
      const r = Math.sqrt(r2)
      ex += (q * dx) / (r2 * r)
      ey += (q * dy) / (r2 * r)
    }
    const m = Math.hypot(ex, ey) || 1
    return [ex / m, ey / m]
  }
  const grad = ctx.createLinearGradient(0, 0, w, 0)
  grad.addColorStop(0, `rgba(${RED}, 0.34)`)
  grad.addColorStop(0.46, 'rgba(242, 242, 242, 0.07)')
  grad.addColorStop(0.54, 'rgba(242, 242, 242, 0.07)')
  grad.addColorStop(1, `rgba(${BLUE}, 0.34)`)
  ctx.strokeStyle = grad
  ctx.lineWidth = 1
  const lines = 26
  const stepLen = 7
  const margin = 260
  // Seed around each pole: forward from +, backward from −, so lines leaving the screen are covered from both ends.
  for (const [sx, sy, dir] of [[p.x, p.y, 1], [n.x, n.y, -1]] as const) {
    for (let i = 0; i < lines; i++) {
      const a = (i / lines) * Math.PI * 2 + 0.06
      let x = sx + Math.cos(a) * 8
      let y = sy + Math.sin(a) * 8
      ctx.beginPath()
      ctx.moveTo(x, y)
      for (let s = 0; s < 420; s++) {
        const [fx, fy] = field(x, y)
        x += fx * stepLen * dir
        y += fy * stepLen * dir
        ctx.lineTo(x, y)
        const end = dir > 0 ? n : p
        if (Math.hypot(x - end.x, y - end.y) < 10 || x < -margin || x > w + margin || y < -margin || y > h + margin) break
      }
      ctx.stroke()
    }
  }
  for (const [c, col] of [[p, RED], [n, BLUE]] as const) {
    const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 60)
    g.addColorStop(0, `rgba(${col}, 0.55)`)
    g.addColorStop(1, `rgba(${col}, 0)`)
    ctx.fillStyle = g
    ctx.fillRect(c.x - 60, c.y - 60, 120, 120)
  }
}

function frame() {
  pos.x += (target.x - pos.x) * 0.18
  pos.y += (target.y - pos.y) * 0.18
  draw()
  raf = Math.hypot(target.x - pos.x, target.y - pos.y) > 0.002 ? requestAnimationFrame(frame) : 0
}

function onMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || props.still) return
  const fx = event.clientX / w
  // The cursor's half decides which pole it holds; store the positive pole's position.
  target.x = fx < 0.5 ? fx : 1 - fx
  target.y = event.clientY / h
  if (!raf) raf = requestAnimationFrame(frame)
}
function onResize() {
  size()
  draw()
}

const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
onMounted(() => {
  size()
  draw()
  window.addEventListener('resize', onResize)
  if (!reduced) window.addEventListener('pointermove', onMove, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pointermove', onMove)
})
</script>

<style scoped>
.mf { position: fixed; inset: 0; z-index: 0; width: 100vw; height: 100vh; pointer-events: none; }
</style>
