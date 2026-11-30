<template>
  <section class="cp" aria-labelledby="cp-title" data-debug="rtaPaths">
    <h2 id="cp-title">{{ L(classPaths.title, locale) }}</h2>
    <p class="cp-stage">{{ L(classPaths.stage, locale) }}</p>
    <p class="cp-lead">{{ L(classPaths.lead, locale) }}</p>

    <!-- A class-select screen: hover / focus / tap a poster to read that chapter's idea. -->
    <div class="cp-select">
      <ul class="cp-row" role="list">
        <li v-for="(path, i) in classPaths.paths" :key="path.id">
          <button
            type="button"
            class="cp-card"
            :class="{ 'is-on': i === active }"
            :aria-pressed="i === active"
            @mouseenter="active = i"
            @focus="active = i"
            @click="active = i"
          >
            <img :src="path.img" :alt="`${L(path.cls, locale)}: ${L(path.name, locale)}`" loading="lazy" />
            <span class="cp-card-name">{{ L(path.cls, locale) }}</span>
          </button>
        </li>
      </ul>
      <div class="cp-detail" aria-live="polite">
        <img class="cp-poster" :src="current.img" alt="" />
        <div class="cp-copy">
          <p class="cp-class">{{ L(current.cls, locale) }}</p>
          <h3>{{ L(current.name, locale) }}</h3>
          <dl>
            <div><dt>{{ L(classPaths.mentorLabel, locale) }}</dt><dd>{{ L(current.mentor, locale) }}</dd></div>
            <div><dt>{{ L(classPaths.sideLabel, locale) }}</dt><dd>{{ L(current.side, locale) }}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { classPaths } from '@/data/v3/rta'

defineProps<{ locale: 'en' | 'zh' }>()
const active = ref(0)
const current = computed(() => classPaths.paths[active.value])
</script>

<style scoped>
.cp { margin-top: 56px; }
.cp h2 { margin: 0; font-size: 1.9rem; line-height: 1.2; }
.cp p { margin: 0; }
.cp-stage { display: inline-block; margin-top: 10px !important; padding: 2px 10px; color: var(--accent); border: 1px dashed var(--accent); font-size: 0.88rem; }
.cp-lead { max-width: 46rem; margin-top: 12px !important; }
.cp-select { margin-top: 20px; border: 2px solid var(--accent); background: #0b0f1c; }
.cp-row { margin: 0; padding: 8px; list-style: none; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 6px; }
.cp-card {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 5;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  background: #000;
  cursor: pointer;
}
.cp-card img { width: 100%; height: 100%; object-fit: cover; object-position: 68% 30%; filter: grayscale(0.7) brightness(0.65); transition: filter 160ms; }
.cp-card:hover img,
.cp-card:focus-visible img,
.cp-card.is-on img { filter: none; }
.cp-card.is-on { border-color: var(--accent); }
.cp-card-name { position: absolute; left: 0; right: 0; bottom: 0; padding: 3px 2px; color: var(--text); background: rgba(0, 0, 0, 0.7); font-size: 0.72rem; line-height: 1.3; }
.cp-detail { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); border-top: 1px solid var(--line); }
.cp-poster { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.cp-copy { padding: 18px 20px; }
.cp-class { color: var(--muted); font-size: 0.9rem; }
.cp-copy h3 { margin: 4px 0 0; font-size: 1.5rem; line-height: 1.25; }
.cp-copy dl { margin: 14px 0 0; display: grid; gap: 10px; }
.cp-copy dt { color: var(--accent); font-size: 0.82rem; font-weight: 700; }
.cp-copy dd { margin: 2px 0 0; line-height: 1.55; }
@media (max-width: 900px) {
  .cp-row { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .cp-detail { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .cp-card img { transition: none; }
}
</style>
