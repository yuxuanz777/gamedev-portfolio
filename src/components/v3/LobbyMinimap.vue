<template>
  <!--
    The lobby's minimap: the branching route in a gold pixel ring. Seven walks the dotted lines to whichever card is
    hovered or selected. Small (200 px, top right) or big (the centred overlay, with names and a legend).
  -->
  <div class="mm" :class="{ 'is-big': big, 'is-still': still }" :style="{ '--mm-size': big ? 'min(560px, 86vmin)' : '200px' }">
    <div class="mm-disc">
      <svg class="mm-svg" viewBox="0 0 200 200" :aria-label="L(lc.map, locale)" role="group">
        <defs>
          <clipPath :id="`mm-clip-${uid}`"><circle cx="100" cy="100" r="96" /></clipPath>
          <pattern :id="`mm-grid-${uid}`" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="#9ca2c2" stroke-opacity="0.09" stroke-width="0.6" />
          </pattern>
          <marker :id="`mm-arrow-${uid}`" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#f4cb52" /></marker>
          <marker :id="`mm-arrow-dim-${uid}`" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#9ca2c2" /></marker>
        </defs>

        <!-- Darkened sky + fine grid, clipped to the disc. -->
        <g :clip-path="`url(#mm-clip-${uid})`">
          <rect width="200" height="200" fill="#0b0e1f" />
          <rect width="200" height="200" :fill="`url(#mm-grid-${uid})`" />
          <rect v-for="(st, i) in stars" :key="i" :x="st.x" :y="st.y" :width="st.s" :height="st.s" fill="#f1eee4" :opacity="st.o" />
          <text v-if="big" x="100" y="52" class="mm-zone">{{ L(worldNames.nsh, locale) }}</text>
          <text v-if="big" x="100" y="104" class="mm-zone">{{ L(worldNames.rta, locale) }}</text>

          <!-- Gold pixel dots along the walkable paths; a stretch lights up once the level it leaves is read. -->
          <line v-for="e in railEdges" :key="e.key" :x1="e.a.x" :y1="e.a.y" :x2="e.b.x" :y2="e.b.y" :stroke="e.lit ? '#f4cb52' : '#e2bd72'" :stroke-opacity="e.lit ? 0.95 : 0.4" stroke-width="2" stroke-dasharray="2 3" />
          <!-- The two cross links: dashed, with an arrow, a line of why on hover. -->
          <g v-for="c in cross" :key="c.key">
            <line :x1="c.a.x + 12" :y1="c.a.y" :x2="c.b.x - 13" :y2="c.b.y" :stroke="c.lit ? '#f4cb52' : '#9ca2c2'" stroke-width="1.6" stroke-dasharray="5 3" :marker-end="`url(#${c.lit ? 'mm-arrow' : 'mm-arrow-dim'}-${uid})`" />
            <line class="mm-hit" :x1="c.a.x + 12" :y1="c.a.y" :x2="c.b.x - 13" :y2="c.b.y" stroke="transparent" stroke-width="12" @mouseenter="tip = c.key" @mouseleave="tip = ''" @click="tip = tip === c.key ? '' : c.key" />
          </g>

          <!-- Stops. -->
          <g
            v-for="n in shownNodes"
            :key="n.id"
            class="mm-node"
            :class="[`is-${n.id}`, { 'is-sel': sel === n.id, 'is-read': readOf(n.id), 'is-side': n.id === 'board' || n.id === 'coop' }]"
            :transform="`translate(${n.x} ${n.y})`"
            role="button"
            :tabindex="big ? 0 : -1"
            :aria-label="ariaOf(n.id)"
            @pointerdown="pressedWith = $event.pointerType"
            @click="onNodeClick(n.id)"
            @keydown.enter.prevent="emit('pick', n.id, 'key')"
            @pointerenter="onNodeHover(n.id, $event)"
            @pointerleave="onNodeLeave(n.id)"
          >
            <rect v-if="sel === n.id" class="mm-sel" x="-14" y="-11" width="28" height="22" />
            <template v-if="n.id === 'coop'">
              <rect x="-10" y="-8" width="20" height="16" :fill="coop ? '#3b2a6b' : '#1c1830'" :stroke="coop ? '#a98bff' : '#4b5276'" stroke-width="1.5" />
              <text v-if="!coop" y="3.2" class="mm-code mm-q">?</text>
              <!-- Open portal: an arch with a glow. -->
              <path v-else d="M-5 6V-1a5 5 0 0 1 10 0V6z" fill="#a98bff" stroke="#e6dcff" stroke-width="1" />
            </template>
            <template v-else-if="n.id === 'board'">
              <rect x="-10" y="-8" width="20" height="13" fill="#8a5a2b" stroke="#3d2914" stroke-width="1.5" />
              <rect x="-7" y="-5.5" width="14" height="8" fill="#e9dcb8" />
              <rect x="-7" y="5" width="2" height="4" fill="#6b4520" /><rect x="5" y="5" width="2" height="4" fill="#6b4520" />
            </template>
            <template v-else>
              <rect x="-10" y="-7" width="20" height="14" :fill="nodeFill(n.id)" :stroke="readOf(n.id) ? '#f4cb52' : '#4b5276'" :stroke-width="readOf(n.id) ? 2 : 1.5" />
              <text y="2.6" class="mm-code">{{ codeOf(n.id) }}</text>
              <!-- Not read yet: a quest "!" hangs over the stop. -->
              <g v-if="!readOf(n.id)" class="mm-bang" transform="translate(8 -10)">
                <rect x="-3" y="-4" width="6" height="8" fill="#f4cb52" stroke="#171b30" stroke-width="1" />
                <text y="2.6" class="mm-bang-t">!</text>
              </g>
            </template>
            <!-- P14b: a name may break onto a second line ("The / Dreamcatchers"), so four stops still fit in a row. -->
            <text v-if="big" y="17" class="mm-name">
              <tspan v-for="(part, i) in nameLines(n.id)" :key="i" x="0" :dy="i ? 6.4 : 0">{{ part }}</tspan>
            </text>
          </g>
        </g>

        <!-- Gold pixel ring (crisp edges keep it stepped). -->
        <circle cx="100" cy="100" r="98" fill="none" stroke="#171b30" stroke-width="5" shape-rendering="crispEdges" />
        <circle cx="100" cy="100" r="97" fill="none" stroke="#f4cb52" stroke-width="3" shape-rendering="crispEdges" />
        <circle cx="100" cy="100" r="94.5" fill="none" stroke="#8a6a1c" stroke-width="1" shape-rendering="crispEdges" />
      </svg>

      <!-- Seven, only here: walks with two frames (flipped going left), stands facing front and breathes. -->
      <div class="mm-seven" :class="{ 'is-hop': hopping }" :style="{ left: `${seven.x / 2}%`, top: `${seven.y / 2}%` }" aria-hidden="true">
        <span v-if="walking" class="mm-walk" :style="{ transform: `scaleX(${facing})` }">
          <img class="mm-walk-a" src="/img/brand/seven/seven-walk-side.png" alt="" />
          <img class="mm-walk-b" src="/img/brand/seven/seven-walk-side-b.png" alt="" />
        </span>
        <img v-else class="mm-idle" src="/img/brand/seven/seven-front.png" alt="" />
      </div>

      <p v-for="c in cross" v-show="tip === c.key" :key="`t${c.key}`" class="mm-tip" role="tooltip">{{ L(c.why, locale) }}</p>
    </div>
    <p class="mm-region" aria-live="polite">{{ region }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { caseOf, L, worldNames, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { crossLinks, mapEdges, mapNodes, mapShort, type RouteId } from '@/data/v3/lobbyMap'
import { lc } from '@/data/v3/lobbyCopy'
import { MAP_WALK_MAX } from '@/v3/fxTiming'

const props = withDefaults(defineProps<{
  locale: 'en' | 'zh'
  sel: RouteId
  secret: boolean
  coop: boolean
  still: boolean
  big?: boolean
  readOf: (id: RouteId) => boolean
}>(), { big: false })
/**
 * P10: hovering a stop (mouse / pen) selects it after 80 ms, like the cards, and `hover` says so; a click goes in
 * (`pick` carries the pointer type: touch still selects first and goes in on the second tap).
 */
const emit = defineEmits<{ pick: [id: RouteId, pointer: string]; hover: [id: RouteId] }>()
const pressedWith = ref('mouse')
let hoverTimer = 0
let hoverId: RouteId | null = null
function onNodeHover(id: RouteId, event: PointerEvent) {
  if (event.pointerType === 'touch') return
  hoverId = id
  window.clearTimeout(hoverTimer)
  hoverTimer = window.setTimeout(() => { if (hoverId === id) emit('hover', id) }, 80)
}
function onNodeLeave(id: RouteId) { if (hoverId === id) hoverId = null }
function onNodeClick(id: RouteId) {
  window.clearTimeout(hoverTimer)
  emit('pick', id, pressedWith.value)
  pressedWith.value = 'mouse'
}

const uid = Math.random().toString(36).slice(2, 7)
const tip = ref('')

const shownNodes = computed(() => mapNodes)
const nodeAt = (id: RouteId) => mapNodes.find((n) => n.id === id)!
const edges = computed(() => mapEdges)
const isCross = (a: RouteId, b: RouteId) => crossLinks.some((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a))
const railEdges = computed(() => edges.value.filter(([a, b]) => !isCross(a, b)).map(([a, b]) => ({ key: `${a}-${b}`, a: nodeAt(a), b: nodeAt(b), lit: props.readOf(a) })))
const cross = computed(() => crossLinks.map((c) => ({ ...c, a: nodeAt(c.a), b: nodeAt(c.b), lit: props.readOf(c.a) })))

/* Seeded background stars. */
let seed = 3
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const stars = Array.from({ length: 34 }, () => ({ x: Math.round(rand() * 196), y: Math.round(rand() * 196), s: rand() < 0.8 ? 1 : 1.6, o: 0.15 + rand() * 0.35 }))

const study = (id: RouteId) => (id === 'board' || id === 'coop' ? null : caseOf(id))
const codeOf = (id: RouteId) => study(id)?.level ?? ''
function shortName(id: RouteId) {
  if (id === 'board') return L(lc.boardShort, props.locale)
  if (id === 'coop') return props.coop ? L(lc.coopShort, props.locale) : '???'
  const s = study(id)
  return s ? L(s.hero.title, props.locale) : ''
}
const nodeFill = (id: RouteId) => (id === 'board' || id === 'coop' ? '#232946' : themes[id as WorldId].page.bg)
function ariaOf(id: RouteId) {
  const state = id === 'coop' && !props.coop ? L(lc.mapLocked, props.locale) : props.readOf(id) ? L(lc.mapRead, props.locale) : L(lc.mapUnread, props.locale)
  return `${codeOf(id)} ${shortName(id)}, ${state}`
}
const region = computed(() => {
  const id = props.sel
  if (id === 'board') return `${L(lc.sideRow, props.locale)} · ${L(lc.boardName, props.locale)}`
  if (id === 'coop') return `${L(lc.coopWorld, props.locale)} · ${props.coop ? L(lc.coopName, props.locale) : '???'}`
  return `${L(worldNames[id as WorldId], props.locale)} · ${shortName(id)}`
})

/* ---------- Seven ---------- */
interface Pt { x: number; y: number }
const start = nodeAt(props.sel)
const seven = reactive<Pt>({ x: start.x, y: start.y })
const walking = ref(false)
const facing = ref(1)
const hopping = ref(false)
/** The stop Seven stands on, or the two ends of the stretch he is on while walking. */
let at: RouteId = start.id
let leg: [RouteId, RouteId] | null = null
let path: { pt: Pt; id: RouteId }[] = []
let raf = 0
let walkStart = 0
let walkDur = 0
let walkFrom: Pt = { x: 0, y: 0 }
let walkLen = 0
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
/** Shortest walk between two stops along the paths (Dijkstra; the graph is tiny). */
function route(from: RouteId, to: RouteId): { cost: number; ids: RouteId[] } {
  const ids = shownNodes.value.map((n) => n.id)
  const cost = new Map<RouteId, number>(ids.map((id) => [id, Infinity]))
  const prev = new Map<RouteId, RouteId>()
  const open = new Set(ids)
  cost.set(from, 0)
  while (open.size) {
    let u: RouteId | null = null
    for (const id of open) if (u === null || cost.get(id)! < cost.get(u)!) u = id
    if (u === null || cost.get(u) === Infinity) break
    open.delete(u)
    if (u === to) break
    for (const [a, b] of edges.value) {
      const v = a === u ? b : b === u ? a : null
      if (!v || !open.has(v)) continue
      const c = cost.get(u)! + dist(nodeAt(u), nodeAt(v))
      if (c < cost.get(v)!) { cost.set(v, c); prev.set(v, u) }
    }
  }
  const out: RouteId[] = []
  for (let id: RouteId | undefined = to; id && id !== from; id = prev.get(id)) out.unshift(id)
  return { cost: cost.get(to) ?? Infinity, ids: out }
}

function place(id: RouteId) {
  const n = nodeAt(id)
  seven.x = n.x
  seven.y = n.y
  at = id
  leg = null
  walking.value = false
}

/** Walk to a stop. Mid-walk, Seven picks the shorter way from where his feet are: on, or back the way he came. */
function walkTo(target: RouteId) {
  if (!shownNodes.value.some((n) => n.id === target)) return
  if (reduced || props.still) return place(target)
  const here = { x: seven.x, y: seven.y }
  let ids: RouteId[]
  if (walking.value && leg) {
    const [a, b] = leg
    const viaA = dist(here, nodeAt(a)) + route(a, target).cost
    const viaB = dist(here, nodeAt(b)) + route(b, target).cost
    ids = viaA <= viaB ? [a, ...route(a, target).ids] : [b, ...route(b, target).ids]
    // The first stretch runs from his feet to that end; the other end is where it "comes from".
    at = viaA <= viaB ? b : a
  } else {
    if (at === target) return
    ids = route(at, target).ids
  }
  if (!ids.length) return place(target)
  path = ids.map((id) => ({ pt: { x: nodeAt(id).x, y: nodeAt(id).y }, id }))
  walkFrom = here
  walkLen = path.reduce((sum, p, i) => sum + dist(i ? path[i - 1].pt : here, p.pt), 0)
  // About 150 map px a second, but never longer than MAP_WALK_MAX for one walk.
  walkDur = Math.min(MAP_WALK_MAX, Math.max(160, walkLen * 6.5))
  walkStart = performance.now()
  if (!walking.value) {
    walking.value = true
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(step)
  }
}
function step(now: number) {
  const k = Math.min(1, (now - walkStart) / walkDur)
  let d = k * walkLen
  let prevPt = walkFrom
  let prevId: RouteId = at
  for (const p of path) {
    const seg = dist(prevPt, p.pt)
    if (d <= seg || p === path[path.length - 1]) {
      const t = seg ? Math.min(1, d / seg) : 1
      const nx = prevPt.x + (p.pt.x - prevPt.x) * t
      if (Math.abs(nx - seven.x) > 0.05) facing.value = nx < seven.x ? -1 : 1
      seven.x = nx
      seven.y = prevPt.y + (p.pt.y - prevPt.y) * t
      leg = [prevId, p.id]
      break
    }
    d -= seg
    prevPt = p.pt
    prevId = p.id
  }
  if (k < 1) raf = requestAnimationFrame(step)
  else {
    const last = path[path.length - 1]
    place(last.id)
  }
}

const target = computed(() => props.sel)
watch(target, (id) => walkTo(id))
watch(() => props.still, (s) => { if (s) place(target.value) })

/** The enter hop. */
async function hop() {
  if (reduced || props.still) return
  hopping.value = true
  await new Promise((r) => window.setTimeout(r, 300))
  hopping.value = false
}
onMounted(() => place(target.value))
onBeforeUnmount(() => { cancelAnimationFrame(raf); window.clearTimeout(hoverTimer) })
defineExpose({ hop })
/** Big-map label, split at its line break. */
const nameLines = (id: RouteId) => (mapShort[id] ? L(mapShort[id]!, props.locale) : shortName(id)).split('\n')
</script>

<style scoped>
.mm { position: relative; width: var(--mm-size); }
.mm-disc { position: relative; width: var(--mm-size); aspect-ratio: 1; }
.mm-svg { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 6px 0 rgba(0, 0, 0, 0.35)); }
.mm-zone { fill: #9ca2c2; font: 700 6px "Chakra Petch", "Noto Sans SC", sans-serif; text-anchor: middle; }
.mm-hit { cursor: help; pointer-events: stroke; }
.mm-node { cursor: pointer; outline: none; }
.mm-node:focus-visible .mm-sel, .mm-node:focus-visible { outline: none; }
.mm-node:focus-visible rect:first-child { stroke: #fff; }
.mm-code { fill: #f1eee4; font: 700 6.5px "Chakra Petch", sans-serif; text-anchor: middle; pointer-events: none; }
.mm-q { fill: #9ca2c2; font-size: 9px; }
.mm-bang-t { fill: #171b30; font: 900 6.5px "Chakra Petch", sans-serif; text-anchor: middle; }
.mm-name { fill: #f1eee4; font: 600 5.6px "Chakra Petch", "Noto Sans SC", sans-serif; text-anchor: middle; paint-order: stroke; stroke: #0b0e1f; stroke-width: 2px; pointer-events: none; }
.mm-sel { fill: none; stroke: #f4cb52; stroke-width: 1.6; stroke-dasharray: 4 3; animation: mm-march 900ms steps(4, end) infinite; }
@keyframes mm-march { to { stroke-dashoffset: -14; } }
.mm-node:hover rect:not(.mm-sel) { filter: brightness(1.35); }

/* Seven: about 13% of the disc tall, feet on the stop. */
.mm-seven { position: absolute; z-index: 2; height: 13%; aspect-ratio: 261 / 412; transform: translate(-50%, -92%); pointer-events: none; }
.mm-seven img { display: block; height: 100%; width: auto; max-width: none; image-rendering: pixelated; }
.mm-walk { position: relative; display: block; height: 100%; }
.mm-walk-b { position: absolute; left: 0; top: 0; }
/* Two frames at 8 fps. */
.mm-walk-a { animation: mm-a 250ms steps(1, end) infinite; }
.mm-walk-b { animation: mm-b 250ms steps(1, end) infinite; }
@keyframes mm-a { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes mm-b { 0% { opacity: 0; } 50% { opacity: 1; } }
.mm-idle { transform-origin: 50% 100%; animation: mm-breathe 3.3s ease-in-out infinite alternate; }
@keyframes mm-breathe { to { transform: scale(0.98, 1.04); } }
.mm-seven.is-hop .mm-idle { animation: mm-hop 300ms ease-out; }
@keyframes mm-hop { 0% { transform: none; } 25% { transform: translateY(6%) scale(1.1, 0.86); } 65% { transform: translateY(-55%); } 100% { transform: translateY(-20%); opacity: 0.4; } }
.is-still .mm-walk-a, .is-still .mm-walk-b, .is-still .mm-idle, .is-still .mm-sel { animation: none; }

.mm-tip { position: absolute; left: 50%; top: calc(100% + 34px); z-index: 6; width: min(260px, 90vw); margin: 0; transform: translateX(-50%); padding: 8px 10px; color: #f1eee4; background: #232946; border: 2px solid #e2bd72; font-size: 0.82rem; line-height: 1.45; }
.mm-region { margin: 6px 0 0; color: #f1eee4; text-align: center; font-size: 0.8rem; font-weight: 600; line-height: 1.3; text-shadow: 0 1px 2px #000; }
.is-big .mm-region { font-size: 1rem; }
.is-big .mm-tip { top: auto; bottom: 18%; }

@media (prefers-reduced-motion: reduce) {
  .mm-walk-a, .mm-walk-b, .mm-idle, .mm-sel { animation: none !important; }
  .mm-walk-b { display: none; }
}
</style>
