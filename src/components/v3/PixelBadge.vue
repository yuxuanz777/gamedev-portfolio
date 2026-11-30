<template>
  <span class="pb" :class="{ 'is-earned': earned, 'is-hidden-badge': badge?.hidden }" :title="badge ? L(badge.name, locale) : ''">
    <span class="pb-frame" :style="{ '--pb-a': colors.a, '--pb-c': colors.c, width: `${size}px`, height: `${size}px` }">
      <img v-if="badge?.image" class="pb-img" :src="badge.image" alt="" aria-hidden="true" />
      <svg v-else viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect v-for="(run, index) in runs" :key="index" :x="run.x" :y="run.y" :width="run.w" height="1" :fill="fill(run.c)" />
      </svg>
    </span>
    <span v-if="showLabel" class="pb-label">{{ earned ? badge?.label : '?' }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { badges, L } from '@/data/v3/caseStudies'
import { badgeIcons } from '@/data/v3/badgeIcons'
import { themes } from '@/data/v3/themes'

const props = withDefaults(defineProps<{ id: string; earned: boolean; locale: 'en' | 'zh'; size?: number; showLabel?: boolean }>(), {
  size: 40,
  showLabel: true
})

const badge = computed(() => badges.find((b) => b.id === props.id))
/** The co-op raid isn't a level with a theme: purple portal colours. */
const colors = computed(() => {
  const world = badge.value?.world ?? 'none'
  return world === 'coop' ? { a: '#a98bff', c: '#e6dcff' } : themes[world].icon
})

/** Merge horizontal runs of the same colour into one rect each. */
const runs = computed(() => {
  const rows = badgeIcons[props.id] ?? []
  const out: { x: number; y: number; w: number; c: string }[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const c = row[x]
      let w = 1
      while (x + w < row.length && row[x + w] === c) w++
      if (c !== '.') out.push({ x, y, w, c })
      x += w
    }
  })
  return out
})

/** Unearned badges render as a one-colour silhouette. */
function fill(c: string) {
  if (!props.earned) return c === 'o' ? 'var(--pb-lock-line, #2c3150)' : 'var(--pb-lock, #4b5276)'
  if (c === 'o') return '#141623'
  if (c === 'a') return 'var(--pb-a)'
  if (c === 'c') return 'var(--pb-c)'
  return '#fff6dc'
}
</script>

<style scoped>
.pb { display: inline-flex; flex-direction: column; align-items: center; gap: 3px; flex: none; }
.pb-frame {
  display: inline-grid;
  place-items: center;
  padding: 3px;
  box-sizing: content-box;
  border: 2px solid var(--pb-lock, #4b5276);
  background: rgba(20, 22, 35, 0.7);
}
.is-earned .pb-frame { border-color: var(--pb-a); background: color-mix(in srgb, var(--pb-a) 18%, rgba(20, 22, 35, 0.85)); }
.is-hidden-badge.is-earned .pb-frame { box-shadow: 0 0 0 2px rgba(226, 189, 114, 0.35); }
.pb svg { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
/* Raster icons are pre-shrunk to 20px and scaled up with hard edges, so they read as pixel art too. */
.pb-img { width: 100%; height: 100%; display: block; image-rendering: pixelated; filter: grayscale(1) brightness(0.45); opacity: 0.75; }
.is-earned .pb-img { filter: none; opacity: 1; }
.pb-label { font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-size: 0.68rem; font-weight: 600; line-height: 1; color: inherit; opacity: 0.85; }
</style>
