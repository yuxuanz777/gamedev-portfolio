<template>
  <figure
    class="vii"
    :class="[`vii--${variant}`, { 'has-art': Boolean(active?.vii), 'is-pending': Boolean(active && !active.vii) }]"
  >
    <div class="vii-canvas" role="img" :aria-label="label">
      <!-- Keyed on the active world so the line drawing replays on every change. -->
      <svg :key="`frame-${activeId ?? 'none'}`" class="vii-frame" viewBox="60 200 1134 830" aria-hidden="true">
        <g v-if="variant === 'a'" class="vii-guides">
          <line x1="60" y1="272" x2="1194" y2="272" />
          <line x1="60" y1="968" x2="1194" y2="968" />
          <line x1="379" y1="200" x2="379" y2="1030" />
          <line x1="761" y1="200" x2="761" y2="1030" />
          <line x1="989" y1="200" x2="989" y2="1030" />
        </g>
        <path class="vii-stroke" pathLength="1" d="M105 272 H272 L390 700 L487 272 H632 L440 968 H326 Z" />
        <path class="vii-stroke" pathLength="1" d="M684 272 H838 V968 H684 Z" />
        <path class="vii-stroke" pathLength="1" d="M912 272 H1066 V968 H912 Z" />
      </svg>
      <!-- Every world image stays mounted so switching never waits on a download. -->
      <img
        v-for="project in projectsWithArt"
        :key="project.id"
        class="vii-art"
        :class="{ 'is-on': project.id === activeId, 'is-opaque': project.vii?.opaque }"
        :src="project.vii?.src"
        alt=""
        decoding="async"
      />
    </div>
    <slot />
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { v3Projects, type V3Project, type WorldId } from './content'

const props = defineProps<{
  activeId: WorldId | null
  variant: 'a' | 'b' | 'c'
  label: string
}>()

const projectsWithArt = v3Projects.filter((project) => project.vii)
const active = computed<V3Project | null>(() => v3Projects.find((project) => project.id === props.activeId) ?? null)
</script>

<style scoped>
.vii { margin: 0; }

/* The canvas crops the 1254px square icons to the VII glyph area (viewBox 60 200 1134 830). */
.vii-canvas {
  position: relative;
  width: 100%;
  aspect-ratio: 1134 / 830;
  overflow: hidden;
}

.vii-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  transition: opacity 180ms ease-out;
}

.vii-guides line {
  stroke: var(--vii-guide, rgba(255, 255, 255, 0.12));
  stroke-width: 2;
  stroke-dasharray: 10 12;
}

.vii-stroke {
  fill: none;
  stroke: var(--vii-line, currentColor);
  stroke-width: var(--vii-stroke, 5);
  stroke-linejoin: miter;
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
  animation: vii-draw var(--vii-draw, 220ms) ease-out both;
}

.is-pending .vii-stroke {
  stroke-dasharray: 0.012 0.008;
  animation: none;
}

.vii-art {
  position: absolute;
  left: -5.291%;
  top: -24.096%;
  width: 110.582%;
  max-width: none; /* the site-wide img rule would shrink it off the wireframe */
  height: auto;
  opacity: 0;
  visibility: hidden;
  image-rendering: pixelated;
  pointer-events: none;
}

/* Collector v2 is drawn larger and on an opaque backdrop: scale it onto the same glyph box. */
.vii-art.is-opaque {
  transform: translate(-2.65%, 0.1%) scale(0.87);
  mix-blend-mode: lighten;
}

.vii-art.is-on {
  opacity: 1;
  visibility: visible;
}

/* A: the frame stays as construction lines; the building rises floor by floor. */
.vii--a.has-art .vii-frame { opacity: 0.28; }
.vii--a .vii-art.is-on { animation: vii-build 420ms steps(10, end) 200ms both; }

/* B: a staircase wipe from left to right, like a level loading in. */
.vii--b.has-art .vii-frame { opacity: 0; }
.vii--b .vii-art.is-on { animation: vii-sweep 360ms steps(8, end) both; }

/* C: the gilt outline is inked slowly, then the picture develops from the centre. */
.vii--c.has-art .vii-frame { opacity: 0.45; }
.vii--c .vii-art.is-on { animation: vii-develop 600ms cubic-bezier(0.22, 0.8, 0.3, 1) 300ms both; }

@keyframes vii-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes vii-build {
  from { clip-path: inset(78% 0 0 0); }
  to { clip-path: inset(0 0 0 0); }
}
@keyframes vii-sweep {
  from { clip-path: inset(0 92% 0 0); }
  to { clip-path: inset(0 0 0 0); }
}
@keyframes vii-develop {
  from { clip-path: circle(0% at 47% 49%); opacity: 0.4; }
  to { clip-path: circle(62% at 47% 49%); opacity: 1; }
}
@keyframes vii-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .vii-stroke { animation: none; }
  .vii-frame { transition: none; }
  .vii--a .vii-art.is-on,
  .vii--b .vii-art.is-on,
  .vii--c .vii-art.is-on { animation: vii-fade 150ms linear both; }
}
</style>
