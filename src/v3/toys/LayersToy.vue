<template>
  <ToyShell
    kind="layers"
    :label="t.toyLabel"
    :what="what"
    :demo="t.demo"
    :feedback="feedback"
    :tone="tone"
    @keydown="onKey"
    @keyup="onKeyUp"
  >
    <div
      ref="stageEl"
      class="lt"
      tabindex="0"
      :aria-label="`${t.switchLayer}: ${t.keySwitch}. ${t.start}: Enter.`"
      @pointerdown="onTap"
    >
      <canvas ref="canvasEl" class="lt-canvas" :width="params.view.w" :height="params.view.h" aria-hidden="true"></canvas>
      <p class="lt-layer" :style="{ '--layer': params.colors[layer] }">
        <span>{{ t.layer }}</span> <span>{{ layer }}</span>
      </p>
    </div>

    <template #stats>
      <span><span>{{ t.switches }}</span> <span>{{ switches }}</span></span>
      <span><span>{{ t.falls }}</span> <span>{{ falls }}</span></span>
      <span v-if="phase === 'boss' || bossHp < params.boss.hits"><span>{{ t.bossHp }}</span> <span>{{ bossHp }}</span>/<span>{{ params.boss.hits }}</span></span>
    </template>

    <template #controls>
      <button type="button" class="toy-btn toy-btn--primary" v-bind="press(toggle)" :disabled="phase === 'won'">
        <span>{{ t.switchLayer }}</span> <kbd>{{ t.keySwitch }}</kbd>
      </button>
      <button type="button" class="toy-btn" v-bind="press(startRun)" :disabled="phase === 'walking' || phase === 'boss'">
        <span>{{ phase === 'won' ? t.again : t.start }}</span> <kbd>Enter</kbd>
      </button>
    </template>
  </ToyShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { LayersToyParams, LayerPlatform } from '@/data/v3/caseStudies'
import { toyUi } from '@/data/v3/copy'
import { useProgress } from '@/v3/progress'
import ToyShell from './ToyShell.vue'
import { isTyping, press, useFixedClock, useInView } from './loop'

const props = defineProps<{ params: LayersToyParams; what: string; locale: 'en' | 'zh' }>()
const emit = defineEmits<{ played: [] }>()
const t = computed(() => toyUi[props.locale])
const { fast } = useProgress()

const stageEl = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)
const inView = useInView(stageEl)

const phase = ref<'ready' | 'walking' | 'boss' | 'won'>('ready')
const layer = ref<'A' | 'B'>('A')
const switches = ref(0)
const falls = ref(0)
const msg = ref<{ key: keyof typeof toyUi.en; tone: 'ok' | 'bad' | '' }>({ key: 'layersStart', tone: '' })
const feedback = computed(() => t.value[msg.value.key])
const tone = computed(() => msg.value.tone)

const hero = { x: 0, y: 0, vy: 0, grounded: true }
/**
 * Boss stage. One charge at a time: `wait` (pause, then a new charge from the right), `charge`, `brake` (switched too
 * early: it sees the wall and stops), `recoil` (crashed into the wall). `call` is the verdict of the first switch
 * made during this charge.
 */
const bossHp = ref(props.params.boss.hits)
const boss = { x: 0, v: 0, mode: 'wait' as 'wait' | 'charge' | 'brake' | 'recoil', t: 0, call: '' as '' | 'early' | 'good' | 'late' }
const WALL_W = 6
const wallRight = () => props.params.boss.obstacleX + WALL_W
let tick = 0
let glitch = 0
let playedOnce = false
const FPS = 60

function placeHero() {
  hero.x = props.params.start.x
  hero.y = props.params.start.y
  hero.vy = 0
  hero.grounded = true
  layer.value = 'A'
}

const under = (p: LayerPlatform) => p.layer === layer.value && hero.x >= p.x && hero.x <= p.x + p.w

function step() {
  const p = props.params
  const dt = 1 / FPS
  tick++
  if (phase.value === 'boss') {
    bossStep(dt)
    return
  }
  hero.x += p.speed * dt
  if (hero.grounded && !p.platforms.some((pl) => under(pl) && pl.y === hero.y)) hero.grounded = false
  if (!hero.grounded) {
    hero.vy += p.gravity * dt
    const ny = hero.y + hero.vy * dt
    const land = p.platforms.find((pl) => under(pl) && hero.y <= pl.y && pl.y <= ny)
    if (land) {
      hero.y = land.y
      hero.vy = 0
      hero.grounded = true
    } else {
      hero.y = ny
    }
  }
  if (hero.y > p.view.h + 16) {
    falls.value++
    msg.value = { key: 'fell', tone: 'bad' }
    placeHero()
  } else if (hero.x >= p.goalX && hero.grounded) {
    // Clearing the platforms counts as having played; the boss stage follows.
    if (!playedOnce) {
      playedOnce = true
      emit('played')
    }
    enterBoss()
  }
}

function enterBoss() {
  const b = props.params.boss
  phase.value = 'boss'
  bossHp.value = b.hits
  hero.x = b.heroX
  hero.y = b.floorY
  hero.vy = 0
  hero.grounded = true
  layer.value = 'A'
  boss.x = b.startX
  boss.mode = 'wait'
  boss.t = b.pauseMs / 1000
  msg.value = { key: 'bossIntro', tone: '' }
}

function bossStep(dt: number) {
  const b = props.params.boss
  if (boss.mode === 'wait') {
    boss.t -= dt
    if (boss.t <= 0) {
      boss.mode = 'charge'
      boss.x = b.startX
      boss.v = b.speed
      boss.call = ''
      // Every charge starts in layer A, with the wall only a ghost.
      if (layer.value !== 'A') layer.value = 'A'
    }
    return
  }
  if (boss.mode === 'brake') {
    boss.v = Math.max(0, boss.v - b.speed * 4 * dt)
    boss.x -= boss.v * dt
    if (boss.v === 0) rest()
    return
  }
  if (boss.mode === 'recoil') {
    boss.x += b.speed * 0.5 * dt
    boss.t -= dt
    if (boss.t <= 0) {
      if (bossHp.value <= 0) {
        phase.value = 'won'
        msg.value = { key: 'bossDown', tone: 'ok' }
      } else rest()
    }
    return
  }
  boss.x -= boss.v * dt
  if (boss.call === 'good' && boss.x <= wallRight()) {
    boss.x = wallRight()
    bossHp.value--
    boss.mode = 'recoil'
    boss.t = 0.35
    msg.value = { key: 'bossHit', tone: 'ok' }
    if (!fast.value) glitch = 2
  } else if (boss.x <= hero.x + 4) {
    msg.value = { key: boss.call === 'late' ? 'bossLate' : 'bossNoSwitch', tone: 'bad' }
    if (!fast.value) glitch = 1
    rest()
  }
}

function rest() {
  boss.mode = 'wait'
  boss.t = props.params.boss.pauseMs / 1000
}

/** The first switch during a charge decides it: how far the boss still is from the wall that just appeared. */
function judgeSwitch() {
  const b = props.params.boss
  if (boss.mode !== 'charge' || boss.call || layer.value !== b.obstacleLayer) return
  const dist = boss.x - wallRight()
  if (dist > b.windowTo) {
    boss.call = 'early'
    boss.mode = 'brake'
    msg.value = { key: 'bossEarly', tone: 'bad' }
  } else if (dist >= b.windowFrom) {
    boss.call = 'good'
  } else {
    boss.call = 'late'
  }
}

const clock = useFixedClock(() => FPS, step, draw)
watch([phase, inView], ([ph, visible]) => ((ph === 'walking' || ph === 'boss') && visible ? clock.start() : clock.stop()))

function startRun() {
  if (phase.value === 'walking' || phase.value === 'boss') return
  placeHero()
  switches.value = 0
  falls.value = 0
  bossHp.value = props.params.boss.hits
  phase.value = 'walking'
  msg.value = { key: 'walking', tone: '' }
  stageEl.value?.focus({ preventScroll: true })
}

function toggle() {
  if (phase.value === 'won') return
  layer.value = layer.value === 'A' ? 'B' : 'A'
  switches.value++
  if (!fast.value) glitch = 1
  if (phase.value === 'boss') judgeSwitch()
  if (!clock.running.value) draw()
}

function onTap(event: PointerEvent) {
  stageEl.value?.focus({ preventScroll: true })
  if (event.button !== 0) return
  if (phase.value === 'walking' || phase.value === 'boss') toggle()
  else startRun()
}

const claimed = (event: KeyboardEvent) => event.key === 'Shift' || event.key === 'Enter' || event.code === 'Space'
function onKey(event: KeyboardEvent) {
  if (isTyping(event) || !claimed(event)) return
  // Enter on a focused button is that button's job (its click handler).
  if (event.key === 'Enter' && (event.target as HTMLElement).tagName === 'BUTTON') return
  event.preventDefault()
  if (event.repeat) return
  if (event.key === 'Shift') toggle()
  else startRun()
}
function onKeyUp(event: KeyboardEvent) {
  if (event.code === 'Space') event.preventDefault()
}

/* ---------- Drawing (game pixels, scaled up with crisp edges) ---------- */
let city: { x: number; w: number; h: number; lit: number[] }[] = []
function buildCity() {
  const { w, h } = props.params.view
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  city = []
  for (let x = 0; x < w; ) {
    const bw = 14 + Math.floor(rand() * 22)
    const bh = 30 + Math.floor(rand() * (h * 0.5))
    const lit = Array.from({ length: 4 }, () => Math.floor(rand() * 1000))
    city.push({ x, w: bw, h: bh, lit })
    x += bw + 2
  }
}

function draw() {
  const canvas = canvasEl.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return
  const p = props.params
  const { w, h } = p.view
  ctx.imageSmoothingEnabled = false
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, p.colors.sky)
  sky.addColorStop(1, p.colors.skyLow)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  for (const b of city) {
    ctx.fillStyle = p.colors.city
    ctx.fillRect(b.x, h - b.h, b.w, b.h)
    b.lit.forEach((n, i) => {
      ctx.fillStyle = i % 2 ? p.colors.A : p.colors.B
      ctx.globalAlpha = 0.35
      ctx.fillRect(b.x + 3 + (n % Math.max(1, b.w - 6)), h - b.h + 4 + ((n >> 3) % Math.max(1, b.h - 10)), 2, 1)
      ctx.globalAlpha = 1
    })
  }

  if (phase.value === 'boss' || (phase.value === 'won' && bossHp.value <= 0)) drawArena(ctx)
  else drawPlatforms(ctx)
  drawHero(ctx)

  // One frame of glitch offset on a switch.
  if (glitch > 0) {
    glitch--
    for (let i = 0; i < 6; i++) {
      const y = Math.floor(Math.random() * h)
      const bh = 2 + Math.floor(Math.random() * 10)
      const dx = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.floor(Math.random() * 5))
      ctx.drawImage(canvas, 0, y, w, bh, dx, y, w, bh)
    }
    ctx.fillStyle = p.colors[layer.value]
    ctx.globalAlpha = 0.12
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1
  }
}

function drawPlatforms(ctx: CanvasRenderingContext2D) {
  const p = props.params
  const { h } = p.view
  for (const pl of p.platforms) {
    const color = p.colors[pl.layer]
    if (pl.layer === layer.value) {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.22
      ctx.fillRect(pl.x + 4, pl.y + 6, pl.w - 8, h - pl.y)
      ctx.globalAlpha = 1
      ctx.fillRect(pl.x, pl.y, pl.w, 6)
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.fillRect(pl.x, pl.y, pl.w, 1)
    } else {
      // The other reality: a wireframe ghost.
      ctx.strokeStyle = color
      ctx.globalAlpha = 0.55
      ctx.setLineDash([2, 2])
      ctx.strokeRect(pl.x + 0.5, pl.y + 0.5, pl.w - 1, 5)
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    }
  }

  // Goal flag.
  const goalY = p.platforms[p.platforms.length - 1].y
  ctx.fillStyle = p.colors.goal
  ctx.fillRect(p.goalX, goalY - 14, 1, 14)
  ctx.fillRect(p.goalX + 1, goalY - 14, 6, 4)
}

/** Boss arena: a floor in both layers, one wall that only exists in `obstacleLayer`, and the charging boss. */
function drawArena(ctx: CanvasRenderingContext2D) {
  const p = props.params
  const b = p.boss
  const { w, h } = p.view
  ctx.fillStyle = p.colors.city
  ctx.fillRect(0, b.floorY, w, h - b.floorY)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(0, b.floorY, w, 1)

  const wallH = 30
  const wallColor = p.colors[b.obstacleLayer]
  if (layer.value === b.obstacleLayer) {
    ctx.fillStyle = wallColor
    ctx.fillRect(b.obstacleX, b.floorY - wallH, WALL_W, wallH)
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fillRect(b.obstacleX, b.floorY - wallH, 1, wallH)
  } else {
    ctx.strokeStyle = wallColor
    ctx.globalAlpha = 0.55
    ctx.setLineDash([2, 2])
    ctx.strokeRect(b.obstacleX + 0.5, b.floorY - wallH + 0.5, WALL_W - 1, wallH - 1)
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }

  // The boss: an 18×14 horned brute facing left, with skid marks while braking.
  const bx = Math.round(boss.x)
  const by = b.floorY - 14
  const down = bossHp.value <= 0
  if (down) ctx.globalAlpha = 0.4
  ctx.fillStyle = p.colors.boss
  ctx.fillRect(bx + 2, by + 2, 16, 12)
  ctx.fillRect(bx, by + 6, 2, 6)
  ctx.fillRect(bx + 4, by, 2, 2)
  ctx.fillRect(bx + 12, by, 2, 2)
  ctx.fillStyle = p.colors.hero
  ctx.fillRect(bx + 4, by + 5, 2, 2)
  ctx.fillStyle = p.colors.sky
  ctx.fillRect(bx + 4, by + 6, 1, 1)
  ctx.globalAlpha = 1
  if (!down && (boss.mode === 'brake' || boss.mode === 'charge')) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    const n = boss.mode === 'brake' ? 3 : 2
    for (let i = 0; i < n; i++) ctx.fillRect(bx + 20 + i * 5, by + 4 + i * 4, boss.mode === 'brake' ? 2 : 4, 1)
  }

  // Boss HP pips, top right.
  for (let i = 0; i < b.hits; i++) {
    ctx.fillStyle = i < bossHp.value ? p.colors.boss : 'rgba(255,255,255,0.2)'
    ctx.fillRect(w - 10 - i * 8, 8, 6, 4)
  }
}

function drawHero(ctx: CanvasRenderingContext2D) {
  const p = props.params
  // Hero: 6×10 pixels, scarf in the current layer's colour.
  const hx = Math.round(hero.x) - 3
  const hy = Math.round(hero.y) - 10
  ctx.fillStyle = p.colors.hero
  ctx.fillRect(hx + 1, hy, 4, 4)
  ctx.fillRect(hx, hy + 4, 6, 4)
  ctx.fillStyle = p.colors[layer.value]
  ctx.fillRect(hx - 1, hy + 4, 3, 1)
  ctx.fillStyle = p.colors.hero
  const stride = phase.value === 'walking' && hero.grounded && !fast.value ? Math.floor(tick / 8) % 2 : 0
  ctx.fillRect(hx + (stride ? 0 : 1), hy + 8, 2, 2)
  ctx.fillRect(hx + (stride ? 4 : 3), hy + 8, 2, 2)
  ctx.fillStyle = p.colors.sky
  ctx.fillRect(hx + 3, hy + 1, 1, 1)
}

watch(() => props.params, () => { buildCity(); placeHero(); draw() })
onMounted(() => {
  buildCity()
  placeHero()
  draw()
})
</script>

<style scoped>
.lt { position: relative; outline-offset: 4px; cursor: pointer; touch-action: manipulation; }
.lt-canvas { display: block; width: 100%; height: auto; image-rendering: pixelated; border: 1px solid var(--line); }
.lt-layer {
  position: absolute;
  left: 10px;
  top: 8px;
  padding: 0 8px;
  color: #140b2e;
  background: var(--layer);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-size: 0.9rem !important;
  font-weight: 700;
  line-height: 1.6 !important;
  pointer-events: none;
}
</style>
