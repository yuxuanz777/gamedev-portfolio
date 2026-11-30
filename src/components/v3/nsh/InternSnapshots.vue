<template>
  <section class="is" aria-labelledby="is-title" data-debug="nshLife">
    <h2 id="is-title">{{ L(nshLife.title, locale) }}</h2>
    <!-- Instant photos pinned to the wall: each a little crooked, straightening up under the pointer. -->
    <ul class="is-wall">
      <li v-for="(photo, index) in nshLife.photos" :key="photo.id" class="is-item" :class="`is-item--${photo.id}`" :style="{ '--tilt': `${photo.tilt}deg` }">
        <button ref="cardEls" type="button" class="is-card" :aria-label="`${L(photo.caption, locale)} · ${L(nshLife.open, locale)}`" @click="open(index)">
          <span class="is-pin" aria-hidden="true"></span>
          <img :src="photo.src" :alt="L(photo.alt, locale)" :width="photo.w" :height="photo.h" loading="lazy" decoding="async" />
          <span class="is-caption" :lang="locale === 'zh' ? 'zh-CN' : 'en'">{{ L(photo.caption, locale) }}</span>
        </button>
      </li>
    </ul>

    <Teleport to="body">
      <div v-if="current !== null" class="is-box" :class="{ 'is-still': still }" role="dialog" aria-modal="true" :aria-label="L(nshLife.title, locale)" @click.self="close">
        <figure :key="current" class="is-big">
          <img :src="shown.src" :alt="L(shown.alt, locale)" :width="shown.w" :height="shown.h" />
          <figcaption :lang="locale === 'zh' ? 'zh-CN' : 'en'">{{ L(shown.caption, locale) }}</figcaption>
        </figure>
        <button ref="closeEl" type="button" class="is-btn is-close" :aria-label="L(nshLife.close, locale)" @click="close">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
        <button type="button" class="is-btn is-prev" :aria-label="L(nshLife.prev, locale)" @click="step(-1)">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
        </button>
        <button type="button" class="is-btn is-next" :aria-label="L(nshLife.next, locale)" @click="step(1)">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
        </button>
        <p class="is-count" aria-live="polite">{{ current + 1 }} / {{ nshLife.photos.length }} <span class="is-keys">· {{ L(nshLife.keys, locale) }}</span></p>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { nshLife } from '@/data/v3/nshLife'

const props = defineProps<{ locale: 'en' | 'zh'; still: boolean }>()
const still = computed(() => props.still || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false))

const current = ref<number | null>(null)
const shown = computed(() => nshLife.photos[current.value ?? 0])
const cardEls = ref<HTMLButtonElement[]>([])
const closeEl = ref<HTMLButtonElement | null>(null)

async function open(index: number) {
  current.value = index
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKey, true)
  await nextTick()
  closeEl.value?.focus()
}

function close() {
  const back = current.value
  current.value = null
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey, true)
  if (back !== null) cardEls.value[back]?.focus()
}

function step(by: number) {
  if (current.value === null) return
  const n = nshLife.photos.length
  current.value = (current.value + by + n) % n
}

/** Capture phase, so Esc closes the photo instead of leaving the level, and the arrows don't reach the page. */
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
  else if (event.key === 'ArrowLeft') step(-1)
  else if (event.key === 'ArrowRight') step(1)
  else if (event.key === 'Tab') {
    // Keep focus inside the dialog.
    const items = [...document.querySelectorAll<HTMLElement>('.is-box button')]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const next = items[(at + (event.shiftKey ? -1 : 1) + items.length) % items.length]
    next?.focus()
  } else return
  event.preventDefault()
  event.stopPropagation()
}

/** The handwriting faces are only wanted here, so they load with this section instead of on every page. */
const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Long+Cang&display=swap'
onMounted(() => {
  if (document.querySelector(`link[href="${FONT_HREF}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = FONT_HREF
  document.head.appendChild(link)
})
onBeforeUnmount(() => {
  if (current.value !== null) close()
})
</script>

<style scoped>
.is,
.is-box {
  --paper: #f1e9d6;
  --paper-edge: #e2d6ba;
  --ink: #2c2a24;
  --pin: #c8452f;
}
.is { margin: 56px 0 8px; }
.is h2 { margin: 0 0 28px; }

/* Desktop: three staggered columns; the New World billboard takes two of them, the West Lake pair stands tall. */
.is-wall { list-style: none; margin: 0; padding: 8px 4px 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 44px 34px; align-items: start; }
.is-item--new-world { grid-column: 1 / span 2; }
.is-item--fingerprint { margin-top: 40px; width: 92%; justify-self: center; }
.is-item--west-lake { margin-top: 6px; }
.is-item--jianghu { margin-top: 40px; }
.is-item--rain { margin-top: 14px; }
.is-item--welcome-kit { margin-top: -18px; }
.is-item--diablo { grid-column: 2 / span 2; width: 78%; justify-self: center; margin-top: 30px; }

.is-card {
  position: relative;
  display: block;
  width: 100%;
  padding: 12px 12px 0;
  border: 0;
  border-radius: 1px;
  color: var(--ink);
  text-align: center;
  cursor: zoom-in;
  /* Rice paper: warm off-white, faint fibres, a slightly darker rim. */
  background:
    radial-gradient(ellipse at 20% 15%, rgba(255, 255, 255, 0.55), transparent 55%),
    repeating-linear-gradient(103deg, rgba(120, 96, 54, 0.035) 0 1px, transparent 1px 7px),
    var(--paper);
  box-shadow: inset 0 0 0 1px var(--paper-edge), 0 2px 2px rgba(0, 0, 0, 0.25), 0 14px 26px -10px rgba(0, 0, 0, 0.6);
  transform: rotate(var(--tilt));
  transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 220ms ease-out;
}
.is-card:hover,
.is-card:focus-visible {
  z-index: 2;
  transform: rotate(0deg) scale(1.03);
  box-shadow: inset 0 0 0 1px var(--paper-edge), 0 4px 4px rgba(0, 0, 0, 0.25), 0 24px 40px -12px rgba(0, 0, 0, 0.7);
}
.is-card:focus-visible { outline: 3px solid var(--accent); outline-offset: 6px; }
.is-card img { display: block; width: 100%; height: auto; background: #20302c; }
.is-caption {
  display: block;
  padding: 10px 6px 14px;
  font-family: "Caveat", "Long Cang", cursive;
  font-size: 1.32rem;
  font-weight: 500;
  line-height: 1.2;
  text-wrap: balance;
  line-break: strict;
}
.is-caption:lang(zh-CN) { font-family: "Long Cang", "Caveat", cursive; font-size: 1.3rem; }

/* A cinnabar push pin at the top edge. */
.is-pin {
  position: absolute;
  top: -7px;
  left: 50%;
  width: 16px;
  height: 16px;
  margin-left: -8px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f28b73 0 18%, var(--pin) 45%, #7d2214 100%);
  box-shadow: 1px 3px 3px rgba(0, 0, 0, 0.45);
}

/* Big view */
.is-box {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 56px 72px 64px;
  background: rgba(7, 16, 14, 0.95);
}
.is-big {
  margin: 0;
  padding: 14px 14px 0;
  max-width: min(1100px, 100%);
  background: var(--paper);
  color: var(--ink);
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.8);
  animation: is-in 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.is-still .is-big { animation: none; }
@keyframes is-in { from { opacity: 0; transform: scale(0.96) rotate(-1deg); } }
.is-big img { display: block; width: auto; height: auto; max-width: 100%; max-height: calc(100vh - 220px); margin: 0 auto; }
.is-big figcaption { padding: 12px 8px 16px; text-align: center; font-family: "Caveat", "Long Cang", cursive; font-size: 1.6rem; font-weight: 500; line-height: 1.2; text-wrap: balance; line-break: strict; }
.is-big figcaption:lang(zh-CN) { font-family: "Long Cang", "Caveat", cursive; font-size: 1.55rem; }
.is-btn {
  position: absolute;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 1px solid rgba(241, 233, 214, 0.35);
  border-radius: 50%;
  color: var(--paper);
  background: rgba(15, 31, 29, 0.7);
  cursor: pointer;
}
.is-btn:hover { border-color: var(--paper); background: rgba(79, 193, 166, 0.25); }
.is-btn:focus-visible { outline: 3px solid #4fc1a6; outline-offset: 2px; }
.is-btn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.is-close { top: 14px; right: 14px; }
.is-prev { left: 14px; top: 50%; margin-top: -24px; }
.is-next { right: 14px; top: 50%; margin-top: -24px; }
.is-count { position: absolute; left: 0; right: 0; bottom: 18px; margin: 0; text-align: center; color: #c9d6cf; font-size: 0.88rem; font-variant-numeric: tabular-nums; }

/* Tablet: two columns. */
@media (max-width: 960px) {
  .is-wall { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px 26px; }
  .is-item--new-world { grid-column: 1 / span 2; }
  .is-item--diablo { grid-column: 1 / span 2; width: 70%; }
  .is-item--welcome-kit { margin-top: 0; }
}
/* Phone: one column, the first photo still leads. */
@media (max-width: 640px) {
  .is-wall { grid-template-columns: minmax(0, 1fr); gap: 34px; padding: 8px 10px 0; }
  .is-wall > .is-item { grid-column: auto; width: 100%; margin-top: 0; justify-self: stretch; }
  .is-item:not(.is-item--new-world) { width: 88%; justify-self: center; }
  .is-item--fingerprint { width: 72% !important; }
  .is-box { padding: 60px 12px 120px; }
  .is-prev, .is-next { top: auto; bottom: 52px; margin-top: 0; }
  .is-prev { left: calc(50% - 64px); }
  .is-next { right: calc(50% - 64px); }
  .is-big { padding: 10px 10px 0; }
  .is-big img { max-height: calc(100vh - 260px); }
  .is-big figcaption { font-size: 1.35rem; }
  .is-keys { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .is-card { transition: none; }
}
</style>
