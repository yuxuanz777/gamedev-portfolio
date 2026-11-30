<template>
  <section class="cr" aria-labelledby="cr-title" data-debug="shimmerCredits">
    <h2 id="cr-title">{{ L(credits.title, locale) }}</h2>
    <p class="cr-source">{{ L(credits.source, locale) }}</p>
    <!-- End credits: they scroll like the ones after the last boss. Seven's own lines are lit, the rest stay grey. -->
    <div class="cr-screen" :class="{ 'is-static': staticRoll }" @mouseenter="hover = true" @mouseleave="hover = false" @focusin="hover = true" @focusout="hover = false">
      <div :key="run" class="cr-roll" :style="{ animationPlayState: paused || hover ? 'paused' : 'running' }">
        <p class="cr-game">{{ credits.game }}</p>
        <p class="cr-jam">{{ L(credits.jam, locale) }}</p>
        <p class="cr-jam">{{ L(credits.studio, locale) }}</p>
        <dl class="cr-role">
          <div v-for="line in credits.lines" :key="line.name" :class="{ 'is-mine': line.mine }">
            <dt>{{ L(line.role, locale) }}</dt>
            <dd>{{ line.name }}</dd>
            <dd v-if="line.note" class="cr-note">{{ L(line.note, locale) }}</dd>
          </div>
        </dl>
        <p class="cr-outro">{{ L(credits.outro, locale) }}</p>
      </div>
    </div>
    <div class="cr-controls">
      <button v-if="!staticRoll" type="button" class="cr-btn" @click="paused = !paused">{{ paused ? L(credits.play, locale) : L(credits.pause, locale) }}</button>
      <button v-if="!staticRoll" type="button" class="cr-btn" @click="replay">{{ L(credits.replay, locale) }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { shimmerCredits as credits } from '@/data/v3/shimmer'

const props = defineProps<{ locale: 'en' | 'zh'; still: boolean }>()
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
/** Skip cinematics or reduced motion: the whole list, standing still. */
const staticRoll = computed(() => reduced || props.still)
const paused = ref(false)
const hover = ref(false)
const run = ref(0)
function replay() {
  paused.value = false
  run.value++
}
</script>

<style scoped>
.cr { margin-top: 56px; }
.cr h2 { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; font-size: 1.9rem; line-height: 1.2; }
.cr p { margin: 0; }
.cr-source { margin-top: 4px !important; color: var(--muted); font-size: 0.88rem; }
.cr-screen {
  position: relative;
  height: 440px;
  margin-top: 18px;
  overflow: hidden;
  border: 1px solid var(--line);
  background: #07040f;
  -webkit-mask-image: linear-gradient(transparent 0, #000 14%, #000 86%, transparent 100%);
  mask-image: linear-gradient(transparent 0, #000 14%, #000 86%, transparent 100%);
}
.cr-roll { padding: 440px 16px 60px; text-align: center; animation: cr-roll 26s linear forwards; }
.cr-screen.is-static { height: auto; -webkit-mask-image: none; mask-image: none; }
.cr-screen.is-static .cr-roll { padding: 32px 16px; animation: none; }
@keyframes cr-roll { from { transform: translateY(0); } to { transform: translateY(-100%); } }
.cr-game {
  color: var(--accent);
  font-family: var(--head-font);
  font-size: 2.6rem;
  letter-spacing: 0.12em;
  text-shadow: 2px 0 0 rgba(255, 79, 216, 0.75), -2px 0 0 rgba(70, 227, 255, 0.75);
}
.cr-jam { margin-top: 6px !important; color: var(--muted); font-size: 0.9rem; }
.cr-role { margin: 44px 0 0; display: grid; gap: 26px; }
.cr-role dt { color: rgba(236, 232, 255, 0.4); font-size: 0.9rem; }
.cr-role dd { margin: 2px 0 0; color: rgba(236, 232, 255, 0.45); font-size: 1.15rem; font-weight: 600; }
.cr-role .is-mine dt { color: var(--text); }
.cr-role .is-mine dd { color: var(--accent); text-shadow: 0 0 12px rgba(70, 227, 255, 0.55); }
.cr-role .is-mine .cr-note { color: var(--text); font-size: 0.95rem; font-weight: 500; text-shadow: none; }
.cr-outro { margin-top: 64px !important; color: var(--text); font-family: var(--head-font); font-size: 1.4rem; }
.cr-controls { margin-top: 10px; display: flex; gap: 8px; }
.cr-btn {
  min-height: 40px;
  padding: 0 14px;
  color: var(--text);
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  background: transparent;
  font: inherit;
  cursor: pointer;
}
.cr-btn:hover { color: var(--on-accent); background: var(--accent); }
</style>
