<template>
  <ToyShell
    kind="magnet"
    :label="t.toyLabel"
    :what="what"
    :demo="t.demoRule"
    :feedback="feedback"
    :tone="tone"
    @keydown="onKey"
  >
    <div
      ref="stageEl"
      class="mg"
      tabindex="0"
      :aria-label="`${t.pos}: ${t.keyPos}. ${t.neg}: ${t.keyNeg}.`"
      @pointerdown="onPointer"
      @contextmenu.prevent
    >
      <canvas ref="canvasEl" class="mg-canvas" :width="params.view.w" :height="params.view.h" aria-hidden="true"></canvas>
    </div>

    <template #stats>
      <span><span>{{ t.knocked }}</span> <span>{{ knocked }}</span>/<span>{{ params.enemies.length }}</span></span>
    </template>

    <template #controls>
      <button type="button" class="toy-btn mg-btn mg-btn--pos" v-bind="press(() => pulse('+'))" :disabled="done">
        <span>{{ t.pos }}</span> <kbd>{{ t.keyPos }}</kbd>
      </button>
      <button type="button" class="toy-btn mg-btn mg-btn--neg" v-bind="press(() => pulse('-'))" :disabled="done">
        <span>{{ t.neg }}</span> <kbd>{{ t.keyNeg }}</kbd>
      </button>
      <button type="button" class="toy-btn" @click="reset">
        <span>{{ t.restart }}</span>
      </button>
    </template>
  </ToyShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { MagnetToyParams } from '@/data/v3/caseStudies'
import { toyUi } from '@/data/v3/copy'
import { useProgress } from '@/v3/progress'
import ToyShell from './ToyShell.vue'
import { isTyping, press, useFixedClock, useInView } from './loop'

type Pol = '+' | '-'
const props = defineProps<{ params: MagnetToyParams; what: string; locale: 'en' | 'zh' }>()
const emit = defineEmits<{ played: [] }>()
const t = computed(() => toyUi[props.locale])
const { fast } = useProgress()

const stageEl = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)
const inView = useInView(stageEl)

const FPS = 60
const BLOCK = 12
const ENEMY_W = 10
const knocked = ref(0)
const done = computed(() => knocked.value >= props.params.enemies.length)
const msg = ref<{ key: keyof typeof toyUi.en; tone: 'ok' | 'bad' | '' }>({ key: 'magnetStart', tone: '' })
const feedback = computed(() => t.value[msg.value.key])
const tone = computed(() => msg.value.tone)

interface Block { pol: Pol; x: number; v: number; held: boolean }
interface Enemy { x: number; v: number; state: 'idle' | 'flying' | 'gone' }
interface Grain { x: number; y: number; vx: number; vy: number }
let blocks: Block[] = []
let enemies: Enemy[] = []
let grains: Grain[] = []
/** Pulse beam drawn for a few frames from the player to its target. */
let beam: { pol: Pol; to: number; life: number } | null = null
let hitstop = 0
let shake = 0
let tick = 0
let playedOnce = false

function reset() {
  const p = props.params
  blocks = p.blocks.map((b) => ({ pol: b.pol, x: b.x, v: 0, held: false }))
  enemies = p.enemies.map((e) => ({ x: e.x, v: 0, state: 'idle' }))
  grains = []
  beam = null
  hitstop = 0
  shake = 0
  knocked.value = 0
  msg.value = { key: 'magnetStart', tone: '' }
  draw()
}

const holdX = () => props.params.playerX + 10

/** One pulse of a pole: it acts on the held block if there is one, otherwise on the nearest block in reach. */
function pulse(pol: Pol) {
  if (done.value) return
  stageEl.value?.focus({ preventScroll: true })
  const p = props.params
  const held = blocks.find((b) => b.held)
  if (held) {
    beam = { pol, to: held.x, life: 8 }
    if (held.pol === pol) {
      held.held = false
      held.v = p.launchSpeed
      msg.value = { key: 'launched', tone: 'ok' }
    } else {
      msg.value = { key: 'holding', tone: '' }
    }
    return
  }
  const target = blocks
    .filter((b) => Math.abs(b.x - p.playerX) <= p.range)
    .sort((a, b) => Math.abs(a.x - p.playerX) - Math.abs(b.x - p.playerX))[0]
  if (!target) {
    msg.value = { key: 'outOfRange', tone: 'bad' }
    return
  }
  beam = { pol, to: target.x, life: 8 }
  if (target.pol === pol) {
    target.v = p.pushSpeed
    msg.value = { key: 'pushed', tone: '' }
  } else {
    target.v = -p.pullSpeed
    msg.value = { key: 'pulled', tone: '' }
  }
}

function knock(enemy: Enemy, wall: boolean) {
  const p = props.params
  enemy.state = 'gone'
  enemy.v = 0
  knocked.value++
  const n = wall ? p.grains.wall : p.grains.normal
  for (let i = 0; i < n; i++) {
    const g = { x: enemy.x + Math.random() * ENEMY_W, y: p.floorY - 2 - Math.random() * 14, vx: (Math.random() - 0.5) * (wall ? 120 : 60), vy: -Math.random() * (wall ? 120 : 60) }
    // Without motion the sand simply lies where the enemy stood.
    if (fast.value) { g.y = p.floorY - 2; g.vx = 0; g.vy = 0 }
    grains.push(g)
  }
  msg.value = { key: done.value ? 'magnetDone' : wall ? 'koWall' : 'koSand', tone: 'ok' }
  if (!fast.value) {
    hitstop = p.hitstop
    shake = wall ? 10 : 6
  }
  if (!playedOnce) {
    playedOnce = true
    emit('played')
  }
}

function slow(v: number, dt: number) {
  const f = props.params.friction * dt
  return Math.abs(v) <= f ? 0 : v - Math.sign(v) * f
}

function step() {
  tick++
  if (hitstop > 0) {
    hitstop--
    return
  }
  const p = props.params
  const dt = 1 / FPS
  if (beam && --beam.life <= 0) beam = null
  if (shake > 0) shake--

  for (const b of blocks) {
    if (b.held) {
      b.x = holdX()
      continue
    }
    if (b.v === 0) continue
    b.x += b.v * dt
    // Pulled in: it docks at your side.
    if (b.v < 0 && b.x <= holdX()) {
      b.x = holdX()
      b.v = 0
      b.held = true
      continue
    }
    if (b.x + BLOCK >= p.wallX) {
      b.x = p.wallX - BLOCK
      b.v = -b.v * 0.25
    }
    b.v = slow(b.v, dt)
  }
  // Blocks hand their speed on when they meet (equal mass).
  const order = [...blocks].sort((a, b) => a.x - b.x)
  for (let i = 0; i < order.length - 1; i++) {
    const a = order[i]
    const c = order[i + 1]
    if (!a.held && !c.held && c.x - a.x < BLOCK) {
      ;[a.v, c.v] = [c.v, a.v]
      c.x = a.x + BLOCK
    }
  }
  // A fast block knocks an enemy flying; a slow one bounces off.
  for (const b of blocks) {
    if (b.held) continue
    for (const e of enemies) {
      if (e.state !== 'idle') continue
      if (b.x + BLOCK >= e.x && b.x <= e.x + ENEMY_W) {
        if (b.v >= p.killSpeed) {
          e.state = 'flying'
          e.v = b.v * 0.9
          b.v *= 0.3
        } else if (b.v > 0) {
          b.v = -b.v * 0.3
          b.x = e.x - BLOCK
        }
      }
    }
  }
  // Flying enemies: into the wall = shattered completely; run out of speed = sand. They can take the next one along.
  for (const e of enemies) {
    if (e.state !== 'flying') continue
    e.x += e.v * dt
    for (const other of enemies) {
      if (other !== e && other.state === 'idle' && e.x + ENEMY_W >= other.x && e.x <= other.x + ENEMY_W) {
        other.state = 'flying'
        other.v = e.v * 0.8
      }
    }
    if (e.x + ENEMY_W >= p.wallX) {
      e.x = p.wallX - ENEMY_W
      knock(e, true)
      continue
    }
    e.v = slow(e.v, dt)
    if (e.v === 0) knock(e, false)
  }
  for (const g of grains) {
    if (g.vx === 0 && g.vy === 0) continue
    g.vy += 400 * dt
    g.x += g.vx * dt
    g.y += g.vy * dt
    if (g.y >= p.floorY - 2) {
      g.y = p.floorY - 2
      g.vy = 0
      g.vx = 0
    }
    if (g.x > p.wallX - 2) g.x = p.wallX - 2
  }
}

const clock = useFixedClock(() => FPS, step, draw)
watch(inView, (visible) => (visible ? clock.start() : clock.stop()))

function onPointer(event: PointerEvent) {
  stageEl.value?.focus({ preventScroll: true })
  if (event.pointerType === 'mouse') {
    if (event.button === 0) pulse('+')
    else if (event.button === 2) pulse('-')
    return
  }
  // Touch and pen: left half = positive, right half = negative.
  const rect = stageEl.value!.getBoundingClientRect()
  pulse(event.clientX - rect.left < rect.width / 2 ? '+' : '-')
}

function onKey(event: KeyboardEvent) {
  if (isTyping(event)) return
  const k = event.key.toLowerCase()
  if (k !== 'a' && k !== 'd') return
  event.preventDefault()
  if (event.repeat) return
  pulse(k === 'a' ? '+' : '-')
}

/* ---------- Drawing ---------- */
function draw() {
  const canvas = canvasEl.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return
  const p = props.params
  const { w, h } = p.view
  const c = p.colors
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.fillStyle = '#0e0e0f'
  ctx.fillRect(0, 0, w, h)
  if (shake > 0) ctx.translate((tick % 2 ? 1 : -1) * Math.ceil(shake / 4), 0)

  // Floor, with the red-left / blue-right seam of light along its edge.
  ctx.fillStyle = c.floor
  ctx.fillRect(0, p.floorY, w, h - p.floorY)
  ctx.fillStyle = c.pos
  ctx.fillRect(0, p.floorY, w / 2, 1)
  ctx.fillStyle = c.neg
  ctx.fillRect(w / 2, p.floorY, w / 2, 1)
  // Wall.
  ctx.fillStyle = c.wall
  ctx.fillRect(p.wallX, p.floorY - 64, w - p.wallX, 64)

  // Player: porcelain figure with a red/blue seam down the middle.
  const px = p.playerX - 4
  const py = p.floorY - 18
  ctx.fillStyle = c.player
  ctx.fillRect(px + 1, py, 6, 6)
  ctx.fillRect(px, py + 7, 8, 7)
  ctx.fillRect(px + 1, py + 14, 2, 4)
  ctx.fillRect(px + 5, py + 14, 2, 4)
  ctx.fillStyle = c.pos
  ctx.fillRect(px + 3, py + 7, 1, 7)
  ctx.fillStyle = c.neg
  ctx.fillRect(px + 4, py + 7, 1, 7)

  // Pulse beam.
  if (beam) {
    ctx.strokeStyle = beam.pol === '+' ? c.pos : c.neg
    ctx.globalAlpha = beam.life / 8
    ctx.setLineDash([3, 2])
    ctx.beginPath()
    ctx.moveTo(p.playerX + 5, p.floorY - 10)
    ctx.lineTo(beam.to + BLOCK / 2, p.floorY - 6)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }

  for (const b of blocks) {
    const bx = Math.round(b.x)
    const by = p.floorY - BLOCK - (b.held ? 4 : 0)
    ctx.fillStyle = b.pol === '+' ? c.pos : c.neg
    ctx.fillRect(bx, by, BLOCK, BLOCK)
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    // + or − glyph.
    ctx.fillRect(bx + 3, by + 5, 6, 2)
    if (b.pol === '+') ctx.fillRect(bx + 5, by + 3, 2, 6)
  }

  for (const e of enemies) {
    if (e.state === 'gone') continue
    const ex = Math.round(e.x)
    const bob = e.state === 'idle' && !fast.value ? Math.floor(tick / 20) % 2 : 0
    const ey = p.floorY - 14 - bob
    ctx.fillStyle = c.enemy
    ctx.fillRect(ex + 1, ey, 8, 5)
    ctx.fillRect(ex, ey + 5, ENEMY_W, 9 + bob)
    ctx.fillStyle = '#0e0e0f'
    ctx.fillRect(ex + 2, ey + 2, 2, 1)
  }

  ctx.fillStyle = c.sand
  for (const g of grains) ctx.fillRect(Math.round(g.x), Math.round(g.y), 2, 2)
  ctx.restore()
}

watch(() => props.params, reset)
onMounted(reset)
</script>

<style scoped>
.mg { position: relative; outline-offset: 4px; cursor: crosshair; touch-action: manipulation; user-select: none; }
.mg-canvas { display: block; width: 100%; height: auto; image-rendering: pixelated; border: 1px solid var(--line); }
/* Red only on the left, blue only on the right. */
.toy .mg-btn--pos { color: #fff; border-color: #d8443a; background: #d8443a; }
.toy .mg-btn--neg { color: #fff; border-color: #3a6fd8; background: #3a6fd8; }
.toy .mg-btn--pos:hover:not(:disabled) { color: #fff; background: #e85a50; }
.toy .mg-btn--neg:hover:not(:disabled) { color: #fff; background: #5585ea; }
</style>
