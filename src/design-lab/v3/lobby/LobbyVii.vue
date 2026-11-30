<template>
  <div class="lv" role="img" :aria-label="label">
    <div class="lv-camera" :class="{ 'is-zoom': zoom }" :style="cameraStyle">
      <svg
        :key="`frame-${activeId ?? 'none'}`"
        class="lv-frame"
        :class="{ 'is-hidden': Boolean(activeArt), 'is-scaffold': activeId === 'magnetwin' }"
        viewBox="60 200 1134 830"
        aria-hidden="true"
      >
        <g v-if="activeId === 'magnetwin'" class="lv-scaffold">
          <line v-for="y in [400, 560, 720, 880]" :key="y" x1="90" :y1="y" x2="1090" :y2="y" />
          <line v-for="x in [200, 560, 760, 990]" :key="x" :x1="x" y1="250" :x2="x" y2="990" />
        </g>
        <path class="lv-stroke" pathLength="1" d="M105 272 H272 L390 700 L487 272 H632 L440 968 H326 Z" />
        <path class="lv-stroke" pathLength="1" d="M684 272 H838 V968 H684 Z" />
        <path class="lv-stroke" pathLength="1" d="M912 272 H1066 V968 H912 Z" />
      </svg>

      <div
        v-for="project in withArt"
        :key="project.id"
        class="lv-art"
        :class="{ 'is-on': project.id === activeId, 'is-opaque': project.vii?.opaque }"
      >
        <img :src="project.vii?.src" alt="" decoding="async" :style="holeStyle(project.id)" />
        <span
          v-if="heroBoxes[project.id]"
          class="lv-hero"
          :class="project.id === activeId ? `is-${heroState}` : ''"
          :style="heroStyle(project.id, project.vii?.src ?? '')"
        ></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { v3Projects, type WorldId } from '../content'
import { heroBoxes } from './data'

const props = defineProps<{
  activeId: WorldId | null
  heroState: 'still' | 'idle' | 'jump'
  zoom: boolean
  label: string
}>()

const SIZE = 1254
const withArt = v3Projects.filter((project) => project.vii)
const activeArt = computed(() => withArt.find((project) => project.id === props.activeId) ?? null)

const pct = (value: number) => `${(value * 100).toFixed(3)}%`

/** Percent position for a layer of size `size` (fraction) placed at `offset` (fraction) inside its box. */
const place = (offset: number, size: number) => pct(offset / (1 - size))

function holeStyle(id: WorldId) {
  const box = heroBoxes[id]
  if (!box) return {}
  const w = box.w / SIZE
  const h = box.h / SIZE
  const position = `0 0, ${place(box.x / SIZE, w)} ${place(box.y / SIZE, h)}`
  const size = `100% 100%, ${pct(w)} ${pct(h)}`
  return {
    maskImage: 'linear-gradient(#000, #000), linear-gradient(#000, #000)',
    maskSize: size,
    maskPosition: position,
    maskRepeat: 'no-repeat',
    maskComposite: 'exclude',
    WebkitMaskImage: 'linear-gradient(#000, #000), linear-gradient(#000, #000)',
    WebkitMaskSize: size,
    WebkitMaskPosition: position,
    WebkitMaskRepeat: 'no-repeat',
    WebkitMaskComposite: 'xor'
  }
}

function heroStyle(id: WorldId, src: string) {
  const box = heroBoxes[id]!
  const w = box.w / SIZE
  const h = box.h / SIZE
  return {
    left: pct(box.x / SIZE),
    top: pct(box.y / SIZE),
    width: pct(w),
    height: pct(h),
    backgroundImage: `url("${src}")`,
    backgroundSize: `${pct(1 / w)} ${pct(1 / h)}`,
    backgroundPosition: `${place(box.x / SIZE, w)} ${place(box.y / SIZE, h)}`,
    '--jx': String(((box.tx - (box.x + box.w / 2)) / box.w) * 100),
    '--jy': String(((box.ty - (box.y + box.h / 2)) / box.h) * 100)
  }
}

/** The camera pushes in toward the doorway the hero jumps into. */
const cameraStyle = computed(() => {
  const box = props.activeId ? heroBoxes[props.activeId] : undefined
  const tx = box?.tx ?? 627
  const ty = box?.ty ?? 615
  return { transformOrigin: `${pct((tx - 60) / 1134)} ${pct((ty - 200) / 830)}` }
})
</script>

<style scoped>
.lv { position: relative; width: 100%; aspect-ratio: 1134 / 830; }
.lv-camera { position: absolute; inset: 0; overflow: hidden; transition: transform 280ms steps(5, end); }
.lv-camera.is-zoom { transform: scale(1.55); }

.lv-frame { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.lv-frame.is-hidden { opacity: 0; }
.lv-stroke {
  fill: none;
  stroke: var(--lv-line, #9ca2c2);
  stroke-width: 6;
  stroke-dasharray: 1;
  animation: lv-draw 240ms ease-out both;
}
.is-scaffold .lv-stroke { stroke: #e8e8e8; stroke-dasharray: 0.012 0.008; animation: none; }
.lv-scaffold line { stroke: rgba(216, 68, 58, 0.45); stroke-width: 3; stroke-dasharray: 18 14; }

.lv-art {
  position: absolute;
  left: -5.291%;
  top: -24.096%;
  width: 110.582%;
  aspect-ratio: 1;
  visibility: hidden;
}
.lv-art.is-on { visibility: visible; animation: lv-sweep 360ms steps(8, end) both; }
.lv-art.is-opaque { transform: translate(-2.65%, 0.1%) scale(0.87); }
.lv-art img { display: block; width: 100%; max-width: none; height: auto; image-rendering: pixelated; }
.lv-art.is-opaque img,
.lv-art.is-opaque .lv-hero { mix-blend-mode: lighten; }

.lv-hero { position: absolute; background-repeat: no-repeat; image-rendering: pixelated; }
.lv-hero.is-idle { animation: lv-idle 2.4s infinite; }
.lv-hero.is-jump { animation: lv-jump 460ms steps(8, end) forwards; }

@keyframes lv-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes lv-sweep { from { clip-path: inset(0 92% 0 0); } to { clip-path: inset(0 0 0 0); } }

/* Idle: two quick hops then rest, each keyframe held (step-end) so it reads as sprite frames. */
@keyframes lv-idle {
  0%, 78% { transform: none; animation-timing-function: step-end; }
  80% { transform: translateY(-5%); animation-timing-function: step-end; }
  84% { transform: none; animation-timing-function: step-end; }
  88% { transform: translateY(-5%); animation-timing-function: step-end; }
  92%, 100% { transform: none; }
}

@keyframes lv-jump {
  0% { transform: none; }
  12% { transform: translateY(6%) scale(1.08, 0.86); }
  42% { transform: translate(calc(var(--jx) * 0.45%), -210%); }
  72% { transform: translate(calc(var(--jx) * 0.9%), calc(var(--jy) * 1% - 70%)) scale(0.8); opacity: 1; }
  100% { transform: translate(calc(var(--jx) * 1%), calc(var(--jy) * 1%)) scale(0.25); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .lv-camera { transition: none; }
  .lv-stroke { animation: none; }
  .lv-art.is-on { animation: none; }
  .lv-hero.is-idle { animation: none; }
}
</style>
