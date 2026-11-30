<template>
  <!-- One VII image box (square, image-native coordinates). With `layers`: building + characters, each its own layer. -->
  <span class="vi" :class="{ 'is-still': still, 'is-jump': jump }">
    <img class="vi-building" :src="art.layers?.building ?? art.src" alt="" decoding="async" :style="imgStyle" />

    <!-- Magnetwin: field lines drawn here, not in the image, so they stay whole at any size. -->
    <svg v-if="art.field" class="vi-field" :viewBox="`0 0 ${art.size} ${art.size}`" aria-hidden="true">
      <defs>
        <linearGradient :id="gid" gradientUnits="userSpaceOnUse" :x1="art.field.from.x" :y1="0" :x2="art.field.to.x" :y2="0">
          <stop offset="0" stop-color="#ff2a2a" />
          <stop offset="0.5" stop-color="#9a3cff" />
          <stop offset="1" stop-color="#2f6bff" />
        </linearGradient>
      </defs>
      <path v-for="(d, i) in arcs" :key="i" :d="d" fill="none" :stroke="`url(#${gid})`" stroke-width="5" stroke-linecap="round" />
      <path v-for="(d, i) in arcs" :key="`f${i}`" class="vi-flow" :d="d" pathLength="100" :style="{ animationDelay: `${-i * 0.7}s` }" />
    </svg>

    <template v-if="art.layers">
      <span v-for="(c, i) in art.layers.chars" :key="c.src" class="vi-char-hop" :style="charBox(c)">
        <img class="vi-char" :src="blinking[i] && c.blink ? c.blink : c.src" alt="" decoding="async" :style="breath[i]" />
      </span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import type { ViiArt, ViiChar } from '@/data/v3/themes'

/**
 * VII icon. Until the characters are cut out it is the whole image, static. With `art.layers` the characters breathe
 * from their feet (each on its own random period and phase, so an archer and her dog never breathe in step), blink
 * every 4–7 s, and hop when the icon is hovered. `still` (skip cinematics) or reduced motion turns movement off;
 * blinking stays off too.
 */
const props = withDefaults(defineProps<{ art: ViiArt; still?: boolean; jump?: boolean; imgStyle?: Record<string, string | undefined> }>(), {
  still: false,
  jump: false,
  imgStyle: () => ({})
})

const pct = (v: number) => `${((v / props.art.size) * 100).toFixed(3)}%`
const charBox = (c: ViiChar) => ({ left: pct(c.x), top: pct(c.y), '--char-w': String((c.w / props.art.size) * 100) })

const chars = props.art.layers?.chars ?? []
const breath = chars.map(() => {
  const period = 3 + Math.random() * 0.6
  return { animationDuration: `${period.toFixed(2)}s`, animationDelay: `${(-Math.random() * period).toFixed(2)}s` }
})

/* Blinking: each character on its own random 4–7 s timer, eyes shut for 120 ms. */
const blinking = reactive(chars.map(() => false))
const timers: number[] = []
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
function schedule(i: number) {
  timers[i] = window.setTimeout(() => {
    if (!props.still) {
      blinking[i] = true
      window.setTimeout(() => { blinking[i] = false }, 120)
    }
    schedule(i)
  }, 4000 + Math.random() * 3000)
}
onMounted(() => { if (!reduced) chars.forEach((c, i) => c.blink && schedule(i)) })
onBeforeUnmount(() => timers.forEach((t) => window.clearTimeout(t)))

/* Field lines: arcs between the stars, some bowing up, some down. */
const gid = `vi-field-${Math.random().toString(36).slice(2, 8)}`
const arcs = computed(() => {
  const f = props.art.field
  if (!f) return []
  const mx = (f.from.x + f.to.x) / 2
  return [-150, -100, -55, -15, 30, 75].map((dy) => `M${f.from.x} ${f.from.y} Q${mx} ${f.from.y + dy * 2} ${f.to.x} ${f.to.y}`)
})
</script>

<style scoped>
.vi { position: relative; display: block; width: 100%; aspect-ratio: 1; container-type: inline-size; }
.vi-building { display: block; width: 100%; max-width: none; height: auto; image-rendering: pixelated; }
.vi-field { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
/* A short bright dash travelling along each line, about 4 s per pass. */
.vi-flow { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-dasharray: 3 97; animation: vi-flow 4s linear infinite; opacity: 0.85; }
@keyframes vi-flow { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }

/* Zero-size anchor at the feet; the character hangs up and to both sides from it. */
.vi-char-hop { position: absolute; width: 0; height: 0; }
.vi-char {
  position: absolute;
  left: 0;
  bottom: 0;
  width: calc(var(--char-w) * 1cqw);
  max-width: none;
  transform: translateX(-50%);
  transform-origin: 50% 100%;
  image-rendering: pixelated;
  animation-name: vi-breathe;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
}
@keyframes vi-breathe {
  from { transform: translateX(-50%) scale(1, 1); }
  to { transform: translateX(-50%) scale(0.99, 1.025); }
}
.vi:hover .vi-char-hop { animation: vi-hop 420ms ease-out; }
@keyframes vi-hop {
  0% { transform: none; }
  40% { transform: translateY(-4px); }
  75% { transform: translateY(0) scale(1.04, 0.95); }
  100% { transform: none; }
}
/* Lobby "enter": the characters leap up and shrink into the building. */
.vi.is-jump .vi-char-hop { animation: vi-jump 460ms steps(8, end) forwards; }
@keyframes vi-jump {
  0% { transform: none; }
  15% { transform: translateY(2%) scale(1.08, 0.86); }
  55% { transform: translateY(-6cqw); }
  100% { transform: translateY(-4cqw) scale(0.2); opacity: 0; }
}
.vi.is-still .vi-char,
.vi.is-still:hover .vi-char-hop,
.vi.is-still .vi-flow { animation: none; }
.vi.is-still .vi-flow { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .vi-char,
  .vi:hover .vi-char-hop,
  .vi.is-jump .vi-char-hop { animation: none; }
  .vi-flow { animation: none; opacity: 0; }
}
</style>
