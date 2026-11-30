<template>
  <section ref="rootEl" class="am" aria-labelledby="am-title" data-debug="rtaMap">
    <h2 id="am-title">{{ L(abbey.title, locale) }}</h2>
    <p class="am-lead">{{ L(abbey.lead, locale) }}</p>

    <div class="am-grid">
      <div class="am-board">
        <!-- Cross-section drawn after the walkthrough (Stormwind blue, white stone, gold): not a scale map. -->
        <div class="am-section" :style="{ aspectRatio: `${D.w} / ${D.h}` }">
          <svg class="am-overlay" :viewBox="`0 0 ${D.w} ${D.h}`" shape-rendering="crispEdges" role="img" :aria-label="L(abbey.diagram.alt, locale)">
            <!-- Sky and the surface (Northshire Valley, the end of the route). -->
            <rect width="400" height="44" fill="#1c2a52" />
            <g fill="#f1eee4" fill-opacity="0.7"><rect x="20" y="10" width="1" height="1" /><rect x="120" y="6" width="1" height="1" /><rect x="260" y="14" width="1" height="1" /><rect x="360" y="8" width="1" height="1" /><rect x="300" y="22" width="1" height="1" /></g>
            <rect y="44" width="400" height="216" fill="#232a40" />
            <g fill="#2b3350"><rect v-for="(r, i) in rock" :key="i" :x="r[0]" :y="r[1]" :width="r[2]" :height="r[3]" /></g>
            <rect y="42" width="400" height="4" fill="#3d6b3a" /><rect y="46" width="400" height="2" fill="#2a4a2a" />
            <!-- The abbey: white stone, blue roof, gold trim. -->
            <g>
              <rect x="150" y="20" width="40" height="22" fill="#c9ccd6" /><rect x="146" y="16" width="48" height="5" fill="#3a63d8" /><rect x="176" y="6" width="10" height="14" fill="#c9ccd6" /><rect x="175" y="3" width="12" height="4" fill="#3a63d8" />
              <rect x="166" y="30" width="8" height="12" fill="#5b4a3a" /><rect x="156" y="24" width="4" height="5" fill="#2b3350" /><rect x="180" y="24" width="4" height="5" fill="#2b3350" /><rect x="180" y="10" width="2" height="3" fill="#e2bd72" />
            </g>
            <g fill="#2f4a2a"><rect v-for="(t, i) in trees" :key="`t${i}`" :x="t" y="32" width="6" height="10" /><rect v-for="(t, i) in trees" :key="`u${i}`" :x="t + 1" y="28" width="4" height="4" /></g>
            <!-- The lift: a timber head-frame on the surface, its shaft down to Hogger's den. -->
            <rect x="244" y="44" width="16" height="56" fill="#121729" />
            <g fill="#e2bd72"><rect x="244" y="44" width="1" height="56" /><rect x="259" y="44" width="1" height="56" /></g>
            <g fill="#8a6a3a"><rect x="240" y="24" width="2" height="20" /><rect x="262" y="24" width="2" height="20" /><rect x="240" y="22" width="24" height="3" /><rect x="251" y="25" width="1" height="14" /></g>
            <rect x="244" y="40" width="16" height="3" fill="#8a6a3a" />
            <!-- Galleries: one per layer (the deep one, 5 · 2, the side path, Hogger's den). -->
            <rect v-for="(g, i) in galleries" :key="`g${i}`" :x="g.x" :y="g.y" :width="g.w" :height="g.h" :fill="g.den ? '#160f12' : '#121729'" />
            <g fill="#8a6a3a">
              <template v-for="(g, i) in galleries" :key="`b${i}`">
                <rect v-for="k in Math.floor(g.w / 34)" :key="k" :x="g.x + k * 34 - 6" :y="g.y" width="2" :height="g.h" />
                <rect :x="g.x" :y="g.y" :width="g.w" height="2" :fill="g.den ? '#5b2a20' : undefined" />
              </template>
            </g>
            <!-- Ladders and shafts between layers. -->
            <rect v-for="(st, i) in stairs" :key="`st${i}`" :x="st.x - 6" :y="st.top" width="12" :height="st.bottom - st.top" fill="#121729" />
            <g fill="#8a6a3a"><template v-for="(st, i) in stairs" :key="`sl${i}`"><rect v-for="k in Math.floor((st.bottom - st.top) / 6)" :key="k" :x="st.x - 6" :y="st.top + k * 6" width="12" height="1" /></template></g>
            <!-- The drop from the side path into the old shafts. -->
            <rect x="148" y="146" width="44" height="30" fill="#121729" />
            <g fill="#f4cb52"><rect v-for="(f, i) in torches" :key="`f${i}`" :x="f[0]" :y="f[1]" width="2" height="2" /></g>
            <!-- 1: the sealed gate at the end of the deepest gallery. -->
            <rect x="380" y="226" width="10" height="22" fill="#5b4a3a" /><g fill="#e2bd72"><rect x="381" y="226" width="1" height="22" /><rect x="384" y="226" width="1" height="22" /><rect x="387" y="226" width="1" height="22" /></g>
            <!-- 5: the old shafts dropping away under their gallery. -->
            <g fill="#0b0e19"><rect x="214" y="196" width="6" height="22" /><rect x="228" y="196" width="6" height="14" /></g>
            <!-- 6: Hogger's den, red banners. -->
            <g fill="#c8452f"><rect x="100" y="74" width="2" height="9" /><rect x="170" y="74" width="2" height="9" /></g>
            <!-- Labels. -->
            <g class="am-label">
              <text x="330" y="40">{{ L(abbey.valleyLabel, locale) }}</text>
              <text x="266" y="62">{{ L(abbey.liftLabel, locale) }}</text>
              <text x="276" y="96">{{ L(abbey.levelLabels[0], locale) }}</text>
              <text x="326" y="200">{{ L(abbey.levelLabels[1], locale) }}</text>
              <text x="200" y="244">{{ L(abbey.levelLabels[2], locale) }}</text>
              <text x="324" y="140">{{ L(abbey.levelLabels[3], locale) }}</text>
            </g>

            <defs>
              <marker id="am-jump-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0L6 3L0 6z" fill="#f4cb52" />
              </marker>
            </defs>
            <!-- Route. Main road: a solid gold line. Side path 2 → 3 → 4: dotted. 4 → 5: a jump arc with an arrow. -->
            <path v-for="e in drawn" :key="`s${e.key}`" :d="e.d" fill="none" stroke="#000" stroke-opacity="0.45" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" shape-rendering="auto" />
            <path
              v-for="e in drawn"
              :key="`l${e.key}`"
              :d="e.d"
              fill="none"
              :stroke="e.lit ? '#f4cb52' : '#e2bd72'"
              :stroke-opacity="e.lit ? 1 : 0.6"
              :stroke-width="e.kind === 'main' ? 2.4 : 2"
              :stroke-dasharray="e.kind === 'main' ? undefined : e.kind === 'jump' ? '3 3' : '1 4'"
              :marker-end="e.kind === 'jump' ? 'url(#am-jump-arrow)' : undefined"
              stroke-linecap="round"
              stroke-linejoin="round"
              shape-rendering="auto"
            />
            <!-- The soldier: sword and shield. -->
            <g class="am-soldier" :class="{ 'is-still': motionOff }" :style="{ transform: `translate(${pos.x - 8}px, ${pos.y - 19}px) scale(1.6)`, transitionDuration: `${stepMs}ms` }">
              <rect x="3" y="0" width="4" height="3" fill="#c9ccd6" />
              <rect x="2" y="3" width="6" height="5" fill="#3a63d8" />
              <rect x="0" y="3" width="3" height="6" fill="#e2bd72" />
              <rect x="8" y="1" width="1" height="6" fill="#efe8d8" />
              <rect x="3" y="8" width="2" height="4" fill="#5b4a3a" />
              <rect x="6" y="8" width="2" height="4" fill="#5b4a3a" />
            </g>
          </svg>
          <!-- Each stop: its chapter's frame from the walkthrough as a thumbnail, and a numbered pin. -->
          <button
            v-for="(node, i) in nodes"
            :key="node.id"
            type="button"
            class="am-pin"
            :class="{ 'is-here': i === at, 'is-claimed': claimed.has(node.id) }"
            :style="{ left: `${(node.x / D.w) * 100}%`, top: `${(node.y / D.h) * 100}%` }"
            :aria-label="`${i + 1} ${L(node.name, locale)}`"
            @click="go(i)"
            @mouseenter="peek = i"
            @mouseleave="peek = -1"
            @focus="peek = i"
            @blur="peek = -1"
          >
            <span>{{ i + 1 }}</span>
          </button>
          <img
            v-for="(node, i) in nodes"
            :key="`th${node.id}`"
            class="am-thumb"
            :class="{ 'is-here': i === at }"
            :src="node.preview"
            alt=""
            :style="{ left: `${(node.x / D.w) * 100}%`, top: `${(node.y / D.h) * 100}%` }"
          />
          <!-- The side path's sign. -->
          <p class="am-sign" :style="{ left: `${(252 / D.w) * 100}%`, top: `${(123 / D.h) * 100}%` }">{{ L(abbey.branchSign, locale) }}</p>
          <figure
            v-if="peek >= 0"
            class="am-peek"
            :class="{ 'is-left': nodes[peek].x > D.w * 0.6 }"
            :style="{ left: `${(nodes[peek].x / D.w) * 100}%`, top: `${(nodes[peek].y / D.h) * 100}%` }"
          >
            <img :src="nodes[peek].preview" alt="" />
            <figcaption><span>{{ peek + 1 }} · {{ L(nodes[peek].name, locale) }}</span></figcaption>
          </figure>
        </div>
        <div class="am-steps" role="group" :aria-label="L(abbey.title, locale)">
          <button v-for="(node, i) in nodes" :key="node.id" type="button" class="am-step" :class="{ 'is-here': i === at, 'is-claimed': claimed.has(node.id) }" :aria-current="i === at ? 'step' : undefined" @click="go(i)">
            {{ i + 1 }}
          </button>
          <button type="button" class="am-next" @click="at < nodes.length - 1 ? go(at + 1, true) : go(0)">
            {{ at < nodes.length - 1 ? L(abbey.next, locale) : L(abbey.restart, locale) }}
          </button>
        </div>
        <p class="am-basenote">{{ L(abbey.baseNote, locale) }}</p>
      </div>

      <article class="am-panel">
        <!-- Reading. -->
        <p class="am-panel-num">
          <span>{{ at + 1 }}/{{ nodes.length }}</span>
          <span v-if="here.chapter">{{ L(abbey.chapterLabel, locale) }} {{ L(here.chapter, locale) }}</span>
        </p>
        <h3>{{ L(here.name, locale) }}</h3>
        <p v-if="here.areas" class="am-areas">{{ L(abbey.areasLabel, locale) }} {{ here.areas }}</p>
        <h4>{{ L(abbey.teachLabel, locale) }}</h4>
        <p>
          <span>{{ L(here.teach, locale) }}</span>
          <span v-if="DEV && here.check" class="am-check">{{ checkLabel }}</span>
        </p>
        <template v-if="here.branch">
          <h4>{{ L(abbey.branchLabel, locale) }}</h4>
          <p class="am-branch">{{ L(here.branch, locale) }}</p>
        </template>
        <template v-if="here.systems.length">
          <h4>{{ L(abbey.systemsLabel, locale) }}</h4>
          <ul class="am-tags">
            <li v-for="tag in here.systems" :key="tag" :class="{ 'is-code': tag === 'phaseInfo' || tag === 'stateTree' || tag === 'behaviorTree' }">{{ L(systemTagLabel[tag], locale) }}</li>
          </ul>
        </template>

        <!-- Reward: a locked clip; read the stop to claim it. -->
        <h4>{{ L(abbey.reward, locale) }} <span class="am-reward-coins">+{{ here.coins }} {{ L(abbey.coins, locale) }}</span></h4>
        <div class="am-reward" :class="{ 'is-locked': !isClaimed, 'is-breaking': breaking === here.id }">
          <template v-if="here.clip">
            <img v-if="!isClaimed" class="am-reward-cover" :src="here.clip.poster" alt="" />
            <div v-else class="am-reward-video">
              <LoopVideo :key="here.id" :src="here.clip.src" :poster="here.clip.poster" :title="L(here.clip.title, locale)" :caption="L(here.clip.title, locale)" sound :sound-label="L(abbey.sound, locale)" :mute-label="L(abbey.mute, locale)" />
            </div>
          </template>
          <p v-else class="am-noclip">{{ L(abbey.noClip, locale) }}</p>
          <span v-if="!isClaimed || breaking === here.id" class="am-lock" aria-hidden="true">
            <span v-for="k in 4" :key="k" class="am-lock-shard" :class="`s${k}`"></span>
          </span>
        </div>
        <button v-if="!isClaimed" ref="claimEl" type="button" class="am-claim" :disabled="!isRead" @click="claim">
          <span>{{ isRead ? L(abbey.claim, locale) : L(abbey.reading, locale) }}</span>
          <span v-if="!isRead" class="am-read-bar" :style="{ '--p': `${readP * 100}%` }" aria-hidden="true"></span>
        </button>
        <p v-else-if="!here.clip" class="am-claimed">{{ L(abbey.claimed, locale) }}</p>
      </article>
    </div>

    <!-- Gold counter in the page corner; the Roll appears once every stop is claimed. -->
    <div v-if="visible || coins > 0" class="am-purse" :class="{ 'is-bump': bump }" role="status">
      <span ref="purseEl" class="am-coin" aria-hidden="true"></span>
      <span>{{ L(abbey.coins, locale) }}</span>
      <b>{{ coins }}</b>
      <button v-if="allClaimed" type="button" class="am-roll" :disabled="rolling" @click="roll">{{ L(abbey.roll, locale) }}</button>
      <span v-if="rollText" class="am-roll-text">{{ rollText }}</span>
    </div>
    <p v-if="allClaimed && !rollText && L(abbey.rollHint, locale)" class="am-roll-hint">{{ L(abbey.rollHint, locale) }}</p>

    <span v-for="c in flying" :key="c.id" class="am-fly" :style="c.style" aria-hidden="true"></span>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { abbey, systemTagLabel } from '@/data/v3/rta'
import { playEvent } from '@/audio/sfx'
import LoopVideo from '@/components/v3/LoopVideo.vue'

const props = defineProps<{ locale: 'en' | 'zh'; still: boolean; checkLabel: string }>()
/** Review marks only while developing (P13b). */
const DEV = import.meta.env.DEV
const emit = defineEmits<{ completed: [] }>()

const nodes = abbey.nodes
const at = ref(0)
const here = computed(() => nodes[at.value])
const pos = ref({ x: nodes[0].x, y: nodes[0].y })
/** How long the current step of the walk takes (the soldier's CSS transition). */
const stepMs = ref(320)
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const motionOff = computed(() => reduced || props.still)

const peek = ref(-1)
const D = abbey.diagram
const idx = (id: string) => nodes.findIndex((n) => n.id === id)
type Pt = [number, number]

/** The jump 4 → 5: up a little, then down, landing on the left of 5 (behind its enemies). */
const jumpCtrl = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * 0.55, a[1] - 36]
function jumpPts(a: Pt, b: Pt): Pt[] {
  const c = jumpCtrl(a, b)
  return Array.from({ length: 9 }, (_, k) => {
    const t = k / 8
    const u = 1 - t
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as Pt
  })
}
/** Every edge as a point list (the jump sampled along its arc), an SVG path and a length. */
const edges = abbey.edges.map((e) => {
  const a = e.pts[0]
  const b = e.pts[e.pts.length - 1]
  const jump = e.kind === 'jump'
  const pts = jump ? jumpPts(a, b) : e.pts
  const c = jumpCtrl(a, b)
  // The arc stops a little short so its arrowhead sits on the pin's edge.
  const d = jump ? `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0] - 6} ${b[1] - 8}` : `M${pts.map((p) => p.join(' ')).join(' L')}`
  const len = pts.slice(1).reduce((sum, p, k) => sum + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0)
  return { ...e, key: `${e.a}-${e.b}`, pts, d, len }
})
/** A stretch lights up once both its ends have been reached in walkthrough order. */
const drawn = computed(() => edges.map((e) => ({ ...e, lit: at.value > 0 && idx(e.a) <= at.value && idx(e.b) <= at.value })))

/** Shortest connected route between two stops (Dijkstra on length). The jump only goes one way, 4 → 5. */
function route(from: number, to: number): Pt[] {
  const n = nodes.length
  const dist: number[] = Array(n).fill(Infinity)
  const prev: ({ node: number; pts: Pt[] } | undefined)[] = Array(n).fill(undefined)
  const done: boolean[] = Array(n).fill(false)
  dist[from] = 0
  for (;;) {
    let u = -1
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i
    if (u < 0 || u === to) break
    done[u] = true
    for (const e of edges) {
      const ai = idx(e.a)
      const bi = idx(e.b)
      let v = -1
      let pts: Pt[] = []
      if (ai === u) { v = bi; pts = e.pts }
      else if (bi === u && e.kind !== 'jump') { v = ai; pts = [...e.pts].reverse() }
      if (v < 0 || dist[u] + e.len >= dist[v]) continue
      dist[v] = dist[u] + e.len
      prev[v] = { node: u, pts }
    }
  }
  const out: Pt[] = []
  for (let v = to; v !== from; ) {
    const p = prev[v]
    if (!p) break
    out.unshift(...p.pts.slice(1))
    v = p.node
  }
  return out
}
/** The walkthrough's order, one stop at a time (it takes the side path: 1 → 2 → 3 → 4 → jump → 5 → 6 → 7). */
function walkOrder(from: number, to: number): Pt[] {
  const out: Pt[] = []
  for (let i = from; i < to; i++) out.push(...route(i, i + 1))
  return out
}

/** Galleries, bottom to top: the deep one, the shared layer (5 left, 2 right), the side path, Hogger's den. */
const galleries = [
  { x: 270, y: 224, w: 122, h: 22 },
  { x: 48, y: 174, w: 270, h: 22 },
  { x: 130, y: 124, w: 188, h: 22 },
  { x: 48, y: 70, w: 220, h: 30, den: true }
]
/** Ladders: 1 → 2 and 2 → 3 (one column at x 300), and the shaft from 5's layer up to the den. */
const stairs = [
  { x: 300, top: 186, bottom: 246 },
  { x: 300, top: 136, bottom: 186 },
  { x: 60, top: 80, bottom: 196 }
]
const torches = [[320, 230], [250, 180], [110, 180], [200, 130], [280, 130], [80, 76], [210, 76], [360, 230]]
const rock = [[20, 110, 60, 10], [10, 150, 30, 14], [20, 220, 60, 12], [340, 64, 40, 8], [350, 160, 30, 20], [110, 214, 60, 10], [330, 110, 40, 8], [290, 70, 20, 8]]
const trees = [96, 108, 124, 210, 222, 274, 300, 350, 368, 6, 22]

/* ---------- Saved progress (localStorage, never trusted to exist) ---------- */
const KEY = 'rta-northshire-rewards'
const claimed = reactive(new Set<string>())
const coins = ref(0)
try {
  const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { claimed?: string[]; coins?: number } | null
  // 'wake' was merged into 'gate' (P7): a claimed wake counts as a claimed gate.
  const legacy: Record<string, string> = { wake: 'gate' }
  saved?.claimed?.forEach((raw) => {
    const id = legacy[raw] ?? raw
    if (nodes.some((n) => n.id === id)) claimed.add(id)
  })
  if (typeof saved?.coins === 'number') coins.value = saved.coins
} catch {
  // Unreadable or blocked storage: start fresh.
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ claimed: [...claimed], coins: coins.value }))
  } catch {
    // Storage blocked: progress lasts for this visit only.
  }
}
const isClaimed = computed(() => claimed.has(here.value.id))
const allClaimed = computed(() => nodes.every((n) => claimed.has(n.id)))
onMounted(() => { if (allClaimed.value) emit('completed') })

/* ---------- Reading: a stop counts as read after it has been open for a moment ---------- */
const READ_MS = 1600
const readAt = reactive<Record<string, number>>({})
const readP = ref(0)
let readRaf = 0
function trackRead() {
  cancelAnimationFrame(readRaf)
  const id = here.value.id
  if (motionOff.value) { readAt[id] = READ_MS; readP.value = 1; return }
  const start = performance.now() - (readAt[id] ?? 0)
  const tick = () => {
    const ms = Math.min(READ_MS, performance.now() - start)
    readAt[id] = ms
    readP.value = ms / READ_MS
    if (ms < READ_MS && visible.value) readRaf = requestAnimationFrame(tick)
  }
  readRaf = requestAnimationFrame(tick)
}
const isRead = computed(() => (readAt[here.value.id] ?? 0) >= READ_MS || readP.value >= 1)

/* Only read while the section is on screen. */
const rootEl = ref<HTMLElement | null>(null)
const visible = ref(false)
let io: IntersectionObserver | null = null
onMounted(() => {
  io = new IntersectionObserver(([e]) => { visible.value = e.isIntersecting }, { threshold: 0.25 })
  if (rootEl.value) io.observe(rootEl.value)
})
watch([visible, at], ([v]) => { if (v) trackRead() })

/* ---------- Walking ---------- */
let timers: number[] = []
/** Walking speed in diagram units per ms; a corner never takes less than MIN_STEP. */
const SPEED = 0.36
const MIN_STEP = 60
/**
 * `next`: "Next stop" walks the walkthrough's order (side path included). Clicking a pin walks the shortest connected
 * route there instead.
 */
function go(target: number, next = false) {
  timers.forEach((t) => window.clearTimeout(t))
  timers = []
  if (target === at.value) return
  const path = next ? walkOrder(at.value, target) : route(at.value, target)
  readP.value = 0
  if (motionOff.value) {
    at.value = target
    pos.value = { x: nodes[target].x, y: nodes[target].y }
    return
  }
  let t = 0
  let from = { ...pos.value }
  path.forEach(([x, y]) => {
    const ms = Math.max(MIN_STEP, Math.hypot(x - from.x, y - from.y) / SPEED)
    timers.push(window.setTimeout(() => { stepMs.value = ms; pos.value = { x, y } }, t))
    t += ms
    from = { x, y }
  })
  timers.push(window.setTimeout(() => { at.value = target }, t))
}

/* ---------- Claiming: coins fly to the purse, the lock shatters, the clip plays ---------- */
const claimEl = ref<HTMLElement | null>(null)
const purseEl = ref<HTMLElement | null>(null)
const flying = ref<{ id: number; style: Record<string, string> }[]>([])
const breaking = ref('')
const bump = ref(false)
let flyId = 0

async function claim() {
  const node = here.value
  if (!isRead.value || claimed.has(node.id)) return
  playEvent('quest')
  if (!motionOff.value) {
    await nextTick()
    const from = claimEl.value?.getBoundingClientRect()
    const to = purseEl.value?.getBoundingClientRect()
    if (from && to) {
      const n = 8
      for (let k = 0; k < n; k++) {
        const id = ++flyId
        const sx = from.left + from.width / 2 + (Math.random() - 0.5) * 60
        const sy = from.top + from.height / 2
        const dx = to.left + to.width / 2 - sx
        const dy = to.top + to.height / 2 - sy
        flying.value.push({ id, style: { left: `${sx}px`, top: `${sy}px`, '--dx': `${dx}px`, '--dy': `${dy}px`, animationDelay: `${k * 55}ms` } })
        window.setTimeout(() => { flying.value = flying.value.filter((c) => c.id !== id) }, 760 + k * 55)
      }
      window.setTimeout(() => playEvent('coin'), 520)
    }
  } else {
    playEvent('coin')
  }
  // The count ticks up as the coins land.
  const start = coins.value
  const delay = motionOff.value ? 0 : 560
  window.setTimeout(() => {
    const steps = 8
    for (let k = 1; k <= steps; k++) window.setTimeout(() => { coins.value = start + Math.round((node.coins * k) / steps) }, k * 40)
    bump.value = true
    window.setTimeout(() => { bump.value = false }, 400)
  }, delay)
  breaking.value = node.id
  window.setTimeout(() => { breaking.value = '' }, motionOff.value ? 0 : 520)
  claimed.add(node.id)
  coins.value = start
  window.setTimeout(save, delay + 400)
  if (allClaimed.value) window.setTimeout(() => emit('completed'), delay + 400)
}

/* ---------- Roll: the game's real rule, 1–100, over 77 gets a second share ---------- */
const rolling = ref(false)
const rollText = ref('')
function roll() {
  rolling.value = true
  playEvent('roll')
  let n = 0
  const spin = window.setInterval(() => { rollText.value = `${1 + Math.floor(Math.random() * 100)}` ; if (++n > 8) finish() }, 50)
  function finish() {
    window.clearInterval(spin)
    const r = 1 + Math.floor(Math.random() * 100)
    if (r > 77) {
      coins.value += 100
      playEvent('coin')
      save()
    }
    rollText.value = `${r}: ${r > 77 ? L(abbey.rollWin, props.locale) : L(abbey.rollLose, props.locale)}`
    rolling.value = false
  }
}

onBeforeUnmount(() => {
  timers.forEach((t) => window.clearTimeout(t))
  cancelAnimationFrame(readRaf)
  io?.disconnect()
})
defineExpose({ go })
</script>

<style scoped>
.am { margin-top: 40px; }
.am h2 { margin: 0; font-size: 1.9rem; line-height: 1.2; }
.am p { margin: 0; }
.am-check { display: inline-block; margin-left: 8px; padding: 0 6px; color: #131a2e; background: #e8d48a; font-size: 0.8rem; font-weight: 700; line-height: 1.6; white-space: nowrap; vertical-align: 0.1em; }
.am-lead { max-width: 46rem; margin-top: 10px !important; }

/* The cross-section gets the full width; the stop's panel sits under it (reading left, reward right). */
.am-grid { margin-top: 20px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
.am-panel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 28px; align-items: start; }
.am-panel > * { grid-column: 1; }
.am-panel > h4:nth-last-of-type(1),
.am-panel > .am-reward,
.am-panel > .am-claim,
.am-panel > .am-claimed { grid-column: 2; }
.am-panel > h4:nth-last-of-type(1) { grid-row: 1; margin-top: 0; }
.am-panel > .am-reward { grid-row: 2 / span 5; }
.am-panel > .am-claim,
.am-panel > .am-claimed { grid-row: 7; }
.am-board { border: 2px solid var(--accent); background: #232a40; }
.am-section { position: relative; width: 100%; }
.am-overlay { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; image-rendering: pixelated; }
.am-label text { font: 600 6px "Chakra Petch", "Noto Sans SC", sans-serif; fill: #aab0c8; }
/* Thumbnails: each stop's walkthrough frame, small, just above-right of its pin. */
.am-thumb { position: absolute; z-index: 1; width: 9%; aspect-ratio: 16 / 9; object-fit: cover; transform: translate(14px, calc(-100% - 6px)); border: 1px solid #e2bd72; box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5); opacity: 0.85; pointer-events: none; }
.am-thumb.is-here { opacity: 1; border-color: #fff; }
.am-soldier { transition: transform 320ms linear; }
/* The side path's sign: a small wooden board. */
.am-sign {
  position: absolute;
  z-index: 1;
  margin: 0;
  padding: 2px 8px;
  transform: translate(-50%, -100%);
  color: #2b1d0e;
  border: 2px solid #3d2914;
  background: #c9a46a;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
  pointer-events: none;
}
.am-branch { padding-left: 10px; border-left: 3px dotted #e2bd72; }
.am-pin {
  position: absolute;
  z-index: 2;
  width: 30px;
  height: 30px;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  color: #efe8d8;
  border: 2px solid #e2bd72;
  background: #2b241b;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.6);
  font: 700 0.85rem "Chakra Petch", sans-serif;
  cursor: pointer;
}
.am-pin.is-claimed { background: #5d4a2a; }
.am-pin.is-here { color: #131a2e; background: #e2bd72; outline: 2px solid #fff; }
.am-peek { position: absolute; z-index: 4; width: 280px; margin: 0; transform: translate(20px, -50%); border: 2px solid #e2bd72; background: #131a2e; pointer-events: none; }
.am-peek.is-left { transform: translate(calc(-100% - 20px), -50%); }
.am-peek img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.am-peek figcaption { padding: 4px 8px; display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: center; color: #efe8d8; font-size: 0.8rem; }
.am-basenote { padding: 0 10px 10px; color: var(--muted); font-size: 0.8rem; line-height: 1.5; }
.am-soldier.is-still { transition: none; }
.am-steps { padding: 10px; display: flex; flex-wrap: wrap; gap: 6px; border-top: 1px solid var(--line); }
.am-step,
.am-next { min-width: 40px; min-height: 40px; color: var(--text); border: 1px solid var(--line); border-radius: var(--radius); background: transparent; font: inherit; font-family: "Chakra Petch", sans-serif; font-weight: 700; cursor: pointer; }
.am-step.is-claimed { border-color: #f4cb52; }
.am-step.is-here { color: var(--on-accent); border-color: var(--accent); background: var(--accent); }
.am-next { margin-left: auto; padding: 0 14px; color: var(--on-accent); border-color: var(--accent); background: var(--accent); }

.am-panel { padding: 18px 20px; border: 1px solid var(--line); border-radius: var(--radius); background: color-mix(in srgb, var(--surface) 92%, transparent); }
.am-panel-num { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; color: var(--muted); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-size: 0.85rem; }
.am-panel h3 { margin: 6px 0 0; font-size: 1.35rem; line-height: 1.3; }
.am-areas { color: var(--muted); font-size: 0.85rem; }
.am-panel h4 { margin: 16px 0 6px; display: flex; justify-content: space-between; color: var(--accent); font-family: var(--body-font); font-size: 0.85rem; font-weight: 700; }
.am-panel p { line-height: 1.65; }
.am-tags { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
.am-tags li { padding: 1px 8px; border: 1px solid var(--line); font-size: 0.85rem; }
.am-tags li.is-code { font-family: "Chakra Petch", monospace; color: var(--accent); }
.am-reward-coins { color: #f4cb52; }

/* Locked reward: dark, blurred cover with a padlock that shatters on claim. */
.am-reward { position: relative; overflow: hidden; border: 2px solid #3a2f22; background: #0b0d14; }
.am-reward-cover { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; filter: blur(6px) brightness(0.35) saturate(0.6); transform: scale(1.06); }
.am-reward.is-breaking .am-reward-video { animation: am-clear 520ms ease-out; }
@keyframes am-clear { from { filter: blur(6px) brightness(0.4); } to { filter: none; } }
.am-noclip { padding: 22px 16px; color: var(--muted); font-size: 0.9rem; text-align: center; }
.am-reward:not(:has(.am-reward-cover)) .am-noclip { min-height: 90px; }
.am-lock { position: absolute; left: 50%; top: 50%; width: 44px; height: 52px; transform: translate(-50%, -50%); pointer-events: none; }
.am-lock-shard { position: absolute; background: #e2bd72; box-shadow: inset 0 -3px 0 #8a6a3a; }
/* Four pieces: shackle (two posts + bar) and body. */
.am-lock-shard.s1 { left: 8px; top: 0; width: 28px; height: 6px; }
.am-lock-shard.s2 { left: 8px; top: 0; width: 6px; height: 22px; }
.am-lock-shard.s3 { left: 30px; top: 0; width: 6px; height: 22px; }
.am-lock-shard.s4 { left: 0; top: 20px; width: 44px; height: 32px; }
.am-reward.is-breaking .s1 { animation: am-shard 520ms ease-in forwards; --sx: -30px; --sy: -40px; --sr: -60deg; }
.am-reward.is-breaking .s2 { animation: am-shard 520ms ease-in forwards; --sx: -50px; --sy: 10px; --sr: -120deg; }
.am-reward.is-breaking .s3 { animation: am-shard 520ms ease-in forwards; --sx: 50px; --sy: -10px; --sr: 90deg; }
.am-reward.is-breaking .s4 { animation: am-shard 520ms ease-in forwards; --sx: 10px; --sy: 60px; --sr: 30deg; }
@keyframes am-shard { to { transform: translate(var(--sx), var(--sy)) rotate(var(--sr)); opacity: 0; } }
.am-claim {
  position: relative;
  width: 100%;
  min-height: 46px;
  margin-top: 10px;
  overflow: hidden;
  color: #131a2e;
  border: 2px solid #f4cb52;
  border-radius: var(--radius);
  background: #f4cb52;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}
.am-claim:disabled { color: var(--muted); background: transparent; border-color: var(--line); cursor: default; }
.am-claim span:first-child { position: relative; z-index: 1; }
.am-read-bar { position: absolute; left: 0; bottom: 0; height: 4px; width: var(--p); background: #f4cb52; }
.am-claimed { margin-top: 8px !important; color: #f4cb52; font-weight: 700; }

/* Purse: fixed in the corner of the page. */
.am-purse {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 40;
  min-height: 44px;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #efe8d8;
  border: 2px solid #f4cb52;
  background: rgba(19, 26, 46, 0.95);
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.4);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
}
.am-purse b { min-width: 3ch; color: #f4cb52; font-size: 1.15rem; font-variant-numeric: tabular-nums; }
.am-purse.is-bump b { animation: am-bump 380ms steps(4, end); }
@keyframes am-bump { 50% { transform: scale(1.35); } }
.am-coin,
.am-fly { width: 16px; height: 16px; background: radial-gradient(circle at 35% 35%, #fff3b0 0 18%, #f4cb52 20% 60%, #b8862a 62%); border-radius: 50%; box-shadow: 0 0 0 1px #6b4a12; }
.am-fly { position: fixed; z-index: 41; pointer-events: none; animation: am-fly 640ms cubic-bezier(0.5, -0.3, 0.7, 1) both; }
@keyframes am-fly {
  0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0; }
  15% { transform: translate(-50%, calc(-50% - 30px)) scale(1.1); opacity: 1; }
  100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.7); opacity: 1; }
}
.am-roll { min-height: 34px; padding: 0 12px; color: #131a2e; border: 0; background: #f4cb52; font: inherit; font-weight: 800; cursor: pointer; }
.am-roll-text { max-width: 22ch; color: #efe8d8; font-size: 0.82rem; line-height: 1.3; }
.am-roll-hint { margin-top: 12px !important; color: var(--muted); font-size: 0.9rem; }

@media (max-width: 900px) {
  .am-panel { grid-template-columns: minmax(0, 1fr); }
  .am-panel > * { grid-column: 1 !important; grid-row: auto !important; }
  .am-panel > h4:nth-last-of-type(1) { margin-top: 16px; }
  .am-peek { width: 160px; }
  .am-thumb { display: none; }
  .am-purse { right: 12px; bottom: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .am-soldier { transition: none; }
  .am-reward.is-breaking .am-lock-shard,
  .am-reward.is-breaking .am-reward-video,
  .am-purse.is-bump b { animation: none; }
}
</style>
