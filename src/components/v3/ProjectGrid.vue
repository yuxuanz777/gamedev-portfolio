<template>
  <div class="pg" :class="{ 'is-still': still }">
    <!--
      P14 §2: the lobby as a portfolio. Three sections with plain headings; each card reads thumbnail → project name →
      role + one contribution → tags. The game layer stays but sits underneath: the level code, the "new / cleared"
      marker and the badge count are small, in the corner and in the pixel font. P14c: the marker and the badge count are
      off the cards (progress lives in the Ability codex); only the level code stays.
      Interaction is the strip's (P10): a mouse hovering a card selects it (80 ms debounce), a click goes in with the
      transition; keyboard focus selects; touch: one tap goes straight in when the selection panel is hidden (phones),
      otherwise first tap selects and the second goes in. Every card is a real link, so it also opens in a new tab.
    -->
    <section v-for="sec in sections" :key="sec.id" class="pg-sec" :class="`is-${sec.id}`" :aria-labelledby="`pg-${sec.id}`">
      <header class="pg-head">
        <h2 :id="`pg-${sec.id}`">{{ L(sec.title, locale) }}</h2>
        <p>{{ L(sec.sub, locale) }}</p>
      </header>
      <ul class="pg-grid">
        <li v-for="id in sec.ids" :key="id" class="pg-cell">
          <a
            :ref="(el) => setCard(id, el as HTMLElement | null)"
            class="pg-card"
            :class="{ 'is-active': sel === id, 'is-board': id === 'board' }"
            :style="id !== 'board' ? { '--world': themes[id].page.accent, '--world-bg': themes[id].page.bg } : undefined"
            :href="hrefOf(id)"
            :aria-current="sel === id ? 'true' : undefined"
            @pointerdown="pointer = $event.pointerType"
            @pointerenter="onHover(id, $event)"
            @pointerleave="onUnhover(id)"
            @focus="onFocus(id)"
            @click.prevent="onClick(id)"
          >
            <!-- Side quests: a small notice board, then the same text layout as a project. -->
            <template v-if="id === 'board'">
              <span class="pg-thumb pg-board" aria-hidden="true">
                <span class="pg-note"><span class="pg-pin"></span></span>
                <span class="pg-note is-2"><span class="pg-pin"></span></span>
                <span class="pg-note is-3"><span class="pg-pin"></span></span>
              </span>
              <span class="pg-text">
                <span class="pg-name">{{ L(lc.boardName, locale) }}</span>
                <span class="pg-role">{{ L(lc.boardText, locale) }}</span>
                <span class="pg-tags"><span>{{ L(lc.boardSub, locale) }}</span></span>
              </span>
            </template>
            <template v-else>
              <span class="pg-thumb" aria-hidden="true">
                <img v-if="thumbOf(id)" :src="thumbOf(id)!" alt="" loading="lazy" :class="{ 'is-vii': isVii(id) }" :style="thumbPos[id] ? { objectPosition: thumbPos[id] } : undefined" />
                <span class="pg-code">{{ caseOf(id)!.level }}</span>
              </span>
              <span class="pg-text">
                <span class="pg-name">{{ L(caseOf(id)!.hero.title, locale) }}</span>
                <span class="pg-role"><b>{{ roleOf(id).role }}</b><template v-if="roleOf(id).what"> · {{ roleOf(id).what }}</template></span>
                <span class="pg-tags">
                  <span v-for="(tag, i) in projects[id].tags" :key="i">{{ L(tag, locale) }}</span>
                  <span class="pg-status" :class="`is-${projects[id].status.kind}`">{{ L(projects[id].status.label, locale) }}</span>
                </span>
              </span>
            </template>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { caseOf, L, levelPath, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { projects, sections } from '@/data/v3/roles'
import { stripOrder, type RouteId } from '@/data/v3/lobbyMap'
import { lc } from '@/data/v3/lobbyCopy'

const props = defineProps<{
  locale: 'en' | 'zh'
  sel: RouteId
  still: boolean
  /** Phones: no selection panel, so a tap goes straight in. */
  tapEnters: boolean
  statusLabel: (id: WorldId) => string
}>()
const emit = defineEmits<{ select: [id: RouteId]; enter: [id: RouteId] }>()

const cards = new Map<RouteId, HTMLElement>()
const setCard = (id: RouteId, el: HTMLElement | null) => { if (el) cards.set(id, el); else cards.delete(id) }
const hrefOf = (id: RouteId) => (id === 'board' ? '/side-quests' : levelPath(id as WorldId))
/** Pages without a key-art image get a real screenshot rather than the VII. */
const thumbs: Partial<Record<WorldId, string>> = {
  nsh: '/img/nsh/life/01-new-world-billboard.webp',
  mage: '/img/projects/mage/title-screen.webp'
}
/**
 * P14c: where a 16:9 cover is cropped to the phone card's 4:3. The Dreamcatchers cover spans x 290–1490 of 1600 (the
 * monster, the two players and the logo): 290 / (1600 − 1200) ≈ 73% keeps the whole word DREAMCATCHERS.
 */
const thumbPos: Partial<Record<WorldId, string>> = { dreamcatcher: '73% 50%' }
const isVii = (id: WorldId) => !thumbs[id] && !caseOf(id)?.hero.media
function thumbOf(id: WorldId) {
  if (thumbs[id]) return thumbs[id]!
  const media = caseOf(id)?.hero.media
  if (media?.kind === 'image' && media.src) return media.src
  if (media?.poster) return media.poster
  return themes[id].vii?.src ?? null
}
/** "Role · contribution": the role part is set bold. */
function roleOf(id: WorldId) {
  const text = L(projects[id].card, props.locale)
  const at = text.indexOf(' · ')
  return at < 0 ? { role: text, what: '' } : { role: text.slice(0, at), what: text.slice(at + 3) }
}

/* ---------- Hover selects (mouse / pen), click enters ---------- */
let hoverTimer = 0
let hoverId: RouteId | null = null
let pointer = 'mouse'
function onHover(id: RouteId, event: PointerEvent) {
  if (event.pointerType === 'touch') return
  hoverId = id
  window.clearTimeout(hoverTimer)
  hoverTimer = window.setTimeout(() => {
    if (hoverId === id && props.sel !== id) emit('select', id)
  }, 80)
}
function onUnhover(id: RouteId) { if (hoverId === id) hoverId = null }
function onFocus(id: RouteId) { if (props.sel !== id) emit('select', id) }
function onClick(id: RouteId) {
  window.clearTimeout(hoverTimer)
  const touch = pointer === 'touch'
  pointer = 'mouse'
  if (!touch || props.tapEnters || props.sel === id) emit('enter', id)
  else emit('select', id)
}

/* ---------- Keyboard: ←/→ walk the order, ↑/↓ go to the nearest card above or below ---------- */
function move(dir: -1 | 1, vertical = false) {
  const here = cards.get(props.sel)
  let next: RouteId | undefined
  if (vertical && here) {
    const r = here.getBoundingClientRect()
    const cx = r.left + r.width / 2
    let best = Infinity
    for (const [id, el] of cards) {
      const o = el.getBoundingClientRect()
      const dy = (o.top - r.top) * dir
      if (dy < 8) continue
      const score = dy * 2 + Math.abs(o.left + o.width / 2 - cx)
      if (score < best) { best = score; next = id }
    }
  }
  if (!next) {
    const i = stripOrder.indexOf(props.sel)
    next = stripOrder[Math.min(stripOrder.length - 1, Math.max(0, i + dir))]
  }
  if (!next || next === props.sel) return
  emit('select', next)
  const el = cards.get(next)
  el?.focus({ preventScroll: true })
  el?.scrollIntoView({ block: 'nearest', behavior: props.still ? 'auto' : 'smooth' })
}
/** Where the enter wipe starts: the centre of the card. */
function originOf(id: RouteId) {
  const r = cards.get(id)?.getBoundingClientRect()
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined
}
defineExpose({
  move,
  originOf,
  poke: () => undefined,
  focusSel: () => {
    const el = cards.get(props.sel)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'nearest' })
  }
})
</script>

<style scoped>
.pg { display: grid; gap: 30px; font-family: Barlow, "Noto Sans SC", sans-serif; }
.pg-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 14px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid rgba(156, 162, 194, 0.22); }
.pg-head h2 { margin: 0; font: 700 1.45rem/1.15 Barlow, "Noto Sans SC", sans-serif; color: var(--moon, #f1eee4); letter-spacing: 0.01em; }
.pg-head p { margin: 0; color: var(--haze, #9ca2c2); font-size: 0.92rem; }

.pg-grid { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.pg-cell { display: grid; min-width: 0; }

.pg-card {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
  color: var(--moon, #f1eee4);
  text-decoration: none;
  background: #1d2240;
  border: 1px solid rgba(156, 162, 194, 0.22);
  border-radius: 4px;
  overflow: hidden;
  transition: transform 140ms ease-out, border-color 140ms ease-out, box-shadow 140ms ease-out;
}
.pg-card:hover, .pg-card.is-active { border-color: var(--cursor, #f4cb52); }
/* The selection keeps the lobby's gold corner brackets, the one game cue on the card. */
.pg-card.is-active { box-shadow: 0 0 0 2px var(--cursor, #f4cb52), 0 14px 28px -14px rgba(0, 0, 0, 0.8); transform: translateY(-2px); }
.pg-card:focus-visible { outline: 3px solid var(--cursor, #f4cb52); outline-offset: 3px; }

.pg-thumb { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--world-bg, #171b30); border-bottom: 2px solid var(--world, #9ca2c2); }
.pg-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.pg-thumb img.is-vii { object-fit: contain; padding: 6% 18%; }
.pg-code { position: absolute; left: 8px; top: 8px; padding: 1px 6px; color: var(--cursor, #f4cb52); background: rgba(13, 15, 28, 0.82); font: 600 0.8rem/1.4 "Chakra Petch", sans-serif; font-variant-numeric: tabular-nums; }

.pg-text { display: grid; align-content: start; gap: 6px; padding: 10px 12px 12px; }
.pg-name { font-size: 1.12rem; font-weight: 700; line-height: 1.2; }
.pg-role { color: #dcd9d0; font-size: 0.92rem; font-weight: 500; line-height: 1.38; }
.pg-role b { color: var(--cursor, #f4cb52); font-weight: 700; }
.pg-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.pg-tags > span { padding: 1px 6px; color: var(--haze, #9ca2c2); border: 1px solid rgba(156, 162, 194, 0.3); border-radius: 2px; font-size: 0.78rem; line-height: 1.45; white-space: nowrap; }
.pg-tags > .pg-status { color: #171b30; border-color: var(--cleared, #7fe0a0); background: var(--cleared, #7fe0a0); font-weight: 700; }
.pg-tags > .pg-status.is-dev { color: var(--cursor, #f4cb52); border-color: var(--cursor, #f4cb52); background: none; }
.pg-tags > .pg-status.is-jam { color: #171b30; border-color: #9fc4ff; background: #9fc4ff; }

/* Side quests: a cork board with three pinned notes. */
.pg-board { background: repeating-linear-gradient(90deg, #8a5a2b 0 3px, #7c5026 3px 9px); border-bottom-color: #e2bd72; }
.pg-note { position: absolute; left: 18%; top: 22%; width: 26%; height: 52%; background: #e9dcb8; box-shadow: 2px 3px 0 rgba(0, 0, 0, 0.35); transform: rotate(-4deg); }
.pg-note.is-2 { left: 42%; top: 16%; transform: rotate(3deg); background: #f1e6c8; }
.pg-note.is-3 { left: 64%; top: 26%; width: 22%; height: 44%; transform: rotate(-2deg); background: #dfe6c8; }
.pg-pin { position: absolute; left: 50%; top: -5px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: #c8452f; }
.pg-card.is-board .pg-role { color: var(--haze, #9ca2c2); }
.pg-sec.is-side .pg-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }

@media (max-width: 1100px) {
  .pg-grid, .pg-sec.is-side .pg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
/* Phones: one column, thumbnail beside the text so every role line is readable without scrolling far. */
@media (max-width: 640px) {
  .pg { gap: 24px; }
  .pg-head h2 { font-size: 1.25rem; }
  .pg-grid, .pg-sec.is-side .pg-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .pg-card { grid-template-rows: none; grid-template-columns: 36% minmax(0, 1fr); }
  .pg-thumb { align-self: start; aspect-ratio: 4 / 3; border-bottom: 0; border-right: 2px solid var(--world, #9ca2c2); }
  .pg-text { padding: 9px 10px 10px; gap: 5px; }
  .pg-name { font-size: 1.02rem; }
  .pg-role { font-size: 0.86rem; }
  .pg-tags > span { font-size: 0.75rem; }
  .pg-card.is-active { transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .pg-card { transition: none; }
  .pg-card.is-active { transform: none; }
}
</style>
