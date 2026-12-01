<template>
  <!--
    The lobby's card strip: one row. When it doesn't fit it scrolls sideways (wheel, arrows, ←/→), with fades and arrow
    buttons at the ends; the selected card always scrolls into view. Click selects, a second click (or double click)
    goes in. P10: a mouse hovering a card selects it (80 ms debounce, so sweeping across the row doesn't flicker) and a
    click goes straight in; touch keeps "first tap selects, second tap enters". Phones: a grid, scrolling with the page.
  -->
  <div class="ls" :class="{ 'is-still': still, 'can-left': canLeft, 'can-right': canRight }">
    <button type="button" class="ls-arrow ls-arrow--l" :aria-label="L(lc.scrollLeft, locale)" :disabled="!canLeft" tabindex="-1" @click="page(-1)">◀</button>
    <div ref="trackEl" class="ls-track" role="radiogroup" :aria-label="label" data-debug="levels" @scroll="onScroll" @wheel="onWheel" @keydown="onKey">
      <button
        v-for="id in ids"
        :key="id"
        :ref="(el) => setCard(id, el as HTMLElement | null)"
        type="button"
        role="radio"
        class="ls-card"
        :class="cardClass(id)"
        :style="id in themes ? { '--world': themes[id as WorldId].stage.light } : undefined"
        :aria-checked="sel === id"
        :aria-label="ariaOf(id)"
        :tabindex="sel === id ? 0 : -1"
        @pointerdown="setPointer($event)"
        @pointerenter="onHover(id, $event)"
        @pointerleave="onUnhover(id)"
        @click="onClick(id)"
      >
        <!-- Co-op raid: a portal door. Sealed (dim, padlock) until found in the profile. -->
        <template v-if="id === 'coop'">
          <span class="ls-portal" aria-hidden="true">
            <svg class="ls-team" viewBox="0 0 22 12" shape-rendering="crispEdges">
              <path d="M3 0h3v3H3zM9.5 0h3v3h-3zM16 0h3v3h-3z" fill="currentColor" />
              <path d="M2 4h5v5H6v3H5V9H4v3H3V9H2zM8.5 4h5v5h-1v3h-1V9h-1v3h-1V9h-1zM15 4h5v5h-1v3h-1V9h-1v3h-1V9h-1z" fill="currentColor" />
            </svg>
            <svg v-if="!coop" class="ls-lock" viewBox="0 0 12 14" shape-rendering="crispEdges">
              <path d="M3 6V3h1V2h1V1h2v1h1v1h1v3H8V3H7V2H5v1H4v3z" fill="#c9c2ad" />
              <path d="M1 6h10v8H1z" fill="#e2bd72" />
              <path d="M5 8h2v3H5z" fill="#3d2914" />
            </svg>
          </span>
          <span class="ls-coop-text">
            <span class="ls-coop-tag">{{ coop ? L(lc.coopWorld, locale) : '???' }}</span>
            <span class="ls-name">{{ L(lc.coopName, locale) }}</span>
            <span v-if="!coop" class="ls-meta">{{ L(lc.coopLocked, locale) }}</span>
            <span v-else class="ls-chips"><span>The Dreamcatchers</span><span>Zero Conspiracies</span></span>
          </span>
        </template>

        <!-- Side-quest board: a small wooden notice board with a pinned note. -->
        <template v-else-if="id === 'board'">
          <span class="ls-note" aria-hidden="true"><span class="ls-pin"></span></span>
          <span class="ls-name">{{ L(lc.boardName, locale) }}</span>
          <span class="ls-meta">{{ L(lc.boardSub, locale) }}</span>
        </template>

        <template v-else-if="caseOf(id)">
          <span class="ls-art" aria-hidden="true">
            <img v-if="caseOf(id)!.status !== 'hidden' && caseOf(id)!.hero.media?.kind === 'image'" :src="caseOf(id)!.hero.media!.src" alt="" loading="lazy" />
            <img v-else-if="themes[id as WorldId].vii" class="ls-vii" :src="themes[id as WorldId].vii!.src" alt="" loading="lazy" />
          </span>
          <span class="ls-top">
            <span class="ls-code">{{ caseOf(id)!.level }}</span>
            <span class="ls-status" :class="`is-${statusOf(id as WorldId)}`">{{ statusLabel(id as WorldId) }}</span>
          </span>
          <span class="ls-name">
            <span>{{ L(caseOf(id)!.hero.title, locale) }}</span>
            <span v-if="caseOf(id)!.hero.subtitle" class="ls-sub">{{ L(caseOf(id)!.hero.subtitle!, locale) }}</span>
          </span>
          <!-- P13 §3: genre and badges on their own lines; the genre may be cut short, the badge count never. -->
          <span class="ls-genre">{{ L(caseOf(id)!.genre, locale) }}</span>
          <span class="ls-badges">{{ badgesLabel }} {{ earnedIn(id as WorldId) }}/{{ badgesOf(id as WorldId).length }}</span>
        </template>
      </button>
    </div>
    <button type="button" class="ls-arrow ls-arrow--r" :aria-label="L(lc.scrollRight, locale)" :disabled="!canRight" tabindex="-1" @click="page(1)">▶</button>
    <p v-if="clue" class="ls-clue" role="status">{{ L(lc.coopClue, locale) }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { badgesOf, caseOf, L, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { stripOrder, type RouteId } from '@/data/v3/lobbyMap'
import { lc } from '@/data/v3/lobbyCopy'

const props = defineProps<{
  locale: 'en' | 'zh'
  sel: RouteId
  secret: boolean
  coop: boolean
  still: boolean
  label: string
  badgesLabel: string
  statusOf: (id: WorldId) => string
  statusLabel: (id: WorldId) => string
  earnedIn: (id: WorldId) => number
}>()
const emit = defineEmits<{ select: [id: RouteId]; enter: [id: RouteId]; locked: [] }>()

const ids = computed(() => stripOrder.filter((id) => id !== 'nsh' || props.secret))
const trackEl = ref<HTMLElement | null>(null)
const cards = new Map<RouteId, HTMLElement>()
const setCard = (id: RouteId, el: HTMLElement | null) => { if (el) cards.set(id, el); else cards.delete(id) }
const shaking = ref(false)
const clue = ref(false)
let shakeTimer = 0
let clueTimer = 0

function cardClass(id: RouteId) {
  const study = id === 'board' || id === 'coop' ? null : caseOf(id)
  return {
    [`at-${id}`]: true,
    'is-active': props.sel === id,
    'is-level': Boolean(study),
    'is-coop': id === 'coop',
    'is-open': id === 'coop' && props.coop,
    'is-board': id === 'board',
    'is-shake': id === 'coop' && shaking.value,
    'is-scaffold': study?.status === 'in-development' && id !== 'mage',
    'is-secret': study?.status === 'hidden'
  }
}
function ariaOf(id: RouteId) {
  if (id === 'coop') return `${L(lc.coopName, props.locale)}${props.coop ? '' : `, ${L(lc.coopLocked, props.locale)}`}`
  if (id === 'board') return `${L(lc.boardName, props.locale)}, ${L(lc.boardSub, props.locale)}`
  const s = caseOf(id)!
  return `${s.level} ${L(s.hero.title, props.locale)}, ${props.statusLabel(id as WorldId)}`
}

/** The sealed raid: a shake and the clue, never a way in. */
function poke() {
  window.clearTimeout(shakeTimer)
  window.clearTimeout(clueTimer)
  shaking.value = false
  requestAnimationFrame(() => {
    shaking.value = true
    shakeTimer = window.setTimeout(() => { shaking.value = false }, 420)
  })
  clue.value = true
  clueTimer = window.setTimeout(() => { clue.value = false }, 2400)
  emit('locked')
}
/* ---------- Hover selects (mouse / pen only), click enters ---------- */
const HOVER_DEBOUNCE = 80
let hoverTimer = 0
let hoverId: RouteId | null = null
/** Set when the selection came from hovering: the strip must not scroll under the pointer. */
let hoverPicked: RouteId | null = null
/** The last pointer that pressed a card: 'mouse' / 'pen' enter on click, 'touch' selects first. Keys count as mouse. */
let pointer = 'mouse'
const setPointer = (event: PointerEvent) => { pointer = event.pointerType }
function onHover(id: RouteId, event: PointerEvent) {
  if (event.pointerType === 'touch') return
  hoverId = id
  window.clearTimeout(hoverTimer)
  hoverTimer = window.setTimeout(() => {
    if (hoverId !== id || props.sel === id) return
    hoverPicked = id
    emit('select', id)
  }, HOVER_DEBOUNCE)
}
/** Leaving a card before the debounce runs out cancels it; leaving the strip keeps the last card that settled. */
function onUnhover(id: RouteId) {
  if (hoverId === id) hoverId = null
}
/**
 * Mouse / pen / keyboard: the click goes in at once. Touch: the first tap selects, a tap on the selected card goes in.
 * The sealed raid never goes in: a shake and the clue.
 */
function onClick(id: RouteId) {
  window.clearTimeout(hoverTimer)
  const touch = pointer === 'touch'
  pointer = 'mouse'
  if (id === 'coop' && !props.coop) {
    if (props.sel !== id) emit('select', id)
    poke()
    return
  }
  if (!touch || props.sel === id) emit('enter', id)
  else emit('select', id)
}

/* ---------- Scrolling ---------- */
const canLeft = ref(false)
const canRight = ref(false)
function onScroll() {
  const el = trackEl.value
  if (!el) return
  canLeft.value = el.scrollLeft > 2
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}
function page(dir: -1 | 1) {
  const el = trackEl.value
  if (!el) return
  el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: props.still ? 'auto' : 'smooth' })
}
/** A vertical wheel scrolls the strip sideways while it can still move that way; then the page gets the wheel back. */
function onWheel(event: WheelEvent) {
  const el = trackEl.value
  if (!el || el.scrollWidth <= el.clientWidth || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
  const before = el.scrollLeft
  const max = el.scrollWidth - el.clientWidth
  const next = Math.max(0, Math.min(max, before + event.deltaY))
  if (next === before) return
  event.preventDefault()
  el.scrollLeft = next
}
function reveal(id: RouteId) {
  const el = cards.get(id)
  const track = trackEl.value
  if (!el || !track || track.scrollWidth <= track.clientWidth) return
  // Keep a little of the neighbour in view past the fade.
  const pad = 56
  const left = el.offsetLeft - track.offsetLeft
  const right = left + el.offsetWidth
  let target = track.scrollLeft
  if (left - pad < track.scrollLeft) target = left - pad
  else if (right + pad > track.scrollLeft + track.clientWidth) target = right + pad - track.clientWidth
  if (target !== track.scrollLeft) track.scrollTo({ left: target, behavior: props.still ? 'auto' : 'smooth' })
}

/* ---------- Keys ---------- */
function move(dir: -1 | 1) {
  const list = ids.value
  const i = list.indexOf(props.sel)
  const next = list[Math.min(list.length - 1, Math.max(0, i + dir))]
  if (next === props.sel) return
  emit('select', next)
  nextTick(() => cards.get(next)?.focus({ preventScroll: true }))
}
function onKey(event: KeyboardEvent) {
  const dirs: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }
  if (event.key in dirs) {
    event.preventDefault()
    event.stopPropagation()
    move(dirs[event.key])
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    event.stopPropagation()
    onClick(props.sel)
  }
}

watch(() => props.sel, (id) => nextTick(() => {
  if (hoverPicked !== id) reveal(id)
  hoverPicked = null
  onScroll()
}))
watch(ids, () => nextTick(onScroll))
let ro: ResizeObserver | null = null
onMounted(() => {
  ro = new ResizeObserver(() => { onScroll(); reveal(props.sel) })
  if (trackEl.value) ro.observe(trackEl.value)
  nextTick(() => { reveal(props.sel); onScroll() })
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.clearTimeout(shakeTimer)
  window.clearTimeout(clueTimer)
  window.clearTimeout(hoverTimer)
})

/** Screen centre of a card (where the enter wipe starts). */
function originOf(id: RouteId) {
  const r = cards.get(id)?.getBoundingClientRect()
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined
}
defineExpose({ move, originOf, poke, focusSel: () => cards.get(props.sel)?.focus({ preventScroll: true }) })
</script>

<style scoped>
.ls {
  --dusk: #171b30;
  --slab: #232946;
  --moon: #f1eee4;
  --haze: #9ca2c2;
  --cursor: #f4cb52;
  --lock: #4b5276;
  --cleared: #7fe0a0;
  --gilt: #e2bd72;
  --card-w: 236px;
  --card-h: 128px;
  position: relative;
}
.ls-track {
  display: flex;
  gap: 14px;
  padding: 12px 10px 12px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.ls-track::-webkit-scrollbar { display: none; }
/* Fades at whichever end has more cards. */
.ls.can-left .ls-track { -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 64px); mask-image: linear-gradient(90deg, transparent 0, #000 64px); }
.ls.can-right .ls-track { -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 64px), transparent); mask-image: linear-gradient(90deg, #000 calc(100% - 64px), transparent); }
.ls.can-left.can-right .ls-track { -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 64px, #000 calc(100% - 64px), transparent); mask-image: linear-gradient(90deg, transparent 0, #000 64px, #000 calc(100% - 64px), transparent); }
.ls-arrow {
  position: absolute;
  top: 50%;
  z-index: 3;
  width: 36px;
  height: 52px;
  transform: translateY(-50%);
  color: var(--dusk);
  border: 2px solid var(--dusk);
  background: var(--cursor);
  font: 900 0.9rem/1 "Chakra Petch", sans-serif;
  cursor: pointer;
  box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.4);
}
.ls-arrow:disabled { opacity: 0; pointer-events: none; }
.ls-arrow--l { left: -6px; }
.ls-arrow--r { right: -6px; }

.ls-card {
  position: relative;
  flex: none;
  width: var(--card-w);
  height: var(--card-h);
  padding: 10px 12px;
  display: grid;
  grid-template-rows: auto 1fr auto auto auto;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: var(--slab);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.ls-card:hover { border-color: var(--haze); }
.ls-card > span:not(.ls-art, .ls-portal, .ls-note) { position: relative; }
.ls-art { position: absolute; inset: 0; overflow: hidden; }
.ls-art img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 5s linear; }
.ls-card:hover .ls-art img, .ls-card.is-active .ls-art img { transform: scale(1.14) translateX(-3%); }
.ls-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(14, 17, 32, 0.97) 0, rgba(14, 17, 32, 0.9) 34%, rgba(14, 17, 32, 0.45) 64%, rgba(14, 17, 32, 0) 86%); }
.ls-top { min-width: 0; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ls-code { white-space: nowrap; padding: 0 6px; color: var(--cursor); background: rgba(14, 17, 32, 0.75); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-weight: 600; font-variant-numeric: tabular-nums; }
.ls-status { min-width: 0; overflow: hidden; text-overflow: ellipsis; padding: 1px 6px; border: 2px solid currentColor; font-size: 0.7rem; font-weight: 700; line-height: 1.4; white-space: nowrap; background: rgba(14, 17, 32, 0.75); }
.ls-status.is-new { color: var(--cursor); }
.ls-status.is-visited { color: var(--haze); }
.ls-status.is-cleared { color: var(--dusk); border-color: var(--cleared); background: var(--cleared); }
.ls-status.is-hidden { color: var(--dusk); border-color: var(--gilt); background: var(--gilt); }
.ls-status.is-building { color: #fff; border-color: #d8443a; background: repeating-linear-gradient(-45deg, #d8443a 0 6px, #8a231c 6px 12px); }
.ls-name { grid-row: 3; display: flex; flex-direction: column; font-size: 1.05rem; font-weight: 700; line-height: 1.2; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7); }
.ls-sub { margin-top: 2px; font-size: 0.75rem; font-weight: 500; opacity: 0.85; }
.ls-meta { grid-row: 4; display: flex; flex-wrap: wrap; gap: 0 4px; color: var(--haze); font-size: 0.78rem; }
/* Title: at most two lines. Genre: one line, cut with an ellipsis. Badges: one line, always inside the card. */
.ls-name > span:first-child { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ls-genre { grid-row: 4; min-width: 0; overflow: hidden; color: var(--haze); font-size: 0.78rem; white-space: nowrap; text-overflow: ellipsis; }
.ls-badges { grid-row: 5; color: var(--haze); font-size: 0.78rem; white-space: nowrap; }
.ls-card.is-active { border-color: var(--world, var(--cursor)); }
.ls-card.is-scaffold { border-style: dashed; border-color: rgba(232, 232, 232, 0.5); background: #1c1c1c; }
.ls-card.is-scaffold .ls-art { background: repeating-linear-gradient(-45deg, #d8443a 0 10px, #1c1c1c 10px 20px) top / 100% 6px no-repeat, linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 16px 16px, linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 16px 16px; }
.ls-card.is-scaffold .ls-art::after { display: none; }
.ls-art .ls-vii { position: absolute; right: 4px; top: 8px; width: 52%; height: auto; object-fit: contain; opacity: 0.55; transform: none !important; }
.ls-card.at-mage { border-color: rgba(224, 178, 74, 0.6); background: linear-gradient(120deg, #2a1d14, #3a2a1c); }
.ls-card.at-mage .ls-vii { opacity: 0.85; width: 46%; }
.ls-card.is-secret { border-color: var(--gilt); background: linear-gradient(160deg, #173a34, #0f1f1d); }
.ls-card.is-secret .ls-vii { left: 0; right: 0; margin: 0 auto; top: 6px; width: auto; height: 46px; opacity: 0.95; }

/* Selection cursor: four pixel corner brackets that snap in. */
.ls-card.is-active::before,
.ls-card.is-active::after {
  content: "";
  position: absolute;
  inset: -9px;
  z-index: 2;
  border: 4px solid var(--cursor);
  pointer-events: none;
  animation: ls-cursor 120ms steps(3, end) both;
}
.ls-card.is-active::before { clip-path: polygon(0 0, 18px 0, 18px 4px, 4px 4px, 4px 18px, 0 18px, 0 0, 100% 0, 100% 18px, calc(100% - 4px) 18px, calc(100% - 4px) 4px, calc(100% - 18px) 4px, calc(100% - 18px) 0); }
.ls-card.is-active::after { clip-path: polygon(0 100%, 18px 100%, 18px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 18px), 0 calc(100% - 18px), 0 100%, 100% 100%, 100% calc(100% - 18px), calc(100% - 4px) calc(100% - 18px), calc(100% - 4px) calc(100% - 4px), calc(100% - 18px) calc(100% - 4px), calc(100% - 18px) 100%); }
@keyframes ls-cursor { from { transform: scale(1.12); opacity: 0; } to { transform: scale(1); opacity: 1; } }

/* Co-op raid: 1.75 × a level card, a glowing portal door on deep purple. */
.ls-card.is-coop {
  width: calc(var(--card-w) * 1.75);
  padding: 10px 14px 10px 10px;
  grid-template-rows: none;
  grid-template-columns: 108px minmax(0, 1fr);
  align-items: center;
  gap: 14px;
  --world: #a98bff;
  border-color: #5b3fa8;
  background: radial-gradient(ellipse 60% 120% at 18% 50%, rgba(143, 107, 216, 0.35), transparent 70%), linear-gradient(120deg, #1b1233, #2a1b4a);
}
.ls-portal {
  position: relative;
  height: 100%;
  display: grid;
  place-items: center;
  color: #e6dcff;
  background: radial-gradient(ellipse at 50% 60%, #b79bff 0, #6a4bc4 40%, #2a1b4a 78%);
  /* A stepped pixel arch. */
  clip-path: polygon(0 100%, 0 30%, 6% 30%, 6% 18%, 14% 18%, 14% 10%, 26% 10%, 26% 4%, 38% 4%, 38% 0, 62% 0, 62% 4%, 74% 4%, 74% 10%, 86% 10%, 86% 18%, 94% 18%, 94% 30%, 100% 30%, 100% 100%);
  animation: ls-glow 2.8s ease-in-out infinite alternate;
}
.ls-portal::after { content: ""; position: absolute; inset: 6px; border: 3px solid rgba(230, 220, 255, 0.85); clip-path: inherit; pointer-events: none; }
@keyframes ls-glow { from { filter: brightness(0.92); } to { filter: brightness(1.25) drop-shadow(0 0 6px #a98bff); } }
.ls-team { position: absolute; bottom: 12%; width: 62%; image-rendering: pixelated; color: #1b1233; opacity: 0.85; }
.ls-lock { position: relative; z-index: 1; width: 30px; image-rendering: pixelated; filter: drop-shadow(2px 2px 0 rgba(0, 0, 0, 0.5)); }
.ls-coop-text { display: grid; gap: 4px; align-content: center; }
.ls-coop-tag { justify-self: start; padding: 0 6px; color: #1b1233; background: #a98bff; font-size: 0.72rem; font-weight: 800; }
.ls-card.is-coop .ls-name { grid-row: auto; font-size: 1.12rem; }
.ls-card.is-coop .ls-meta { grid-row: auto; color: #c9b8f5; }
.ls-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.ls-chips span { padding: 1px 8px; color: #e6dcff; border: 2px solid #8f6bd8; background: rgba(27, 18, 51, 0.8); font-size: 0.76rem; font-weight: 700; }
/* Sealed: dimmed, no glow. */
.ls-card.is-coop:not(.is-open) .ls-portal { filter: brightness(0.45) saturate(0.35); animation: none; }
.ls-card.is-coop:not(.is-open) { border-style: dashed; border-color: #4b3a78; }
.ls-card.is-open .ls-portal { animation-duration: 2s; }
.ls-card.is-open { box-shadow: 0 0 18px rgba(169, 139, 255, 0.35); }
.ls-card.is-shake { animation: ls-shake 400ms steps(8, end); }
@keyframes ls-shake { 0%, 100% { transform: none; } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
.ls-clue { position: absolute; right: 12px; top: -26px; z-index: 4; margin: 0; padding: 4px 10px; color: #1b1233; background: #a98bff; font-size: 0.85rem; font-weight: 800; box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.4); }

/* Side-quest board: small, wood. */
.ls-card.is-board {
  width: 176px;
  padding: 10px 12px;
  grid-template-rows: 1fr auto auto;
  --world: #e2bd72;
  border-color: #3d2914;
  background: repeating-linear-gradient(0deg, #6b4520 0 9px, #5a3a1b 9px 10px), #6b4520;
  box-shadow: inset 0 0 0 3px #8a5a2b;
}
.ls-note { position: relative; justify-self: center; width: 70px; height: 46px; background: #e9dcb8; box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.35); transform: rotate(-3deg); background-image: linear-gradient(#6b4520, #6b4520), linear-gradient(#6b4520, #6b4520), linear-gradient(#6b4520, #6b4520); background-size: 44px 3px, 52px 3px, 34px 3px; background-position: 9px 14px, 9px 23px, 9px 32px; background-repeat: no-repeat; }
.ls-pin { position: absolute; left: 50%; top: -5px; width: 8px; height: 8px; transform: translateX(-50%); background: #c8452f; box-shadow: inset -2px -2px 0 rgba(0, 0, 0, 0.3); }
.ls-card.is-board .ls-name { grid-row: 2; font-size: 0.98rem; }
.ls-card.is-board .ls-meta { grid-row: 3; color: #e9dcb8; font-size: 0.74rem; }

.ls :focus-visible { outline: 2px solid var(--cursor); outline-offset: 3px; }

/* Phones: a two-column grid that scrolls with the page (the raid spans both columns). */
@media (max-width: 767px) {
  .ls-track { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); overflow: visible; padding: 10px 2px 16px; gap: 14px; -webkit-mask-image: none !important; mask-image: none !important; }
  .ls-arrow { display: none; }
  .ls-card { width: auto !important; height: auto; min-height: 150px; padding: 0; grid-template-rows: 82px auto auto auto; align-content: start; }
  /* The tag drops under the level code when the card is too narrow for both (no shrinking to unreadable). */
  .ls-top { flex-wrap: wrap; justify-content: flex-start; gap: 4px; }
  .ls-status { padding: 1px 5px; font-size: 0.75rem; }
  .ls-art { inset: 0 0 auto 0; height: 82px; }
  .ls-art::after { background: linear-gradient(to top, rgba(14, 17, 32, 0.6), rgba(14, 17, 32, 0) 60%); }
  .ls-top { grid-row: 1; align-self: start; padding: 8px 8px 0; }
  .ls-name { grid-row: 2; padding: 8px 10px 0; font-size: 0.98rem; text-shadow: none; }
  .ls-meta { grid-row: 3; padding: 2px 10px 10px; }
  .ls-genre { grid-row: 3; padding: 2px 10px 0; white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .ls-badges { grid-row: 4; padding: 0 10px 10px; }
  .ls-art .ls-vii { top: 4px; height: 74px; width: auto; }
  .ls-card.is-coop { grid-column: 1 / -1; height: 128px; padding: 10px; grid-template-columns: 96px minmax(0, 1fr); grid-template-rows: none; }
  .ls-card.is-coop .ls-name, .ls-card.is-coop .ls-meta { padding: 0; }
  .ls-card.is-board { padding: 10px; grid-template-rows: 1fr auto auto; height: 150px; }
  .ls-card.is-board .ls-name, .ls-card.is-board .ls-meta { padding: 0; }
  .ls-clue { top: auto; bottom: -18px; }
}
@media (prefers-reduced-motion: reduce) {
  .ls-art img { transition: none; }
  .ls-portal, .ls-card.is-shake, .ls-card.is-active::before, .ls-card.is-active::after { animation: none !important; }
}
.ls.is-still .ls-portal, .ls.is-still .ls-card.is-active::before, .ls.is-still .ls-card.is-active::after { animation: none; }
</style>
