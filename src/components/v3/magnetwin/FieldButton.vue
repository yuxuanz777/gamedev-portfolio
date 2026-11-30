<template>
  <!-- Primary link with magnetic field lines inside; on hover the lines bend toward the cursor. -->
  <router-link ref="rootEl" class="fb" :to="to" @pointermove="onMove" @pointerleave="reset">
    <svg class="fb-lines" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient :id="gid" x1="0" x2="1">
          <stop offset="0" stop-color="#d8443a" />
          <stop offset="0.5" stop-color="#9a3cff" />
          <stop offset="1" stop-color="#3a6fd8" />
        </linearGradient>
      </defs>
      <path v-for="(d, i) in paths" :key="i" :d="d" fill="none" :stroke="`url(#${gid})`" stroke-width="1.4" vector-effect="non-scaling-stroke" />
    </svg>
    <span class="fb-text"><slot /></span>
  </router-link>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ to: string; still?: boolean }>()
const gid = `fb-${Math.random().toString(36).slice(2, 8)}`
const rootEl = ref<{ $el: HTMLElement } | null>(null)
/** Pull point in the button's 200 × 60 space; at rest the lines bow gently. */
const pull = ref<{ x: number; y: number } | null>(null)
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

function onMove(event: PointerEvent) {
  if (reduced || props.still) return
  const r = rootEl.value?.$el.getBoundingClientRect()
  if (!r) return
  pull.value = { x: ((event.clientX - r.left) / r.width) * 200, y: ((event.clientY - r.top) / r.height) * 60 }
}
function reset() {
  pull.value = null
}
const paths = computed(() => [-18, -6, 6, 18].map((dy) => {
  const p = pull.value
  // Quadratic arc from the red end to the blue end; the control point leans toward the cursor.
  const cx = p ? 100 + (p.x - 100) * 0.8 : 100
  const cy = p ? 30 + dy * 1.6 + (p.y - 30) * 1.4 : 30 + dy * 2
  return `M6 30 Q${cx.toFixed(1)} ${cy.toFixed(1)} 194 30`
}))
</script>

<style scoped>
.fb {
  position: relative;
  min-height: 52px;
  padding: 0 26px;
  display: inline-flex;
  align-items: center;
  overflow: hidden;
  color: #0e0e0f;
  text-decoration: none;
  background: #f2f2f2;
  box-shadow: -4px 0 0 #d8443a, 4px 0 0 #3a6fd8;
  font-family: "Noto Sans SC", "Chakra Petch", sans-serif;
  font-size: 1.05rem;
  font-weight: 800;
}
.fb:hover,
.fb:focus-visible { background: #0e0e0f; color: #f2f2f2; outline: none; box-shadow: -4px 0 0 #d8443a, 4px 0 0 #3a6fd8, 0 0 0 2px #f2f2f2; }
.fb-lines { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0.35; transition: opacity 160ms; }
.fb:hover .fb-lines,
.fb:focus-visible .fb-lines { opacity: 1; }
.fb-lines path { transition: d 90ms linear; }
.fb-text { position: relative; }
@media (prefers-reduced-motion: reduce) {
  .fb-lines path { transition: none; }
}
</style>
