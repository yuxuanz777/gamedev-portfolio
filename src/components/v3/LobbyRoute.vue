<template>
  <!--
    The lobby's level strip as a branching route: world 1 down the left, world 2 on the right, two arrows across,
    the side cards below world 1. Tiles keep the lobby's card look; Seven walks the dotted lines to the selected card.
  -->
  <div ref="rootEl" class="lr" :class="{ 'is-still': still, 'is-narrow': narrow }" role="radiogroup" :aria-label="label" data-debug="levels" @keydown="onKey">
    <svg class="lr-lines" :viewBox="`0 0 ${box.w} ${box.h}`" :width="box.w" :height="box.h" aria-hidden="true">
      <defs>
        <marker id="lr-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3L0 6z" fill="#f4cb52" /></marker>
        <marker id="lr-arrow-dim" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3L0 6z" fill="#9ca2c2" /></marker>
      </defs>
      <!-- Gold pixel dots along the rail; a stretch lights up once the level it leaves is cleared. -->
      <polyline v-for="seg in railSegs" :key="seg.key" :points="seg.pts" fill="none" :stroke="seg.lit ? '#f4cb52' : '#e2bd72'" :stroke-opacity="seg.lit ? 1 : 0.42" stroke-width="3" stroke-dasharray="3 5" />
      <!-- The two "same kind / carried on" links: the lobby's dashed style with a small arrow. -->
      <g v-for="lead in leadSegs" :key="lead.key">
        <polyline :points="lead.pts" fill="none" :stroke="lead.lit ? '#f4cb52' : '#9ca2c2'" :stroke-opacity="lead.lit ? 1 : 0.7" stroke-width="2" stroke-dasharray="8 5" :marker-end="lead.lit ? 'url(#lr-arrow)' : 'url(#lr-arrow-dim)'" />
        <polyline class="lr-hit" :points="lead.pts" fill="none" stroke="transparent" stroke-width="16" @mouseenter="tip = lead.key" @mouseleave="tip = ''" />
      </g>
    </svg>

    <p class="lr-world lr-world--1"><span class="lr-chip is-w1">{{ worldLabels[0] }}</span></p>
    <p class="lr-world lr-world--2"><span class="lr-chip is-w2">{{ worldLabels[1] }}</span></p>

    <button
      v-for="node in tiles"
      :key="node.id"
      :ref="(el) => setTile(node.id, el as HTMLElement | null)"
      type="button"
      role="radio"
      class="lr-tile"
      :class="[`at-${node.id}`, { 'is-active': sel === node.id, 'is-scaffold': node.study?.status === 'in-development' && node.id !== 'mage', 'is-secret': node.study?.status === 'hidden', 'is-side': !node.study, 'is-cleared': node.study && cleared(node.study.id) }]"
      :style="{ '--world': node.study ? themes[node.study.id].stage.light : '#9ca2c2' }"
      :aria-checked="sel === node.id"
      :tabindex="sel === node.id ? 0 : -1"
      @mouseenter="emit('select', node.id)"
      @focus="emit('select', node.id)"
      @click="onClick(node.id)"
    >
      <template v-if="node.study">
        <span class="lr-tile-art" aria-hidden="true">
          <img v-if="node.study.status !== 'hidden' && node.study.hero.media?.kind === 'image'" :src="node.study.hero.media.src" alt="" loading="lazy" />
          <img v-else-if="themes[node.study.id].vii" class="lr-tile-vii" :src="themes[node.study.id].vii?.src" alt="" loading="lazy" />
        </span>
        <span class="lr-tile-top">
          <span class="lr-code">{{ node.study.level }}</span>
          <span class="lr-status" :class="`is-${statusOf(node.study.id)}`">{{ statusLabel(node.study.id) }}</span>
        </span>
        <span class="lr-tile-name">
          <span>{{ L(node.study.hero.title, locale) }}</span>
          <span v-if="node.study.hero.subtitle" class="lr-tile-sub">{{ L(node.study.hero.subtitle, locale) }}</span>
        </span>
        <span class="lr-tile-meta">
          <span>{{ L(node.study.genre, locale) }}</span>
          <span aria-hidden="true">／</span>
          <span>{{ badgesLabel }} {{ earnedIn(node.study.id) }}/{{ badgesOf(node.study.id).length }}</span>
        </span>
      </template>
      <template v-else>
        <svg v-if="node.id === 'board'" class="lr-side-icon" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 3h16v10H2z" fill="#8a5a2b" /><path d="M3 4h14v8H3z" fill="#e9dcb8" /><path d="M5 6h6v1H5zM5 8h8v1H5zM5 10h5v1H5z" fill="#6b4520" /><path d="M5 13h2v7H5zM13 13h2v7h-2z" fill="#6b4520" /></svg>
        <svg v-else class="lr-side-icon" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 20V8h2V5h2V3h8v2h2v3h2v12h-5v-8h-1v-2H8v2H7v8z" fill="#4b5276" /><path d="M7 20v-8h1v-2h4v2h1v8z" fill="#8f6bd8" /><path d="M9 20v-7h2v7z" fill="#d6c6ff" /></svg>
        <span class="lr-side-text">
          <span class="lr-side-name">{{ L(sideCards[node.id as 'board' | 'coop'].name, locale) }}</span>
          <span class="lr-side-sub">{{ L(sideCards[node.id as 'board' | 'coop'].sub, locale) }}</span>
        </span>
      </template>
    </button>

    <!-- Why two levels are linked: shown on hover / focus of the arrow's marker. -->
    <button
      v-for="lead in leadSegs"
      :key="`q${lead.key}`"
      type="button"
      class="lr-why"
      :style="{ left: `${lead.mid.x}px`, top: `${lead.mid.y}px` }"
      :aria-label="L(lead.why, locale)"
      @mouseenter="tip = lead.key"
      @mouseleave="tip = ''"
      @focus="tip = lead.key"
      @blur="tip = ''"
    >?</button>
    <p v-for="lead in leadSegs" v-show="tip === lead.key" :key="`t${lead.key}`" class="lr-tip" :style="{ left: `${lead.mid.x}px`, top: `${lead.mid.y}px` }">{{ L(lead.why, locale) }}</p>

    <!-- Seven: stands on the selected card's top edge; walks the lines when the selection changes. -->
    <div class="lr-seven" :class="{ 'is-hop': hopping }" :style="{ transform: `translate(${seven.x}px, ${seven.y}px)`, height: `${sevenH}px` }" aria-hidden="true">
      <span v-if="walking" class="lr-walk" :style="{ transform: `scaleX(${facing})` }">
        <img class="lr-walk-a" src="/img/brand/seven/seven-walk-side.png" alt="" />
        <img class="lr-walk-b" src="/img/brand/seven/seven-walk-side-b.png" alt="" />
      </span>
      <img v-else class="lr-idle" src="/img/brand/seven/seven-front.png" alt="" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { badgesOf, caseOf, L, type CaseStudy, type Localized, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'

export type RouteId = WorldId | 'board' | 'coop'

const props = defineProps<{
  locale: 'en' | 'zh'
  sel: RouteId
  secret: boolean
  still: boolean
  label: string
  badgesLabel: string
  worldLabels: [string, string]
  clearedIds: string[]
  statusOf: (id: WorldId) => string
  statusLabel: (id: WorldId) => string
  earnedIn: (id: WorldId) => number
}>()
const emit = defineEmits<{ select: [id: RouteId]; enter: [id: RouteId] }>()

const sideCards = {
  board: { name: { en: 'Side-quest board', zh: '支线任务板' }, sub: { en: 'Engine, research, mini games', zh: '引擎、论文、小游戏' } },
  coop: { name: { en: 'Co-op raids', zh: '组队副本' }, sub: { en: 'Team projects at USC Games', zh: 'USC Games 团队项目' } }
}
/** Why two levels are linked (draft wording approved in P6 / P8). */
const leadWhy: Record<string, Localized> = {
  'rta>magnetwin': { en: 'UE5 action combat again: from all hand-built Blueprints to C++ with an AI-assisted workflow.', zh: '同样是 UE5 动作战斗，从全蓝图手搓走到 C++ + AI 协作。' },
  'steam>mage': { en: 'Both are about trading. Steam Simulator’s prices wander procedurally; Trading as a Mage’s prices are driven by world events and who knows first.', zh: '同样是买卖和市场：Steam 模拟器的价格是程序化波动，《老实学魔法，很枯燥吧？》的价格由世界里发生的事和信息差推动。' }
}

/* ---------- Layout ---------- */
interface Node { id: RouteId; study: CaseStudy | null }
const tiles = computed<Node[]>(() => {
  const list: Node[] = (['rta', 'shimmer', 'steam', 'magnetwin', 'mage'] as WorldId[]).map((id) => ({ id, study: caseOf(id)! }))
  list.push({ id: 'board', study: null }, { id: 'coop', study: null })
  if (props.secret) list.push({ id: 'nsh', study: caseOf('nsh')! })
  return list
})
const cleared = (id: WorldId) => props.clearedIds.includes(id)
const tip = ref('')

const rootEl = ref<HTMLElement | null>(null)
const tileEls = new Map<string, HTMLElement>()
const setTile = (id: string, el: HTMLElement | null) => { if (el) tileEls.set(id, el); else tileEls.delete(id) }
interface Rect { left: number; top: number; right: number; bottom: number; w: number; h: number }
const rects = reactive<Record<string, Rect>>({})
const box = reactive({ w: 0, h: 0 })
const narrow = ref(false)
const mainH = ref(96)
const sevenH = computed(() => Math.round(mainH.value * 0.6))

function measure() {
  const root = rootEl.value
  if (!root) return
  const r0 = root.getBoundingClientRect()
  box.w = Math.round(r0.width)
  box.h = Math.round(r0.height)
  narrow.value = window.innerWidth <= 860
  for (const [id, el] of tileEls) {
    const r = el.getBoundingClientRect()
    rects[id] = { left: r.left - r0.left, top: r.top - r0.top, right: r.right - r0.left, bottom: r.bottom - r0.top, w: r.width, h: r.height }
  }
  if (rects.rta) mainH.value = rects.rta.h
}

/** Where Seven's feet go on a card, and the rail he walks along between cards. */
const stand = (id: string) => {
  const r = rects[id]
  return r ? { x: r.left + Math.min(56, r.w * 0.2), y: r.top } : { x: 0, y: 0 }
}
const railX = computed(() => (rects.rta ? rects.rta.left - 18 : 0))
/** The order cards sit on the rail (world 1 then the side row on desktop; everything on a phone). */
const railOrder = computed<string[]>(() => (narrow.value ? tiles.value.map((n) => n.id) : ['rta', 'shimmer', 'steam', 'board']))
/** Connections Seven can walk. */
const edges = computed<[string, string][]>(() => {
  const e: [string, string][] = []
  const order = railOrder.value
  for (let i = 0; i < order.length - 1; i++) e.push([order[i], order[i + 1]])
  if (!narrow.value) {
    e.push(['rta', 'magnetwin'], ['steam', 'mage'], ['board', 'coop'])
    if (props.secret) e.push(['coop', 'nsh'])
  }
  return e
})
const onRail = (id: string) => railOrder.value.includes(id)
/** The polyline for walking a→b. */
function edgePts(a: string, b: string): { x: number; y: number }[] {
  const A = stand(a)
  const B = stand(b)
  if (onRail(a) && onRail(b)) return [A, { x: railX.value, y: A.y }, { x: railX.value, y: B.y }, B]
  return [A, B]
}
const fmt = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')

const railSegs = computed(() => {
  if (!rects.rta) return []
  const order = railOrder.value
  const out: { key: string; pts: string; lit: boolean }[] = []
  for (let i = 0; i < order.length - 1; i++) {
    const a = order[i]
    const b = order[i + 1]
    const src = caseOf(a)
    out.push({ key: `${a}-${b}`, pts: fmt(edgePts(a, b)), lit: Boolean(src && cleared(src.id)) })
  }
  if (!narrow.value) out.push({ key: 'board-coop', pts: fmt(edgePts('board', 'coop')), lit: false })
  if (!narrow.value && props.secret) out.push({ key: 'coop-nsh', pts: fmt(edgePts('coop', 'nsh')), lit: false })
  return out
})
const leadSegs = computed(() => {
  if (!rects.rta || !rects.magnetwin || !rects.steam || !rects.mage) return []
  return (['rta>magnetwin', 'steam>mage'] as const).map((key, k) => {
    const [a, b] = key.split('>')
    const A = rects[a]
    const B = rects[b]
    let pts: { x: number; y: number }[]
    if (narrow.value) {
      // Phones: a bracket down the right side, from one card to the other.
      const x = A.right + 10 + k * 9
      pts = [{ x: A.right + 2, y: A.top + A.h * 0.5 }, { x, y: A.top + A.h * 0.5 }, { x, y: B.top + B.h * 0.5 }, { x: B.right + 4, y: B.top + B.h * 0.5 }]
    } else {
      const y = A.top + A.h * 0.5
      pts = [{ x: A.right + 6, y }, { x: B.left - 6, y }]
    }
    const mid = narrow.value ? { x: pts[1].x, y: (pts[1].y + pts[2].y) / 2 } : { x: (pts[0].x + pts[1].x) / 2, y: pts[0].y }
    return { key, pts: fmt(pts), mid, why: leadWhy[key], lit: cleared(a as WorldId) }
  })
})

/* ---------- Seven ---------- */
const seven = reactive({ x: 0, y: 0 })
const at = ref<string>(props.sel)
const walking = ref(false)
const facing = ref(1)
const hopping = ref(false)
let queue: { x: number; y: number }[] = []
let heading = ''
let raf = 0
let last = 0
const SPEED = 520
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

function placeSeven(id: string) {
  const s = stand(id)
  seven.x = s.x - sevenH.value * 0.32
  seven.y = s.y - sevenH.value
}
function route(from: string, to: string) {
  const prev = new Map<string, string>([[from, '']])
  const q = [from]
  while (q.length) {
    const id = q.shift()!
    if (id === to) break
    for (const [a, b] of edges.value) {
      const n = a === id ? b : b === id ? a : null
      if (n && !prev.has(n)) { prev.set(n, id); q.push(n) }
    }
  }
  const path: string[] = []
  for (let id = to; id && id !== from; id = prev.get(id)!) path.unshift(id)
  return prev.has(to) ? path : [to]
}

/** Walk to a card. If Seven is mid-walk, he heads for the card nearest his feet and re-routes from there. */
function walkTo(target: string) {
  if (!rects[target]) return
  if (reduced || props.still) {
    at.value = target
    placeSeven(target)
    return
  }
  let origin = at.value
  const pts: { x: number; y: number }[] = []
  if (walking.value) {
    const feet = { x: seven.x + sevenH.value * 0.32, y: seven.y + sevenH.value }
    origin = tiles.value.map((n) => n.id).reduce((best, id) => {
      const a = stand(id)
      const b = stand(best)
      return Math.hypot(a.x - feet.x, a.y - feet.y) < Math.hypot(b.x - feet.x, b.y - feet.y) ? id : best
    }, origin)
    pts.push(stand(origin))
  }
  let from = origin
  for (const s of route(origin, target)) {
    pts.push(...edgePts(from, s).slice(1))
    from = s
  }
  queue = pts.map((p) => ({ x: p.x - sevenH.value * 0.32, y: p.y - sevenH.value }))
  heading = target
  if (!walking.value) {
    walking.value = true
    last = performance.now()
    raf = requestAnimationFrame(step)
  }
}
function step(now: number) {
  let budget = (Math.min(80, now - last) / 1000) * SPEED
  last = now
  while (budget > 0 && queue.length) {
    const p = queue[0]
    const dx = p.x - seven.x
    const dy = p.y - seven.y
    const d = Math.hypot(dx, dy)
    if (Math.abs(dx) > 0.5) facing.value = dx < 0 ? -1 : 1
    if (d <= budget) {
      seven.x = p.x
      seven.y = p.y
      budget -= d
      queue.shift()
    } else {
      seven.x += (dx / d) * budget
      seven.y += (dy / d) * budget
      budget = 0
    }
  }
  if (queue.length) raf = requestAnimationFrame(step)
  else {
    walking.value = false
    at.value = heading
    heading = ''
  }
}

/** The enter hop; resolves with Seven's centre on screen (the wipe starts there). */
async function hop() {
  hopping.value = true
  await new Promise((r) => window.setTimeout(r, props.still || reduced ? 0 : 200))
  hopping.value = false
  const r = rootEl.value?.getBoundingClientRect()
  return r ? { x: r.left + seven.x + sevenH.value * 0.32, y: r.top + seven.y + sevenH.value * 0.5 } : undefined
}

/* ---------- Input ---------- */
/** Arrow-key neighbours (desktop layout; on a phone up / down walk the list). */
const nav: Record<string, Partial<Record<'up' | 'down' | 'left' | 'right', RouteId>>> = {
  rta: { down: 'shimmer', right: 'magnetwin' },
  shimmer: { up: 'rta', down: 'steam', right: 'magnetwin' },
  steam: { up: 'shimmer', down: 'board', right: 'mage' },
  magnetwin: { left: 'rta', down: 'mage' },
  mage: { left: 'steam', up: 'magnetwin', down: 'coop' },
  board: { up: 'steam', right: 'coop' },
  coop: { left: 'board', up: 'mage', right: 'nsh' },
  nsh: { left: 'coop', up: 'mage' }
}
function move(dir: 'up' | 'down' | 'left' | 'right') {
  let next: RouteId | undefined
  if (narrow.value && (dir === 'up' || dir === 'down')) {
    const ids = tiles.value.map((n) => n.id)
    const i = ids.indexOf(props.sel)
    next = ids[Math.min(ids.length - 1, Math.max(0, i + (dir === 'down' ? 1 : -1)))]
  } else next = nav[props.sel]?.[dir]
  if (!next || (next === 'nsh' && !props.secret)) return
  emit('select', next)
  nextTick(() => tileEls.get(next!)?.focus({ preventScroll: false }))
}
function onKey(event: KeyboardEvent) {
  const map: Record<string, 'up' | 'down' | 'left' | 'right'> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }
  if (map[event.key]) {
    event.preventDefault()
    event.stopPropagation()
    move(map[event.key])
  } else if (event.key === 'Enter') {
    event.preventDefault()
    event.stopPropagation()
    emit('enter', props.sel)
  }
}
/** Click a card to walk there; click the card Seven stands on to go in. */
function onClick(id: RouteId) {
  if (props.sel === id && !walking.value) emit('enter', id)
  else emit('select', id)
}

watch(() => props.sel, (id) => walkTo(id))
let ro: ResizeObserver | null = null
onMounted(async () => {
  await nextTick()
  measure()
  placeSeven(props.sel)
  ro = new ResizeObserver(() => { measure(); if (!walking.value) placeSeven(at.value) })
  if (rootEl.value) ro.observe(rootEl.value)
  // Fonts and cover images change card heights after first paint.
  window.setTimeout(() => { measure(); if (!walking.value) placeSeven(at.value) }, 400)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect() })
watch(() => props.secret, async () => { await nextTick(); measure(); placeSeven(at.value) })
defineExpose({ move, hop, focusSel: () => tileEls.get(props.sel)?.focus({ preventScroll: true }) })
</script>

<style scoped>
.lr {
  --dusk: #171b30;
  --slab: #232946;
  --moon: #f1eee4;
  --haze: #9ca2c2;
  --cursor: #f4cb52;
  --lock: #4b5276;
  --cleared: #7fe0a0;
  --gilt: #e2bd72;
  position: relative;
  padding: 58px 0 6px 30px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 132px minmax(0, 1fr);
  grid-auto-rows: auto;
  row-gap: 62px;
  align-items: start;
}
.lr-lines { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
.lr-hit { pointer-events: stroke; cursor: help; }
.lr-world { position: absolute; top: 6px; margin: 0; }
.lr-world--1 { right: calc((100% - 30px - 132px) / 2 + 132px); }
.lr-world--2 { right: 0; }
.lr-chip { padding: 1px 10px; border: 2px solid currentColor; font-size: 0.82rem; font-weight: 700; line-height: 1.5; }
.lr-chip.is-w1 { color: var(--cursor); }
.lr-chip.is-w2 { color: var(--moon); box-shadow: -3px 0 0 #d8443a, 3px 0 0 #3a6fd8; }

/* Tile placement: world 1 down the left, world 2 beside 1-1 and 1-3, the side row under world 1. */
.at-rta { grid-column: 1; grid-row: 1; }
.at-shimmer { grid-column: 1; grid-row: 2; }
.at-steam { grid-column: 1; grid-row: 3; }
.at-magnetwin { grid-column: 3; grid-row: 1; }
.at-mage { grid-column: 3; grid-row: 3; }
.at-board { grid-column: 1; grid-row: 4; justify-self: start; }
.at-coop { grid-column: 1 / span 3; grid-row: 4; justify-self: start; margin-left: calc((100% - 132px) / 2 * 0.5 + 8px); }
.at-nsh { grid-column: 3; grid-row: 4; }

/* The lobby's level card, unchanged in look. */
.lr-tile {
  position: relative;
  z-index: 1;
  min-height: 96px;
  padding: 10px 12px;
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: var(--slab);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.lr-tile-art { position: absolute; inset: 0; overflow: hidden; }
.lr-tile-art img { width: 100%; height: 100%; object-fit: cover; object-position: 70% 35%; display: block; transition: transform 5s linear; }
.lr-tile:hover .lr-tile-art img, .lr-tile.is-active .lr-tile-art img { transform: scale(1.14) translateX(-3%); }
.lr-tile-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to right, rgba(14, 17, 32, 0.96) 0, rgba(14, 17, 32, 0.88) 40%, rgba(14, 17, 32, 0.35) 75%, rgba(14, 17, 32, 0.15) 100%); }
.lr-tile > span:not(.lr-tile-art) { position: relative; }
.lr-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.lr-code { padding: 0 6px; color: var(--cursor); background: rgba(14, 17, 32, 0.75); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-weight: 600; font-variant-numeric: tabular-nums; }
.lr-status { padding: 1px 8px; border: 2px solid currentColor; font-size: 0.78rem; font-weight: 700; line-height: 1.4; white-space: nowrap; background: rgba(14, 17, 32, 0.75); }
.lr-status.is-new { color: var(--cursor); }
.lr-status.is-visited { color: var(--haze); }
.lr-status.is-cleared { color: var(--dusk); border-color: var(--cleared); background: var(--cleared); }
.lr-status.is-hidden { color: var(--dusk); border-color: var(--gilt); background: var(--gilt); }
.lr-status.is-building { color: #fff; border-color: #d8443a; background: repeating-linear-gradient(-45deg, #d8443a 0 6px, #8a231c 6px 12px); }
.lr-tile-name { grid-row: 3; display: flex; flex-direction: column; font-size: 1.12rem; font-weight: 700; line-height: 1.2; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7); }
.lr-tile-sub { margin-top: 2px; font-size: 0.78rem; font-weight: 500; opacity: 0.85; }
.lr-tile-meta { grid-row: 4; display: flex; flex-wrap: wrap; gap: 0 4px; color: var(--haze); font-size: 0.8rem; }
.lr-tile:hover { border-color: var(--haze); }
.lr-tile.is-active { border-color: var(--world); box-shadow: 0 0 0 2px var(--world); }
.lr-tile.is-cleared { border-color: var(--gilt); }
.lr-tile.is-cleared.is-active { border-color: var(--world); }
.lr-tile.is-scaffold { border-style: dashed; border-color: rgba(232, 232, 232, 0.5); background: #1c1c1c; }
.lr-tile.is-scaffold .lr-tile-art { background: repeating-linear-gradient(-45deg, #d8443a 0 10px, #1c1c1c 10px 20px) top / 100% 6px no-repeat, linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 16px 16px, linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 16px 16px; }
.lr-tile.is-scaffold .lr-tile-art::after { display: none; }
.lr-tile-art .lr-tile-vii { position: absolute; right: 6px; top: 6px; width: auto; height: calc(100% - 12px); object-fit: contain; opacity: 0.6; transform: none !important; }
.lr-tile.at-mage { border-color: rgba(224, 178, 74, 0.6); background: linear-gradient(120deg, #2a1d14, #3a2a1c); }
.lr-tile.at-mage .lr-tile-art { background: none; }
.lr-tile.at-mage .lr-tile-vii { opacity: 0.85; }
.lr-tile.is-secret { border-color: var(--gilt); background: linear-gradient(160deg, #173a34, #0f1f1d); min-height: 66px; }
.lr-tile.is-secret .lr-tile-vii { height: 52px; top: 6px; opacity: 0.95; }
.lr-tile.is-secret .lr-tile-name { font-size: 0.95rem; }
.lr-tile.is-secret .lr-tile-meta { display: none; }

/* The side cards: a size smaller, same frame. */
.lr-tile.is-side { min-height: 62px; min-width: 220px; padding: 8px 14px 8px 10px; grid-template-rows: none; grid-template-columns: 40px minmax(0, 1fr); align-items: center; gap: 10px; }
.lr-side-icon { width: 40px; height: 40px; image-rendering: pixelated; }
.lr-side-text { display: grid; }
.lr-side-name { font-weight: 700; }
.lr-side-sub { color: var(--haze); font-size: 0.78rem; }

.lr-why { position: absolute; z-index: 3; width: 24px; height: 24px; transform: translate(-50%, -50%); color: var(--dusk); border: 2px solid var(--dusk); background: var(--cursor); font: inherit; font-weight: 900; line-height: 1; cursor: help; }
.lr-tip { position: absolute; z-index: 6; width: 250px; margin: 0; transform: translate(-50%, calc(-100% - 18px)); padding: 8px 10px; color: var(--moon); background: var(--slab); border: 2px solid var(--gilt); font-size: 0.85rem; line-height: 1.45; }
.lr :focus-visible { outline: 2px solid var(--cursor); outline-offset: 3px; }

/* Seven. */
.lr-seven { position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none; }
.lr-seven img { display: block; height: 100%; width: auto; max-width: none; image-rendering: pixelated; }
.lr-walk { position: relative; display: block; height: 100%; }
.lr-walk-b { position: absolute; left: 0; top: 0; }
/* 8 fps: each frame shows for 125 ms. */
.lr-walk-a { animation: lr-frame-a 250ms steps(1, end) infinite; }
.lr-walk-b { animation: lr-frame-b 250ms steps(1, end) infinite; }
@keyframes lr-frame-a { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes lr-frame-b { 0% { opacity: 0; } 50% { opacity: 1; } }
.lr-idle { transform-origin: 50% 100%; animation: lr-breathe 3.3s ease-in-out infinite alternate; }
@keyframes lr-breathe { to { transform: scale(0.99, 1.025); } }
.lr-seven.is-hop .lr-idle { animation: lr-hop 200ms ease-out; }
@keyframes lr-hop { 0% { transform: none; } 30% { transform: translateY(6%) scale(1.06, 0.9); } 100% { transform: translateY(-40%); } }
.lr.is-still .lr-walk-a, .lr.is-still .lr-walk-b, .lr.is-still .lr-idle { animation: none; }
.lr.is-still .lr-walk-b { opacity: 0; }

/* Phones: one column, the rail runs down the left and the arrows become brackets on the right. */
@media (max-width: 860px) {
  .lr { padding: 58px 30px 6px 28px; grid-template-columns: minmax(0, 1fr); row-gap: 56px; }
  .lr-tile, .lr-tile.is-side { grid-column: 1 !important; grid-row: auto !important; margin: 0 !important; justify-self: stretch !important; min-width: 0; }
  .lr-world--1 { right: 30px; }
  .lr-world--2 { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .lr-walk-a, .lr-walk-b, .lr-idle, .lr-tile-art img { animation: none !important; transition: none !important; }
  .lr-walk-b { display: none; }
}
</style>
