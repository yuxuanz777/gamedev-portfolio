<template>
  <div class="wm" tabindex="0" :aria-label="L(ui.controls, locale)" @keydown="map.onKey($event, L(ui.building, locale))">
    <div ref="scrollEl" class="wm-scroll">
      <div class="wm-board">
        <svg class="wm-art" viewBox="0 0 800 240" shape-rendering="crispEdges" aria-hidden="true">
          <!-- Sky: dusk over world 1 on the left, smog over world 2 on the right. -->
          <rect width="470" height="240" fill="#2a3f74" /><rect x="470" width="330" height="240" fill="#26262c" />
          <rect y="0" width="470" height="60" fill="#22335f" /><rect x="470" width="330" height="60" fill="#1d1d22" />
          <g fill="#f1eee4"><rect x="60" y="20" width="2" height="2" /><rect x="180" y="34" width="2" height="2" /><rect x="320" y="14" width="2" height="2" /><rect x="420" y="40" width="2" height="2" /></g>
          <!-- Far hills / far chimneys. -->
          <g fill="#30507a"><rect x="0" y="120" width="120" height="120" /><rect x="100" y="100" width="90" height="140" /><rect x="200" y="126" width="150" height="114" /><rect x="340" y="110" width="130" height="130" /></g>
          <g fill="#34343c"><rect x="490" y="70" width="18" height="170" /><rect x="540" y="96" width="40" height="144" /><rect x="610" y="60" width="14" height="180" /><rect x="660" y="90" width="60" height="150" /><rect x="740" y="76" width="20" height="164" /></g>
          <!-- Two lanes of ground: the upper path and the lower path. -->
          <rect x="0" y="122" width="470" height="8" fill="#4f8a3c" /><rect x="0" y="130" width="470" height="30" fill="#5e4630" />
          <rect x="0" y="200" width="470" height="8" fill="#4f8a3c" /><rect x="0" y="208" width="470" height="32" fill="#5e4630" />
          <rect x="470" y="122" width="330" height="8" fill="#8a8f9c" /><rect x="470" y="130" width="330" height="30" fill="#3b3e47" />
          <rect x="470" y="200" width="330" height="8" fill="#8a8f9c" /><rect x="470" y="208" width="330" height="32" fill="#3b3e47" />
          <!-- The border between the worlds. -->
          <rect x="466" y="0" width="8" height="240" fill="#f4cb52" opacity="0.35" />
          <!-- Ladder joining the lanes at the start. -->
          <g fill="#c9a66b"><rect x="104" y="124" width="2" height="80" /><rect x="116" y="124" width="2" height="80" /><rect v-for="k in 8" :key="k" x="104" :y="124 + k * 10" width="14" height="2" /></g>
          <!-- Raid portal floating above, quest board at the start. -->
          <g><rect x="150" y="34" width="24" height="30" fill="#2b1f4a" /><rect x="154" y="38" width="16" height="24" fill="#8f6bd8" /><rect x="158" y="42" width="8" height="18" fill="#c9b6ff" /></g>
          <g><rect x="28" y="96" width="26" height="16" fill="#8a5a2b" /><rect x="30" y="98" width="22" height="12" fill="#e9dcb8" /><rect x="34" y="112" width="3" height="10" fill="#6b4520" /><rect x="45" y="112" width="3" height="10" fill="#6b4520" /></g>
          <!-- Roads. -->
          <g fill="none" stroke-linecap="square">
            <polyline v-for="(e, i) in plainEdges" :key="i" :points="`${pos[e.a].x},${pos[e.a].y} ${pos[e.b].x},${pos[e.b].y}`" stroke="#c9a66b" stroke-width="4" stroke-dasharray="2 3" />
          </g>
        </svg>

        <!-- The two leading paths: hover (or focus the marker) to see why they connect. -->
        <svg class="wm-art wm-leads" viewBox="0 0 800 240" aria-hidden="true">
          <g v-for="e in leadEdges" :key="e.a + e.b">
            <polyline :points="`${pos[e.a].x},${pos[e.a].y} ${pos[e.b].x},${pos[e.b].y}`" fill="none" stroke="#f4cb52" stroke-width="3" stroke-dasharray="6 4" />
            <polyline class="wm-hit" :points="`${pos[e.a].x},${pos[e.a].y} ${pos[e.b].x},${pos[e.b].y}`" fill="none" stroke="transparent" stroke-width="16" @mouseenter="lead = e.a + e.b" @mouseleave="lead = ''" />
          </g>
        </svg>
        <button
          v-for="e in leadEdges"
          :key="`i${e.a}`"
          type="button"
          class="wm-why"
          :style="mid(e)"
          :aria-label="L(e.why!, locale)"
          @focus="lead = e.a + e.b"
          @blur="lead = ''"
          @mouseenter="lead = e.a + e.b"
          @mouseleave="lead = ''"
        >→</button>
        <p v-for="e in leadEdges" v-show="lead === e.a + e.b" :key="`t${e.a}`" class="wm-tip" :style="mid(e)">
          <span>{{ L(e.why!, locale) }}</span> <span class="wm-draft">{{ L(ui.draft, locale) }}</span>
        </p>

        <p class="wm-world" style="left: 2%; top: 3%">{{ L(ui.world1, locale) }}</p>
        <p class="wm-world" style="left: 61%; top: 3%">{{ L(ui.world2, locale) }}</p>

        <!-- Stops are real buttons laid over the art (crisp text, keyboard and screen readers). -->
        <button
          v-for="node in nodes"
          :key="node.id"
          type="button"
          class="wm-node"
          :class="[`is-${node.kind}`, { 'is-here': map.here.value === node.id }]"
          :style="{ left: `${(pos[node.id].x / 800) * 100}%`, top: `${(pos[node.id].y / 240) * 100}%` }"
          :aria-label="`${node.code ?? ''} ${L(node.name, locale)}${node.kind === 'locked' ? ` (${L(ui.building, locale)})` : ''}`"
          :title="node.kind === 'locked' ? L(ui.building, locale) : undefined"
          @click="map.walkTo(node.id, map.here.value === node.id)"
          @dblclick="map.open(node.id, L(ui.building, locale))"
        >
          <span class="wm-node-tile" aria-hidden="true">
            <svg v-if="node.kind === 'locked'" class="wm-lock" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M5 3h6v1H5zM4 4h1v3H4zM11 4h1v3h-1zM3 7h10v7H3z" fill="currentColor" /></svg>
            <template v-else>{{ node.code ?? (node.kind === 'raid' ? '⚔' : '!') }}</template>
          </span>
          <span class="wm-node-name">{{ L(node.name, locale) }}</span>
        </button>

        <!-- The walker. -->
        <svg class="wm-walker" :class="{ 'is-still': still }" viewBox="0 0 10 14" shape-rendering="crispEdges" aria-hidden="true" :style="{ left: `${(map.walker.value.x / 800) * 100}%`, top: `${(map.walker.value.y / 240) * 100}%` }">
          <rect x="3" y="0" width="4" height="4" fill="#ece8ff" /><rect x="2" y="0" width="6" height="2" fill="#f4f4f4" />
          <rect x="2" y="4" width="6" height="5" fill="#d8443a" /><rect x="2" y="9" width="2" height="4" fill="#2b2b3a" /><rect x="6" y="9" width="2" height="4" fill="#2b2b3a" />
        </svg>

        <MapSheet v-if="map.sheet.value" :kind="map.sheet.value" :locale="locale" @close="map.sheet.value = null" />
        <p v-if="map.toast.value" class="wm-toast" role="status">{{ map.toast.value }}</p>
      </div>
    </div>
    <p class="wm-help">
      <span>{{ L(ui.controls, locale) }}</span>
      <span>{{ L(ui.hidden, locale) }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { edges, nodes, ui, type Edge } from './data'
import { useWorldMap, type Pos } from './useWorldMap'
import MapSheet from './MapSheet.vue'

const props = defineProps<{ locale: 'en' | 'zh'; still: boolean }>()

/** A long scroll: world 1 on the left, world 2 on the right; upper and lower lanes. */
const pos: Pos = {
  board: { x: 42, y: 122 },
  shimmer: { x: 110, y: 122 },
  raid: { x: 162, y: 70 },
  steam: { x: 300, y: 122 },
  rta: { x: 300, y: 200 },
  exchange: { x: 620, y: 122 },
  magnetwin: { x: 640, y: 200 }
}
const map = useWorldMap(pos, () => props.still)
const plainEdges = edges.filter((e) => !e.leads)
const leadEdges = edges.filter((e) => e.leads)
const lead = ref('')
const scrollEl = ref<HTMLElement | null>(null)
// The scroll follows the walker, as a side-scroller's camera would.
watch(() => map.walker.value.x, async (x) => {
  await nextTick()
  const el = scrollEl.value
  if (!el) return
  const px = (x / 800) * el.scrollWidth
  el.scrollTo({ left: Math.max(0, px - el.clientWidth / 2), behavior: props.still ? 'auto' : 'smooth' })
})
const mid = (e: Edge) => ({ left: `${((pos[e.a].x + pos[e.b].x) / 2 / 800) * 100}%`, top: `${((pos[e.a].y + pos[e.b].y) / 2 / 240) * 100}%` })
</script>

<style scoped>
.wm { color: #f1eee4; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; outline-offset: 4px; }
.wm p { margin: 0; }
.wm-scroll { overflow-x: auto; }
.wm-board { position: relative; min-width: 1100px; aspect-ratio: 800 / 240; border: 3px solid #0b1424; }
.wm-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
.wm-leads { pointer-events: none; }
.wm-hit { pointer-events: stroke; cursor: help; }
.wm-why { position: absolute; z-index: 2; width: 28px; height: 28px; transform: translate(-50%, -50%); color: #1d3b63; border: 2px solid #1d3b63; background: #f4cb52; font: inherit; font-weight: 900; cursor: help; }
.wm-tip { position: absolute; z-index: 4; width: 220px; transform: translate(-50%, calc(-100% - 20px)); padding: 8px 10px; color: #1a1f33; background: #fff6dc; border: 2px solid #1a1f33; font-size: 0.85rem; line-height: 1.45; }
.wm-draft { color: #8a6a3a; font-size: 0.75rem; }
.wm-world { position: absolute; padding: 2px 8px; color: #1a1f33; background: rgba(255, 246, 220, 0.9); font-size: 0.85rem; font-weight: 700; }
.wm-node {
  position: absolute;
  z-index: 1;
  transform: translate(-50%, -50%);
  display: grid;
  justify-items: center;
  gap: 2px;
  padding: 0;
  color: inherit;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}
.wm-node-tile {
  min-width: 34px;
  height: 34px;
  padding: 0 4px;
  display: grid;
  place-items: center;
  color: #1a1f33;
  background: #f4cb52;
  border: 3px solid #1a1f33;
  box-shadow: 0 3px 0 #1a1f33;
  font-weight: 800;
  font-size: 0.85rem;
}
.wm-lock { width: 16px; height: 16px; }
.wm-node.is-locked .wm-node-tile { color: #ddd; background: #5a5d68; }
.wm-node.is-raid .wm-node-tile { background: #c9b6ff; }
.wm-node.is-quest .wm-node-tile { background: #e9dcb8; }
.wm-node.is-here .wm-node-tile { outline: 3px solid #fff; outline-offset: 2px; }
.wm-node-name { padding: 0 5px; color: #fff; background: rgba(10, 16, 30, 0.75); font-size: 0.78rem; white-space: nowrap; }
.wm-node:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }
.wm-walker { position: absolute; z-index: 3; width: 2.2%; transform: translate(-50%, -160%); transition: left 260ms linear, top 260ms linear; pointer-events: none; image-rendering: pixelated; }
.wm-walker.is-still { transition: none; }
.wm-toast { position: absolute; left: 50%; bottom: 12px; z-index: 6; transform: translateX(-50%); padding: 6px 14px; color: #1a1f33; background: #fff6dc; border: 2px solid #1a1f33; font-weight: 700; }
.wm-help { margin-top: 8px !important; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; color: #9ca2c2; font-size: 0.82rem; }
@media (prefers-reduced-motion: reduce) {
  .wm-walker { transition: none; }
}
</style>
