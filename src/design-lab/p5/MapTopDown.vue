<template>
  <!-- World map as an extension of the lobby: same dusk navy, fine grid, gold strokes, Chakra Petch, lobby chips. -->
  <div class="wm" :class="{ 'is-still': still }" tabindex="0" :aria-label="L(ui.controls, locale)" @keydown="map.onKey($event, L(ui.building, locale))">
    <header class="wm-hud">
      <p class="wm-banner">
        <span class="wm-chip wm-chip--w1">{{ L(ui.world1, locale) }}</span>
        <span class="wm-chip wm-chip--w2">{{ L(ui.world2, locale) }}</span>
      </p>
      <p class="wm-controls" aria-hidden="true">
        <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> {{ L(moveLabel, locale) }}
        <kbd>Enter</kbd> {{ L(enterLabel, locale) }}
      </p>
    </header>

    <div class="wm-scroll">
      <div class="wm-board">
        <!-- Dark pixel islands with a fine gold coastline; the sea is the lobby's own navy and grid. -->
        <svg class="wm-art" viewBox="0 0 400 250" shape-rendering="crispEdges" aria-hidden="true">
          <rect v-for="t in tiles" :key="t.k" :x="t.x" :y="t.y" width="10" height="10" :fill="t.fill" />
          <path :d="coastPath" fill="none" stroke="#e2bd72" stroke-opacity="0.75" stroke-width="1" />
          <!-- World 2: Magnetwin's black and white, with a red / blue seam of light. -->
          <rect x="262" y="118" width="48" height="1.5" fill="#d8443a" /><rect x="310" y="118" width="48" height="1.5" fill="#3a6fd8" />
          <!-- Paths: gold pixel dots; the two "grew into" paths dashed with a small arrow. -->
          <defs>
            <marker id="wm-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#f4cb52" /></marker>
          </defs>
          <polyline
            v-for="e in plainEdges"
            :key="e.a + e.b"
            :points="`${pos[e.a].x},${pos[e.a].y} ${pos[e.b].x},${pos[e.b].y}`"
            fill="none"
            :stroke="map.walked.value.has(`${e.a}|${e.b}`) ? '#f4cb52' : '#e2bd72'"
            :stroke-opacity="map.walked.value.has(`${e.a}|${e.b}`) ? 1 : 0.45"
            stroke-width="2"
            stroke-dasharray="2 4"
          />
          <g v-for="e in leadEdges" :key="e.a + e.b">
            <polyline :points="leadPoints(e)" fill="none" stroke="#f4cb52" stroke-width="1.5" stroke-dasharray="6 3" marker-end="url(#wm-arrow)" shape-rendering="auto" />
            <polyline class="wm-hit" :points="leadPoints(e)" fill="none" stroke="transparent" stroke-width="14" @mouseenter="lead = e.a + e.b" @mouseleave="lead = ''" />
          </g>
        </svg>

        <button v-for="e in leadEdges" :key="`i${e.a}`" type="button" class="wm-why" :style="mid(e)" :aria-label="L(e.why!, locale)" @focus="lead = e.a + e.b" @blur="lead = ''" @mouseenter="lead = e.a + e.b" @mouseleave="lead = ''">?</button>
        <p v-for="e in leadEdges" v-show="lead === e.a + e.b" :key="`t${e.a}`" class="wm-tip" :style="mid(e)">{{ L(e.why!, locale) }}</p>

        <p class="wm-route" style="left: 30%; top: 82%">{{ L(ui.solo, locale) }}</p>
        <p class="wm-route" style="left: 4%; top: 50%">{{ L(ui.team, locale) }}</p>

        <!-- Stops: a small lobby level card as the base, the world's VII standing on it. -->
        <button
          v-for="node in nodes"
          :key="node.id"
          type="button"
          class="wm-node"
          :class="[`is-${node.kind}`, { 'is-here': map.here.value === node.id, 'is-read': cleared(node.id) }]"
          :style="{ left: `${(pos[node.id].x / 400) * 100}%`, top: `${(pos[node.id].y / 250) * 100}%` }"
          :aria-label="`${node.code ?? ''} ${L(node.name, locale)}${node.kind === 'locked' ? ` (${L(ui.building, locale)})` : ''}`"
          @click="map.walkTo(node.id, map.here.value === node.id)"
        >
          <span v-if="node.kind === 'level'" class="wm-vii" aria-hidden="true">
            <span class="wm-vii-box" :style="viiBox(node.id)"><ViiIcon :art="artOf(node.id)!" :still="still" /></span>
          </span>
          <svg v-else-if="node.kind === 'locked'" class="wm-prop" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 3h6v1H5zM4 4h1v3H4zM11 4h1v3h-1zM3 7h10v7H3z" fill="#9ca2c2" /><path d="M7 9h2v3H7z" fill="#171b30" /></svg>
          <svg v-else-if="node.kind === 'raid'" class="wm-prop" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 20V8h2V5h2V3h8v2h2v3h2v12h-5v-8h-1v-2H8v2H7v8z" fill="#4b5276" /><path d="M7 20v-8h1v-2h4v2h1v8z" fill="#8f6bd8" /><path d="M9 20v-7h2v7z" fill="#d6c6ff" /></svg>
          <svg v-else class="wm-prop" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 3h16v10H2z" fill="#6b5a3a" /><path d="M3 4h14v8H3z" fill="#e2bd72" /><path d="M5 6h6v1H5zM5 8h8v1H5zM5 10h5v1H5z" fill="#232946" /><path d="M5 13h2v7H5zM13 13h2v7h-2z" fill="#6b5a3a" /></svg>
          <!-- The base: a lobby level card in miniature (code chip, name, status). -->
          <span class="wm-card-base">
            <span v-if="node.code" class="wm-code">{{ node.code }}</span>
            <span class="wm-name">{{ L(node.name, locale) }}</span>
            <span v-if="node.kind === 'level' && !cleared(node.id)" class="wm-bang" aria-hidden="true">!</span>
          </span>
          <span v-if="node.kind === 'locked'" class="wm-fog" aria-hidden="true"></span>
        </button>

        <!-- Seven: two walk frames at 8 fps while moving (the art faces left, flipped to walk right); front view breathing at rest. -->
        <div class="wm-walker" :style="{ left: `${(map.walker.value.x / 400) * 100}%`, top: `${(map.walker.value.y / 250) * 100}%` }" aria-hidden="true">
          <span v-if="map.walking.value" class="wm-walk" :style="{ transform: `scaleX(${-map.facing.value})` }">
            <img class="wm-walk-a" src="/img/brand/seven/seven-walk-side.png" alt="" />
            <img class="wm-walk-b" src="/img/brand/seven/seven-walk-side-b.png" alt="" />
          </span>
          <img v-else class="wm-idle" src="/img/brand/seven/seven-front.png" alt="" />
        </div>

        <!-- Name card over the stop where Seven stands. -->
        <div v-if="!map.walking.value" class="wm-card" :style="{ left: `${(map.walker.value.x / 400) * 100}%`, top: `${(map.walker.value.y / 250) * 100}%` }">
          <p class="wm-card-name">
            <span v-if="map.current.value.code" class="wm-code">{{ map.current.value.code }}</span>
            <span>{{ L(map.current.value.name, locale) }}</span>
          </p>
          <p v-if="map.current.value.genre" class="wm-card-meta">{{ L(map.current.value.genre, locale) }} · {{ map.current.value.when }}</p>
          <p class="wm-card-enter">
            <span>{{ map.current.value.kind === 'locked' ? L(ui.building, locale) : L(ui.pressEnter, locale) }}</span>
            <!-- Magnetwin also has a world page. -->
            <router-link v-if="map.current.value.id === 'magnetwin'" class="wm-card-link" to="/v3/games/magnetwin/world">{{ L(worldLabel, locale) }} →</router-link>
          </p>
        </div>

        <dl class="wm-legend">
          <dt>{{ L(ui.legend, locale) }}</dt>
          <dd><span class="lg-read"></span>{{ L(readLabel, locale) }}</dd>
          <dd><span class="lg-bang">!</span>{{ L(ui.legendUnread, locale) }}</dd>
          <dd><span class="lg-fog"></span>{{ L(ui.legendLocked, locale) }}</dd>
          <dd><span class="lg-lead"></span>{{ L(ui.legendLeads, locale) }}</dd>
          <dd><span class="lg-walk"></span>{{ L(ui.legendWalked, locale) }}</dd>
        </dl>

        <MapSheet v-if="map.sheet.value" :kind="map.sheet.value" :locale="locale" @close="map.sheet.value = null" />
        <p v-if="map.toast.value" class="wm-toast" role="status">{{ map.toast.value }}</p>
      </div>
    </div>
    <p class="wm-help">{{ L(ui.hidden, locale) }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { L, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { useProgress } from '@/v3/progress'
import { placeArt } from '@/v3/viiPlace'
import ViiIcon from '@/components/v3/ViiIcon.vue'
import { edges, nodes, ui, type Edge } from './data'
import { useWorldMap, type Pos } from './useWorldMap'
import MapSheet from './MapSheet.vue'

const props = defineProps<{ locale: 'en' | 'zh'; still: boolean }>()
const { state } = useProgress()
const moveLabel = { en: 'walk', zh: '走' }
const enterLabel = { en: 'enter', zh: '进入' }
const worldLabel = { en: 'World', zh: '世界观' }
const readLabel = { en: 'Read to the end (gold edge)', zh: '已读完（金边）' }

const pos: Pos = {
  board: { x: 66, y: 196 },
  steam: { x: 156, y: 150 },
  rta: { x: 168, y: 78 },
  exchange: { x: 300, y: 160 },
  magnetwin: { x: 316, y: 84 },
  shimmer: { x: 78, y: 110 },
  raid: { x: 40, y: 44 }
}
const map = useWorldMap(pos, () => props.still, 'board')
const plainEdges = edges.filter((e) => !e.leads)
const leadEdges = edges.filter((e) => e.leads)
const lead = ref('')
const mid = (e: Edge) => ({ left: `${((pos[e.a].x + pos[e.b].x) / 2 / 400) * 100}%`, top: `${((pos[e.a].y + pos[e.b].y) / 2 / 250) * 100}%` })
function leadPoints(e: Edge) {
  const a = pos[e.a]
  const b = pos[e.b]
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const k = (len - 24) / len
  return `${a.x + (b.x - a.x) * (20 / len)},${a.y + (b.y - a.y) * (20 / len)} ${a.x + (b.x - a.x) * k},${a.y + (b.y - a.y) * k}`
}
const artOf = (id: string) => themes[id as WorldId]?.vii ?? null
const cleared = (id: string) => state.cleared.includes(id as WorldId)
/** The VII placed by its letters inside a small glyph canvas; nothing is clipped (same rule as the lobby stage). */
function viiBox(id: string) {
  const art = artOf(id)!
  const p = placeArt(art)
  return { left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%` }
}

/* ---------- Tiles: dark islands, warm for world 1, black and white for world 2 ---------- */
const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}
type Kind = 'sea' | 'w1' | 'w2'
function kindAt(c: number, r: number): Kind {
  const n = hash(c, r) * 0.9
  const e1 = ((c - 10.5) / 10.4) ** 2 + ((r - 13) / 11.2) ** 2
  const e2 = ((c - 31) / 7.4) ** 2 + ((r - 12.5) / 10) ** 2
  const e3 = ((c - 4) / 3.2) ** 2 + ((r - 4) / 2.6) ** 2
  if (e1 + n * 0.18 < 1 || e3 + n * 0.2 < 1) return 'w1'
  if (e2 + n * 0.12 < 1) return 'w2'
  return 'sea'
}
const grid: Kind[][] = Array.from({ length: 25 }, (_, r) => Array.from({ length: 40 }, (_, c) => kindAt(c, r)))
const palette: Record<Exclude<Kind, 'sea'>, string[]> = {
  w1: ['#2f2c22', '#2b2a20', '#29301f', '#33301f'],
  w2: ['#1d1d1f', '#222224', '#1a1a1c', '#262628']
}
const tiles = grid.flatMap((row, r) => row.flatMap((k, c) => (k === 'sea' ? [] : [{ k: `${c}-${r}`, x: c * 10, y: r * 10, fill: palette[k][Math.floor(hash(r, c) * palette[k].length)] }])))
/** A thin gold line along every edge where land meets sea. */
const coastPath = grid.flatMap((row, r) => row.flatMap((k, c) => {
  if (k === 'sea') return []
  const segs: string[] = []
  const x = c * 10
  const y = r * 10
  if ((grid[r - 1]?.[c] ?? 'sea') === 'sea') segs.push(`M${x} ${y + 0.5}h10`)
  if ((grid[r + 1]?.[c] ?? 'sea') === 'sea') segs.push(`M${x} ${y + 9.5}h10`)
  if ((row[c - 1] ?? 'sea') === 'sea') segs.push(`M${x + 0.5} ${y}v10`)
  if ((row[c + 1] ?? 'sea') === 'sea') segs.push(`M${x + 9.5} ${y}v10`)
  return segs
})).join('')
</script>

<style scoped>
.wm {
  --dusk: #171b30;
  --slab: #232946;
  --moon: #f1eee4;
  --haze: #9ca2c2;
  --cursor: #f4cb52;
  --lock: #4b5276;
  --gilt: #e2bd72;
  color: var(--moon);
  font-family: "Chakra Petch", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  outline-offset: 4px;
}
.wm p { margin: 0; }
.wm-hud { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; margin-bottom: 10px; }
.wm-banner { display: flex; flex-wrap: wrap; gap: 8px; }
/* Same chips as the lobby's status labels. */
.wm-chip { padding: 1px 10px; border: 2px solid currentColor; font-size: 0.85rem; font-weight: 700; line-height: 1.5; }
.wm-chip--w1 { color: var(--cursor); }
.wm-chip--w2 { color: var(--moon); box-shadow: -3px 0 0 #d8443a, 3px 0 0 #3a6fd8; }
.wm-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--haze); font-size: 0.85rem; }
.wm kbd { min-width: 1.6em; padding: 0 5px; display: inline-block; text-align: center; border: 1px solid currentColor; border-bottom-width: 3px; font-size: 0.75rem; }

.wm-scroll { overflow-x: auto; }
.wm-board {
  position: relative;
  min-width: 760px;
  aspect-ratio: 400 / 250;
  border: 2px solid var(--lock);
  background:
    linear-gradient(rgba(156, 162, 194, 0.07) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, rgba(156, 162, 194, 0.07) 1px, transparent 1px) 0 0 / 24px 24px,
    var(--dusk);
  overflow: hidden;
}
/* Sea shimmer: a faint diagonal sheen drifting across the grid. */
.wm-board::before { content: ""; position: absolute; inset: -20%; background: repeating-linear-gradient(115deg, transparent 0 80px, rgba(156, 162, 194, 0.06) 80px 84px, transparent 84px 160px); animation: wm-sheen 24s linear infinite; pointer-events: none; }
@keyframes wm-sheen { from { transform: translateX(-80px); } to { transform: translateX(80px); } }
.is-still .wm-board::before { animation: none; }
.wm-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
.wm-hit { pointer-events: stroke; cursor: help; }
.wm-why { position: absolute; z-index: 2; width: 24px; height: 24px; transform: translate(-50%, -50%); color: var(--dusk); border: 2px solid var(--dusk); background: var(--cursor); font: inherit; font-weight: 900; cursor: help; }
.wm-tip { position: absolute; z-index: 6; width: 230px; transform: translate(-50%, calc(-100% - 18px)); padding: 8px 10px; color: var(--moon); background: var(--slab); border: 2px solid var(--gilt); font-size: 0.85rem; line-height: 1.45; }
.wm-route { position: absolute; padding: 0 8px; color: var(--haze); border: 1px dashed var(--lock); background: rgba(23, 27, 48, 0.8); font-size: 0.75rem; }

.wm-node { position: absolute; z-index: 2; transform: translate(-50%, -100%); display: grid; justify-items: center; padding: 0; color: inherit; border: 0; background: none; font: inherit; cursor: pointer; }
.wm-vii { position: relative; width: 86px; aspect-ratio: 1134 / 830; margin-bottom: -6px; }
.wm-vii-box { position: absolute; }
.wm-prop { width: 40px; height: 40px; image-rendering: pixelated; margin-bottom: 2px; }
/* The base: the lobby's level card, small. */
.wm-card-base { position: relative; min-width: 96px; padding: 3px 8px; display: flex; align-items: center; gap: 6px; border: 2px solid var(--lock); background: var(--slab); box-shadow: 0 3px 0 rgba(0, 0, 0, 0.45); }
.wm-node.is-read .wm-card-base { border-color: var(--gilt); box-shadow: 0 0 10px rgba(226, 189, 114, 0.45), 0 3px 0 rgba(0, 0, 0, 0.45); }
.wm-node.is-here .wm-card-base { border-color: var(--cursor); }
.wm-code { padding: 0 4px; color: var(--cursor); background: rgba(14, 17, 32, 0.75); font-weight: 700; font-size: 0.78rem; font-variant-numeric: tabular-nums; }
.wm-name { font-size: 0.78rem; font-weight: 700; white-space: nowrap; }
.wm-bang { position: absolute; right: -9px; top: -11px; width: 18px; height: 20px; display: grid; place-items: center; color: var(--dusk); background: var(--cursor); border: 2px solid var(--dusk); font-weight: 900; font-size: 0.8rem; }
.wm-node.is-locked .wm-card-base { border-style: dashed; color: var(--haze); }
.wm-fog { position: absolute; inset: -10px -16px 10px; background: radial-gradient(ellipse, rgba(156, 162, 194, 0.35), transparent 70%); filter: blur(3px); pointer-events: none; }
.wm-node:focus-visible { outline: 2px solid var(--cursor); outline-offset: 4px; }

.wm-walker { position: absolute; z-index: 3; width: 30px; transform: translate(-50%, -100%); transition: left 260ms linear, top 260ms linear; pointer-events: none; }
.wm-walker img { display: block; width: 100%; max-width: none; image-rendering: pixelated; }
.wm-walk { position: relative; display: block; }
.wm-walk-b { position: absolute; inset: 0; }
/* 8 fps: each frame shows for 125 ms. */
.wm-walk-a { animation: wm-frame-a 250ms steps(1, end) infinite; }
.wm-walk-b { animation: wm-frame-b 250ms steps(1, end) infinite; }
@keyframes wm-frame-a { 0% { opacity: 1; } 50% { opacity: 0; } }
@keyframes wm-frame-b { 0% { opacity: 0; } 50% { opacity: 1; } }
/* At rest: the same breathing as the VII characters, from the feet. */
.wm-idle { transform-origin: 50% 100%; animation: wm-breathe 3.3s ease-in-out infinite alternate; }
@keyframes wm-breathe { to { transform: scale(0.99, 1.025); } }
.is-still .wm-walker { transition: none; }
.is-still .wm-walk-a, .is-still .wm-walk-b, .is-still .wm-idle { animation: none; }
.is-still .wm-walk-b { opacity: 0; }

.wm-card { position: absolute; z-index: 5; transform: translate(-50%, calc(-100% - 58px)); min-width: 170px; padding: 8px 10px; display: grid; gap: 3px; color: var(--moon); background: var(--slab); border: 2px solid var(--gilt); box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.4); }
.wm-card-name { display: flex; align-items: center; gap: 6px; font-weight: 700; white-space: nowrap; }
.wm-card-meta { color: var(--haze); font-size: 0.78rem; white-space: nowrap; }
.wm-card-enter { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: var(--cursor); font-size: 0.78rem; font-weight: 700; }
.wm-card-link { color: var(--moon); text-decoration: none; border-bottom: 1px solid #3a6fd8; }
.wm-card-link:hover { border-bottom-color: #d8443a; }

.wm-legend { position: absolute; right: 8px; bottom: 8px; z-index: 4; margin: 0; padding: 6px 10px; display: grid; gap: 2px; color: var(--haze); background: rgba(23, 27, 48, 0.92); border: 2px solid var(--lock); font-size: 0.72rem; }
.wm-legend dt { color: var(--moon); font-weight: 700; }
.wm-legend dd { margin: 0; display: flex; align-items: center; gap: 6px; }
.lg-read { width: 14px; height: 9px; border: 2px solid var(--gilt); }
.lg-bang { width: 12px; height: 12px; display: grid; place-items: center; color: var(--dusk); background: var(--cursor); font-weight: 900; font-size: 0.6rem; }
.lg-fog { width: 14px; height: 10px; background: radial-gradient(ellipse, #6e7392, transparent 70%); }
.lg-lead { width: 18px; height: 0; border-top: 2px dashed var(--cursor); }
.lg-walk { width: 18px; height: 0; border-top: 2px dotted var(--gilt); }
.wm-toast { position: absolute; left: 50%; bottom: 12px; z-index: 6; transform: translateX(-50%); padding: 6px 14px; color: var(--moon); background: var(--slab); border: 2px solid var(--gilt); font-weight: 700; }
.wm-help { margin-top: 8px !important; color: var(--haze); font-size: 0.82rem; }
@media (prefers-reduced-motion: reduce) {
  .wm-board::before, .wm-walk-a, .wm-walk-b, .wm-idle { animation: none !important; }
  .wm-walker { transition: none !important; }
  .wm-walk-b { display: none; }
}
</style>
