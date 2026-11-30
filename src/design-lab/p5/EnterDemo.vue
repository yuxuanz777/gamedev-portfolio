<template>
  <div class="ed">
    <div class="ed-controls">
      <div class="ed-worlds" role="group" :aria-label="t.world">
        <button v-for="w in worlds" :key="w.id" type="button" :aria-pressed="world === w.id" @click="world = w.id">{{ w.code }} {{ w.title[locale] }}</button>
      </div>
      <button type="button" class="ed-main" @click="play(1)">{{ t.enter }}</button>
      <button type="button" @click="play(-1)">{{ t.back }}</button>
      <button type="button" :disabled="!running" @click="skip">{{ t.skip }}</button>
      <label class="ed-toggle"><input v-model="skipCine" type="checkbox" /> {{ t.skipCine }}</label>
    </div>

    <!-- Live: ≤ 1.2 s forward to enter, the same in reverse to go back. With "skip cinematics" or reduced motion: a fade. -->
    <div class="ed-stage" :class="{ 'is-fade': fading }">
      <EnterFrame :world="world" :code="current.code" :title="current.title[locale]" :ms="ms" />
    </div>
    <p class="ed-note">{{ t.note }}</p>

    <h3 class="ed-h">{{ t.frames }}</h3>
    <ol class="ed-strip">
      <li v-for="(f, i) in keyframes" :key="i">
        <EnterFrame :world="world" :code="current.code" :title="current.title[locale]" :ms="f.ms" />
        <p><b>{{ i + 1 }}</b> <span>{{ f.label[locale] }}</span> <span class="ed-ms">{{ f.ms }} ms</span></p>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import { T as TL } from '@/v3/fxTiming'
import { computed, onBeforeUnmount, ref } from 'vue'
import type { WorldId } from '@/data/v3/caseStudies'
import { playEvent } from '@/audio/sfx'
import EnterFrame from '@/components/v3/EnterFrame.vue'

const props = defineProps<{ locale: 'en' | 'zh' }>()
const T = {
  en: { world: 'World', enter: 'Enter level', back: 'Back to the map (reverse)', skip: 'Skip', skipCine: 'Skip cinematics', frames: 'Key frames', note: '1.4 s in all. Sounds (hop, landing, banner thud) follow the lobby’s sound switch.' },
  zh: { world: '世界', enter: '进关', back: '回大厅（倒放）', skip: '跳过', skipCine: '跳过过场', frames: '关键帧', note: '总长 1.4 秒。音效（起跳、落地、横幅“咚”）跟随大厅的静音开关。' }
}
const t = computed(() => T[props.locale])
const worlds: { id: WorldId; code: string; title: { en: string; zh: string } }[] = [
  { id: 'rta', code: '1-1', title: { en: 'Return to Azeroth', zh: '重返艾泽拉斯' } },
  { id: 'shimmer', code: '1-2', title: { en: 'Shimmer', zh: 'Shimmer' } },
  { id: 'steam', code: '1-3', title: { en: 'Steam Simulator', zh: 'Steam 模拟器' } },
  { id: 'magnetwin', code: '2-1', title: { en: 'Magnetwin', zh: 'Magnetwin' } },
  { id: 'nsh', code: 'EX-1', title: { en: 'Justice Online', zh: '逆水寒' } }
]
const world = ref<WorldId>('steam')
const current = computed(() => worlds.find((w) => w.id === world.value)!)
// Timings live in src/v3/fxTiming.ts (shared with the real transition).
const keyframes = [
  { ms: Math.round(TL.JUMP_END * 0.5), label: { en: 'Hop', zh: '起跳' } },
  { ms: Math.round((TL.JUMP_END + TL.WIPE_END) / 2), label: { en: 'Pixel wipe', zh: '像素擦除' } },
  { ms: Math.round((TL.WIPE_END + TL.BUILD_END) / 2), label: { en: 'VII builds, dust flies', zh: 'VII 搭起来、扬灰' } },
  { ms: Math.round(TL.LAND + 20), label: { en: 'Lands, new skin', zh: '落地换皮' } },
  { ms: Math.round(TL.TITLE_IN + 60), label: { en: 'Banner sweeps in', zh: '横幅扫入' } },
  { ms: Math.round((TL.TITLE_HOLD + TL.END) / 2), label: { en: 'Banner sweeps out', zh: '横幅扫出' } }
]

const END = TL.END
const ms = ref(0)
const running = ref(false)
const fading = ref(false)
const skipCine = ref(false)
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
let raf = 0

function play(dir: 1 | -1) {
  cancelAnimationFrame(raf)
  const to = dir > 0 ? END : 0
  if (skipCine.value || reduced) {
    // No sequence: jump to the end state and fade it in.
    fading.value = false
    requestAnimationFrame(() => { ms.value = to; fading.value = true })
    return
  }
  const from = dir > 0 ? 0 : END
  const start = performance.now()
  running.value = true
  // Sound cues on the way in only: the hop, the landing, the banner's thud.
  const cues = dir > 0 ? [{ at: 0, s: 'jump' as const }, { at: TL.LAND, s: 'land' as const }, { at: TL.TITLE_IN, s: 'thud' as const }] : []
  const tick = () => {
    const k = Math.min(1, (performance.now() - start) / END)
    ms.value = from + (to - from) * k
    while (cues.length && ms.value >= cues[0].at) playEvent(cues.shift()!.s)
    if (k < 1) raf = requestAnimationFrame(tick)
    else running.value = false
  }
  raf = requestAnimationFrame(tick)
}
function skip() {
  cancelAnimationFrame(raf)
  running.value = false
  ms.value = END
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.ed { color: #f1eee4; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
.ed p { margin: 0; }
.ed-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.ed-worlds { display: flex; flex-wrap: wrap; gap: 4px; margin-right: 8px; }
.ed button { min-height: 40px; padding: 0 12px; color: #f1eee4; border: 1px solid #5a6080; background: transparent; font: inherit; cursor: pointer; }
.ed button[aria-pressed="true"], .ed .ed-main { color: #1a1f33; border-color: #f4cb52; background: #f4cb52; font-weight: 700; }
.ed button:disabled { opacity: 0.4; cursor: default; }
.ed-toggle { display: inline-flex; align-items: center; gap: 6px; font-size: 0.9rem; }
.ed-stage { margin-top: 14px; border: 3px solid #0b1424; }
.ed-stage.is-fade { animation: ed-fade 300ms ease-out; }
@keyframes ed-fade { from { opacity: 0; } to { opacity: 1; } }
.ed-note { margin-top: 8px !important; color: #9ca2c2; font-size: 0.85rem; }
.ed-h { margin: 28px 0 10px; font-size: 1.1rem; }
.ed-strip { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.ed-strip li > :first-child { border: 2px solid #0b1424; }
.ed-strip p { margin-top: 6px !important; display: flex; gap: 6px; align-items: baseline; font-size: 0.85rem; }
.ed-strip b { color: #f4cb52; }
.ed-ms { margin-left: auto; color: #9ca2c2; font-size: 0.75rem; }
@media (max-width: 700px) {
  .ed-strip { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .ed-stage.is-fade { animation: none; }
}
</style>
