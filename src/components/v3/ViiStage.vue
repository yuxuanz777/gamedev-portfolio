<template>
  <div class="vs" role="img" :aria-label="label" :style="{ aspectRatio: `${CANVAS.w} / ${CANVAS.h + spill.top + spill.bottom}` }">
    <div class="vs-camera" :class="{ 'is-zoom': zoom }" :style="[cameraStyle, cameraBox]">
      <svg
        :key="`frame-${worldId ?? 'none'}`"
        class="vs-frame"
        :class="{ 'is-hidden': Boolean(activeArt), 'is-scaffold': scaffold }"
        viewBox="60 200 1134 830"
        aria-hidden="true"
      >
        <path class="vs-stroke" pathLength="1" d="M105 272 H272 L390 700 L487 272 H632 L440 968 H326 Z" />
        <path class="vs-stroke" pathLength="1" d="M684 272 H838 V968 H684 Z" />
        <path class="vs-stroke" pathLength="1" d="M912 272 H1066 V968 H912 Z" />
      </svg>

      <div
        v-for="entry in mounted"
        :key="entry.id"
        class="vs-art"
        :class="{ 'is-on': entry.id === worldId, 'is-opaque': entry.art.opaque }"
        :style="artStyle(entry.art)"
      >
        <ViiIcon :art="entry.art" :img-style="holeStyle(entry.art)" :still="still" :jump="heroState === 'jump' && entry.id === worldId" />
        <!-- Cut-out hero for the lobby's jump into the doorway (only while the character is not a layer of its own). -->
        <span
          v-if="entry.art.hero && heroes && !entry.art.layers"
          class="vs-hero"
          :class="entry.id === worldId ? `is-${heroState}` : ''"
          :style="heroStyle(entry.art)"
        ></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue'
import type { WorldId } from '@/data/v3/caseStudies'
import { themes, type ViiArt } from '@/data/v3/themes'
import { canvasPoint, CANVAS, placeArt } from '@/v3/viiPlace'
import ViiIcon from './ViiIcon.vue'

const props = withDefaults(defineProps<{
  worldId: WorldId | null
  label: string
  heroState?: 'still' | 'idle' | 'jump'
  zoom?: boolean
  /** Cut the little hero out as a separate sprite (lobby only). */
  heroes?: boolean
  /** Dashed scaffold wireframe for worlds without final art. */
  scaffold?: boolean
  /** Skip cinematics: no character breathing. */
  still?: boolean
  /** Lobby: once the page has loaded, fetch the other worlds too, so hovering a card cross-fades at once. */
  preload?: boolean
}>(), { heroState: 'still', zoom: false, heroes: false, scaffold: false, still: false, preload: false })

const SIZE = 1254
const arts = (Object.entries(themes) as [WorldId | 'none', (typeof themes)[WorldId]][])
  .filter(([, theme]) => theme.vii)
  .map(([id, theme]) => ({ id, art: theme.vii as ViiArt }))
const activeArt = computed(() => arts.find((entry) => entry.id === props.worldId)?.art ?? null)

/**
 * Only worlds that have been shown are mounted (and so downloaded): a level page fetches its own VII, not all six
 * (P11, ~8 MB saved). Once mounted a world stays, so switching back still cross-fades.
 */
const seen = reactive(new Set<string>())
watch(() => props.worldId, (id) => { if (id) seen.add(id) }, { immediate: true })
const mounted = computed(() => arts.filter((entry) => seen.has(entry.id)))
let preloadTimer = 0
function preloadAll() {
  preloadTimer = window.setTimeout(() => arts.forEach((entry) => seen.add(entry.id)), 1200)
}
onMounted(() => {
  if (!props.preload) return
  if (document.readyState === 'complete') preloadAll()
  else window.addEventListener('load', preloadAll, { once: true })
})
onBeforeUnmount(() => {
  window.clearTimeout(preloadTimer)
  window.removeEventListener('load', preloadAll)
})

/**
 * The letters fill the glyph canvas, but stars, field lines, fog, spires and arrow rain spill past it. The stage
 * reserves room for the largest spill of any world (fixed, so the layout doesn't jump between worlds) and nothing is
 * clipped: the letter box only sets scale and alignment.
 */
const spill = (() => {
  let top = 0
  let bottom = 0
  for (const { art } of arts) {
    const p = placeArt(art)
    const y0 = (p.top / 100) * CANVAS.h
    const y1 = y0 + art.size * p.scale
    top = Math.max(top, -y0)
    bottom = Math.max(bottom, y1 - CANVAS.h)
  }
  return { top, bottom }
})()
const cameraBox = {
  top: `${(spill.top / (CANVAS.h + spill.top + spill.bottom)) * 100}%`,
  height: `${(CANVAS.h / (CANVAS.h + spill.top + spill.bottom)) * 100}%`,
  bottom: 'auto'
}

const pct = (value: number) => `${(value * 100).toFixed(3)}%`
const place = (offset: number, size: number) => pct(offset / (1 - size))

/** Placed by the letters (see viiPlace.ts), so every world's letters are the same height on the same baseline. */
function artStyle(art: ViiArt) {
  const p = placeArt(art)
  return { left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%` }
}

/** Punch a hole where the hero stands, so the cut-out sprite can move without leaving a double. */
/**
 * The doorway hole for the cut-out hero. Only for art whose character is still baked into the image: with `layers` the
 * building image has no character in it, so a hole would show the stage through the wall (P10 §3: this, not the
 * images, was the dark block behind each character).
 */
function holeStyle(art: ViiArt) {
  if (!art.hero || !props.heroes || art.layers) return {}
  const { x, y, w, h } = art.hero
  const fw = w / SIZE
  const fh = h / SIZE
  const position = `0 0, ${place(x / SIZE, fw)} ${place(y / SIZE, fh)}`
  const size = `100% 100%, ${pct(fw)} ${pct(fh)}`
  const layers = 'linear-gradient(#000, #000), linear-gradient(#000, #000)'
  return {
    maskImage: layers, maskSize: size, maskPosition: position, maskRepeat: 'no-repeat', maskComposite: 'exclude',
    WebkitMaskImage: layers, WebkitMaskSize: size, WebkitMaskPosition: position, WebkitMaskRepeat: 'no-repeat', WebkitMaskComposite: 'xor'
  }
}

function heroStyle(art: ViiArt) {
  const box = art.hero!
  const w = box.w / SIZE
  const h = box.h / SIZE
  return {
    left: pct(box.x / SIZE),
    top: pct(box.y / SIZE),
    width: pct(w),
    height: pct(h),
    backgroundImage: `url("${art.src}")`,
    backgroundSize: `${pct(1 / w)} ${pct(1 / h)}`,
    backgroundPosition: `${place(box.x / SIZE, w)} ${place(box.y / SIZE, h)}`,
    '--jx': String(((box.tx - (box.x + box.w / 2)) / box.w) * 100),
    '--jy': String(((box.ty - (box.y + box.h / 2)) / box.h) * 100)
  }
}

/** The camera pushes in toward the doorway the hero jumps into (converted to canvas %). */
const cameraStyle = computed(() => {
  const art = activeArt.value
  if (!art?.hero) return { transformOrigin: '50% 50%' }
  const { x, y } = canvasPoint(art, art.hero.tx, art.hero.ty)
  return { transformOrigin: `${x}% ${y}%` }
})
</script>

<style scoped>
.vs { position: relative; width: 100%; aspect-ratio: 1134 / 830; }
/* The canvas box sits inside the stage with room above and below it; nothing is clipped. */
.vs-camera { position: absolute; inset: 0; overflow: visible; transition: transform 280ms steps(5, end); }
.vs-camera.is-zoom { transform: scale(1.55); }

.vs-frame { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.vs-frame.is-hidden { opacity: 0; }
.vs-stroke {
  fill: none;
  stroke: var(--vs-line, #9ca2c2);
  stroke-width: 6;
  stroke-dasharray: 1;
  animation: vs-draw 240ms ease-out both;
}
.is-scaffold .vs-stroke { stroke-dasharray: 0.012 0.008; animation: none; }

.vs-art { position: absolute; aspect-ratio: 1; visibility: hidden; }
.vs-art.is-on { visibility: visible; animation: vs-sweep 360ms steps(8, end) both; }
/* Blend the whole group: the clip-path animation makes .vs-art its own blending context. */
.vs-art.is-opaque { mix-blend-mode: lighten; }

.vs-hero { position: absolute; background-repeat: no-repeat; image-rendering: pixelated; }
/* The old idle hop moved a cut-out of the whole image and read as a twitch: it is off (P5a). Breathing now lives on
   the separately cut character layer in ViiIcon. */
.vs-hero.is-jump { animation: vs-jump 460ms steps(8, end) forwards; }

@keyframes vs-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes vs-sweep { from { clip-path: inset(0 92% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes vs-jump {
  0% { transform: none; }
  12% { transform: translateY(6%) scale(1.08, 0.86); }
  42% { transform: translate(calc(var(--jx) * 0.45%), -210%); }
  72% { transform: translate(calc(var(--jx) * 0.9%), calc(var(--jy) * 1% - 70%)) scale(0.8); opacity: 1; }
  100% { transform: translate(calc(var(--jx) * 1%), calc(var(--jy) * 1%)) scale(0.25); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .vs-camera { transition: none; }
  .vs-stroke { animation: none; }
  .vs-art.is-on { animation: none; }
}
</style>
