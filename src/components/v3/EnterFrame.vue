<template>
  <!-- One moment (ms 0–T.END) of the enter-level transition, drawn deterministically so frames can be laid side by side. -->
  <div class="ef" :class="{ 'is-full': full }" :style="{ '--level-bg': theme.page.bg, '--accent': theme.page.accent, '--world': theme.stage.light }" :data-ms="Math.round(ms)" aria-hidden="true">
    <div class="ef-shake" :style="{ transform: `translate(${shake}px, 0)` }">
      <!-- 1. The map: the walker crouches and leaps off its stop. -->
      <div v-if="ms < WIPE_END" class="ef-map">
        <span class="ef-tile">{{ code }}</span>
        <img class="ef-walker" src="/img/brand/seven/seven-front.png" alt="" :style="{ transform: `translate(-50%, ${-hop}%) scale(${squash[0]}, ${squash[1]})` }" />
      </div>

      <!-- 3. The level: its VII builds up from the ground, row by row, each row kicking up dust. -->
      <div v-if="ms >= WIPE_END" class="ef-level">
        <div class="ef-glyph">
          <div v-if="art" class="ef-art" :style="artStyle">
            <img class="ef-building" :src="art.layers?.building ?? art.src" alt="" decoding="sync" />
          </div>
          <span v-for="d in dust" :key="d.k" class="ef-dust" :style="d.style"></span>
          <!-- 4. The walker drops onto its spot and becomes this world's character. -->
          <div v-if="ms >= FALL_START && char" class="ef-char" :style="charStyle">
            <img v-if="ms < LAND" class="ef-char-img" src="/img/brand/seven/seven-front.png" alt="" />
            <img v-else class="ef-char-img" :src="char.src" alt="" />
          </div>
          <span v-for="p in burst" :key="p.k" class="ef-spark" :style="p.style"></span>
        </div>
      </div>

      <!-- 2. Pixel wipe in the level's colour (same thresholds as wipe.ts, seeded). -->
      <div v-if="ms >= JUMP_END && ms < WIPE_END + 40" class="ef-wipe" :style="{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }">
        <span v-for="(th, i) in thresholds" :key="i" :class="{ 'is-on': th <= wipeP }"></span>
      </div>

      <div v-if="flash > 0" class="ef-flash" :style="{ opacity: String(flash) }"></div>
    </div>

    <!-- 5. Title banner: a bar in the world's colour sweeps in from the left, holds, sweeps out to the right. -->
    <!-- Mounted (clipped away) from the start: laying out its text the first time took ~230 ms, and when that
         happened at TITLE_IN the sweep froze 18% in (P11, 10 fps capture). -->
    <p class="ef-banner" :class="{ 'is-waiting': ms < TITLE_IN }" :style="bannerStyle">
      <span class="ef-banner-code">{{ code }}</span>
      <span>{{ title }}</span>
    </p>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { canvasPoint, CANVAS, placeArt } from '@/v3/viiPlace'
import { wipeThresholds } from '@/v3/wipe'
import { T } from '@/v3/fxTiming'

/** `full`: fills the screen (the real transition on the level page) instead of a 16:9 preview frame. */
const props = withDefaults(defineProps<{ world: WorldId; code: string; title: string; ms: number; full?: boolean }>(), { full: false })

/** Timeline (ms) from src/v3/fxTiming.ts: hop, wipe, build, land, banner (1.8 s in all). */
const { JUMP_END, WIPE_END, BUILD_END, FALL_START, LAND, TITLE_IN, TITLE_HOLD, END } = T
const ROWS_BUILT = 10

const theme = computed(() => themes[props.world])
const art = computed(() => theme.value.vii)
const char = computed(() => art.value?.layers?.chars[0] ?? null)
const clamp = (v: number) => Math.min(1, Math.max(0, v))

/* 1. Hop. */
const hop = computed(() => {
  const t = clamp(props.ms / JUMP_END)
  return t < 0.2 ? -10 * (t / 0.2) : 260 * Math.sin(((t - 0.2) / 0.8) * Math.PI * 0.75)
})
const squash = computed(() => (props.ms < JUMP_END * 0.2 ? [1.15, 0.8] : [0.92, 1.1]))

/* 2. Wipe, quantised into 12 steps like wipe.ts. */
const COLS = 24
const ROWS = 14
let seed = 11
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const thresholds = Array.from(wipeThresholds(COLS, ROWS, COLS / 2, ROWS * 0.62, rand))
const wipeP = computed(() => Math.ceil(clamp((props.ms - JUMP_END) / (WIPE_END - JUMP_END)) * 12) / 12)

/* 3. Build: rows revealed bottom-up; each new row throws a puff of dust from its top edge. */
const rowsShown = computed(() => Math.ceil(clamp((props.ms - WIPE_END) / (BUILD_END - WIPE_END)) * ROWS_BUILT))
const placed = computed(() => (art.value ? placeArt(art.value) : null))
/**
 * Rows span the letters (the art's letter box, a little margin either side), not the whole square image: its empty
 * bottom quarter used to eat the first ~150 ms of the build, which read as a blank screen after the wipe (P12).
 * Row k's top edge, in % of the image height; the last row reveals everything (spires, water, stars).
 */
const band = computed(() => {
  const a = art.value
  if (!a) return { top: 0, bottom: 100 }
  return { top: Math.max(0, (a.letterBox.y / a.size) * 100 - 2), bottom: Math.min(100, ((a.letterBox.y + a.letterBox.h) / a.size) * 100 + 2) }
})
const rowTop = (k: number) => (k >= ROWS_BUILT ? 0 : band.value.bottom - (k / ROWS_BUILT) * (band.value.bottom - band.value.top))
const artStyle = computed(() => {
  const p = placed.value
  if (!p) return {}
  return { left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%`, clipPath: `inset(${rowsShown.value ? rowTop(rowsShown.value) : 100}% 0 0 0)` }
})
const dust = computed(() => {
  const p = placed.value
  if (!p || props.ms < WIPE_END || props.ms > BUILD_END + 200) return []
  const out: { k: string; style: Record<string, string> }[] = []
  const rowMs = (BUILD_END - WIPE_END) / ROWS_BUILT
  for (let k = 1; k <= ROWS_BUILT; k++) {
    const age = props.ms - (WIPE_END + (k - 1) * rowMs)
    if (age < 0 || age > 180) continue
    // The row's top edge, in % of the glyph box height (the image is square, the box is 1134 × 830).
    const imgTop = p.top + (Math.max(rowTop(k), band.value.top) / 100) * p.width * (CANVAS.w / CANVAS.h)
    const t = age / 180
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1
      const x = 50 + side * (14 + i * 6 + t * 10)
      out.push({ k: `${k}-${i}`, style: { left: `${x}%`, top: `${imgTop - t * 4}%`, opacity: String(1 - t) } })
    }
  }
  return out
})

/* 4. Fall, land, skin swap: a squash, a 2px shake for 80 ms, a white flash and a burst of pixels. */
const anchor = computed(() => (art.value && char.value ? canvasPoint(art.value, char.value.x, char.value.y) : { x: 50, y: 70 }))
const charStyle = computed(() => {
  const c = char.value!
  const p = placed.value!
  const w = ((c.w / art.value!.size) * p.width)
  const fall = clamp((props.ms - FALL_START) / (LAND - FALL_START))
  const dropY = (1 - fall * fall) * -300
  const land = props.ms - LAND
  const sq = land >= 0 && land < 120 ? [1.12, 0.86] : [1, 1]
  return { left: `${anchor.value.x}%`, top: `${anchor.value.y}%`, width: `${w}%`, transform: `translate(-50%, calc(-100% + ${dropY}%)) scale(${sq[0]}, ${sq[1]})` }
})
const shake = computed(() => {
  const t = props.ms - LAND
  return t >= 0 && t < 80 ? (Math.floor(t / 20) % 2 ? 2 : -2) : 0
})
/** The landing flash: at most FLASH_MS long and FLASH_PEAK opaque (P10 §5: it used to wash the whole screen grey). */
const FLASH_MS = 90
const FLASH_PEAK = 0.55
const flash = computed(() => {
  const t = props.ms - LAND
  return t >= 0 && t < FLASH_MS ? FLASH_PEAK * (1 - t / FLASH_MS) : 0
})
const burst = computed(() => {
  const t = props.ms - LAND
  if (t < 0 || t > 260) return []
  const k = t / 260
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2
    const r = 2 + k * 9
    return { k: `s${i}`, style: { left: `${anchor.value.x + Math.cos(a) * r}%`, top: `${anchor.value.y - 6 + Math.sin(a) * r * 1.3}%`, opacity: String(1 - k), background: i % 2 ? '#ffffff' : props.world === 'magnetwin' ? (i % 4 === 1 ? '#d8443a' : '#3a6fd8') : 'var(--world)' } }
  })
})

/* 5. Banner. */
/** The world colour darkened to 85% (what the old color-mix() did), as plain hex. */
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k).toString(16).padStart(2, '0'))
  return `#${c.join('')}`
}
const bannerBg = computed(() => {
  const w = theme.value.stage.light
  const d = shade(w, 0.85)
  return `linear-gradient(90deg, ${d}, ${w} 50%, ${d})`
})
const bannerStyle = computed(() => {
  // Slides (transform) rather than wipes (clip-path): a clip repainted the big title every frame, and the screen sat on
  // a half-drawn banner for ~0.3 s (P12). Painted once, up front, at 1% opacity; then only moved.
  if (props.ms < TITLE_IN) return { '--banner-bg': bannerBg.value }
  const inP = clamp((props.ms - TITLE_IN) / 90)
  const outP = clamp((props.ms - TITLE_HOLD) / (END - TITLE_HOLD))
  const x = outP > 0 ? outP * 100 : (inP - 1) * 100
  return { '--banner-bg': bannerBg.value, transform: `translate(${x}%, -50%)` }
})
</script>

<style scoped>
.ef { position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: #141830; container-type: inline-size; }
.ef-shake { position: absolute; inset: 0; }
.ef-map { position: absolute; left: 50%; top: 62%; }
.ef-tile { position: absolute; left: 0; top: 0; transform: translate(-50%, 0); padding: 0.6cqw 1.2cqw; color: #1a1f33; background: #f4cb52; border: 0.4cqw solid #1a1f33; font: 800 2.2cqw/1 "Chakra Petch", sans-serif; white-space: nowrap; }
.ef-walker { position: absolute; left: 0; bottom: 0; width: 5cqw; max-width: none; transform-origin: 50% 100%; image-rendering: pixelated; }
.ef-wipe { position: absolute; inset: 0; display: grid; }
.ef-wipe span.is-on { background: var(--level-bg); }
.ef-level { position: absolute; inset: 0; display: grid; place-items: center; background: var(--level-bg); }
.ef-glyph { position: relative; width: 52%; aspect-ratio: 1134 / 830; }
.ef-art { position: absolute; }
.ef-building { display: block; width: 100%; image-rendering: pixelated; }
.ef-dust { position: absolute; width: 0.7cqw; height: 0.7cqw; background: #cfc6b0; }
.ef-char { position: absolute; transform-origin: 50% 100%; }
.ef-char-img { display: block; width: 100%; image-rendering: pixelated; }
.ef-spark { position: absolute; width: 0.8cqw; height: 0.8cqw; }
.ef-flash { position: absolute; inset: 0; z-index: 1; background: #fff; pointer-events: none; }
.ef-banner {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  margin: 0;
  padding: 1.6cqw 4cqw;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 1.6cqw;
  transform: translateY(-50%);
  color: #fff;
  /* Stops precomputed in script: a color-mix() gradient cost ~0.2 s to draw the first time (P12). */
  background: var(--banner-bg);
  box-shadow: 0 0.5cqw 0 rgba(0, 0, 0, 0.35);
  font: 700 3.6cqw/1.2 "Chakra Petch", "Noto Sans SC", sans-serif;
  text-shadow: 0.2cqw 0.2cqw 0 rgba(0, 0, 0, 0.5);
  white-space: nowrap;
  /* Always above the flash and everything in the shaking layer. */
  z-index: 2;
  will-change: transform, opacity;
}
.ef.is-full { position: fixed; inset: 0; z-index: 280; aspect-ratio: auto; background: var(--level-bg); }
.ef.is-full .ef-glyph { width: min(52%, calc(62vh * 1.366)); }
.ef.is-full .ef-banner { font-size: clamp(1.1rem, 3.2cqw, 2.4rem); padding: clamp(10px, 1.4cqw, 18px) 4cqw; }
@media (max-width: 700px) { .ef.is-full .ef-glyph { width: 84%; } }
.ef-banner.is-waiting { opacity: 0.01; }
.ef-banner-code { color: #1a1f33; padding: 0 1cqw; background: #fff; text-shadow: none; }
</style>
