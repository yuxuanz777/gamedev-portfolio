<template>
  <ToyShell
    kind="combo"
    :label="t.toyLabel"
    :what="what"
    :demo="t.demo"
    :feedback="feedback"
    :tone="tone"
    @keydown="onKey"
    @keyup="onKeyUp"
  >
    <div
      ref="stageEl"
      class="ct"
      :class="{ 'is-shake': shake }"
      tabindex="0"
      :aria-label="`${t.attack}: ${t.keyAttack}. ${t.dodge}: ${t.keyDodge}.`"
      @pointerdown="stageEl?.focus()"
    >
      <div class="ct-track">
        <p class="ct-track-head">
          <span class="ct-track-name">{{ t.you }}</span>
          <span class="ct-pips" aria-hidden="true">
            <span v-for="(_, index) in params.hits" :key="index" class="ct-pip" :class="{ 'is-on': index <= reached, 'is-now': index === hitIdx }">{{ index + 1 }}</span>
          </span>
          <span class="ct-readout"><span>{{ t.frame }}</span> <span>{{ hitIdx >= 0 ? lf + 1 : 0 }}</span>/<span>{{ hitTotal }}</span></span>
        </p>
        <div class="ct-bar" :style="{ gridTemplateColumns: hitCols, '--ticks': hitTotal }">
          <span class="ct-seg ct-seg--startup"></span>
          <span class="ct-seg ct-seg--active"></span>
          <span class="ct-seg ct-seg--recovery"></span>
          <span class="ct-seg ct-seg--cancel"></span>
          <span class="ct-seg ct-seg--recovery"></span>
          <span class="ct-head" :style="{ left: `${(hitIdx >= 0 ? lf : 0) / hitTotal * 100}%` }"></span>
        </div>
        <div class="ct-legend" :style="{ gridTemplateColumns: hitCols }">
          <span class="ct-key ct-key--startup"><span>{{ t.startup }}</span> <span>{{ shown.startup }}</span><span>{{ t.frames }}</span></span>
          <span class="ct-key ct-key--active"><span>{{ t.active }}</span> <span>{{ shown.active }}</span><span>{{ t.frames }}</span></span>
          <span class="ct-key ct-key--recovery ct-legend-rec"><span>{{ t.recovery }}</span> <span>{{ shown.recovery }}</span><span>{{ t.frames }}</span></span>
          <span class="ct-key ct-key--cancel ct-legend-cancel"><span>{{ t.cancel }}</span> <span>{{ shown.cancel[0] }}–{{ shown.cancel[1] }}</span></span>
        </div>
      </div>

      <div class="ct-track">
        <p class="ct-track-head">
          <span class="ct-track-name">{{ t.enemy }}</span>
          <span class="ct-readout"><span>{{ t.frame }}</span> <span>{{ ef + 1 }}</span>/<span>{{ params.enemy.cycle }}</span></span>
        </p>
        <div class="ct-bar ct-bar--enemy" :style="{ gridTemplateColumns: enemyCols, '--ticks': params.enemy.cycle / 10 }">
          <span class="ct-seg ct-seg--idle"></span>
          <span class="ct-seg ct-seg--windup"></span>
          <span class="ct-seg ct-seg--iframe" :class="{ 'is-dodged': flash }"></span>
          <span class="ct-head ct-head--enemy" :style="{ left: `${ef / params.enemy.cycle * 100}%` }"></span>
        </div>
        <div class="ct-legend" :style="{ gridTemplateColumns: enemyCols }">
          <span></span>
          <span class="ct-key ct-key--windup"><span>{{ t.windup }}</span></span>
          <span class="ct-key ct-key--iframe ct-legend-iframe"><span>{{ t.iframeWindow }}</span> <span>{{ params.enemy.iframeWindow }}</span><span>{{ t.frames }}</span></span>
        </div>
      </div>
    </div>

    <template #stats>
      <span><span>{{ t.best }}</span> <span>{{ best }}</span>/<span>{{ params.hits.length }}</span></span>
      <span><span>{{ t.dodges }}</span> <span>{{ dodges }}</span></span>
      <span>{{ params.fps }} fps</span>
    </template>

    <template #controls>
      <button type="button" class="toy-btn toy-btn--primary" v-bind="press(attack)"><span>{{ t.attack }}</span> <kbd>{{ t.keyAttack }}</kbd></button>
      <button type="button" class="toy-btn" v-bind="press(dodge)"><span>{{ t.dodge }}</span> <kbd>{{ t.keyDodge }}</kbd></button>
    </template>
  </ToyShell>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ComboToyParams } from '@/data/v3/caseStudies'
import { toyUi } from '@/data/v3/copy'
import { useProgress } from '@/v3/progress'
import ToyShell from './ToyShell.vue'
import { isTyping, press, useFixedClock, useInView } from './loop'

const props = defineProps<{ params: ComboToyParams; what: string; locale: 'en' | 'zh' }>()
const emit = defineEmits<{ played: [] }>()
const t = computed(() => toyUi[props.locale])
const { fast } = useProgress()

const stageEl = ref<HTMLElement | null>(null)
const inView = useInView(stageEl)

const f = ref(0)
const hitIdx = ref(-1)
const lf = ref(0)
const dropped = ref(false)
const reached = ref(-1)
const best = ref(0)
const dodges = ref(0)
/** The enemy swing the last roll was spent on (one roll per swing). */
const dodgedCycle = ref(-1)
const flash = ref(false)
const started = ref(false)
const shake = ref(false)
const msg = ref<{ key: keyof typeof toyUi.en; n?: number; tone: 'ok' | 'bad' | '' }>({ key: 'comboStart', tone: '' })
let playedOnce = false

const shown = computed(() => props.params.hits[Math.max(0, hitIdx.value)])
const hitTotal = computed(() => shown.value.startup + shown.value.active + shown.value.recovery)
const hitCols = computed(() => {
  const h = shown.value
  return `${h.startup}fr ${h.active}fr ${h.cancel[0] - 1}fr ${h.cancel[1] - h.cancel[0] + 1}fr ${h.recovery - h.cancel[1]}fr`
})
const enemyCols = computed(() => {
  const e = props.params.enemy
  return `${e.cycle - e.windup}fr ${e.windup - e.iframeWindow}fr ${e.iframeWindow}fr`
})
const ef = computed(() => (f.value < props.params.enemy.firstDelay ? 0 : (f.value - props.params.enemy.firstDelay) % props.params.enemy.cycle))
const cycleNo = computed(() => (f.value < props.params.enemy.firstDelay ? -1 : Math.floor((f.value - props.params.enemy.firstDelay) / props.params.enemy.cycle)))
const feedback = computed(() => {
  const text = t.value[msg.value.key]
  return msg.value.n ? `${text} ${msg.value.n}${props.locale === 'zh' ? ' 段' : ''}` : text
})
const tone = computed(() => msg.value.tone)

function say(key: keyof typeof toyUi.en, tone: 'ok' | 'bad' | '' = '', n?: number) {
  msg.value = { key, tone, n }
}
function played() {
  if (playedOnce) return
  playedOnce = true
  emit('played')
}

function step() {
  f.value++
  if (hitIdx.value >= 0) {
    lf.value++
    if (lf.value >= hitTotal.value) {
      if (!dropped.value) {
        if (hitIdx.value === props.params.hits.length - 1) {
          say('comboDone', 'ok')
          played()
        } else {
          say('tooLate', 'bad')
        }
      }
      hitIdx.value = -1
      lf.value = 0
      dropped.value = false
    }
  }
  const e = props.params.enemy
  // Impact frame: a dodge spent early on this swing has already said so; otherwise no dodge = hit.
  if (cycleNo.value >= 0 && ef.value === e.cycle - 1 && dodgedCycle.value !== cycleNo.value) say('gotHit', 'bad')
}

const clock = useFixedClock(() => props.params.fps, step)
watch([started, inView], ([go, visible]) => (go && visible ? clock.start() : clock.stop()))

function begin() {
  if (!started.value) started.value = true
}

function attack() {
  begin()
  const hits = props.params.hits
  if (hitIdx.value < 0) {
    hitIdx.value = 0
    lf.value = 0
    dropped.value = false
    reached.value = 0
    best.value = Math.max(best.value, 1)
    say('hit', '', 1)
    return
  }
  if (dropped.value) return
  if (hitIdx.value === hits.length - 1) {
    say('lastHit')
    return
  }
  const h = hits[hitIdx.value]
  // 1-based recovery frame the press lands on (≤ 0 while still in startup or active).
  const rf = lf.value + 1 - h.startup - h.active
  if (rf < h.cancel[0]) {
    dropped.value = true
    say('tooEarly', 'bad')
  } else if (rf > h.cancel[1]) {
    dropped.value = true
    say('tooLate', 'bad')
  } else {
    hitIdx.value++
    lf.value = 0
    reached.value = hitIdx.value
    best.value = Math.max(best.value, hitIdx.value + 1)
    say('linked', 'ok', hitIdx.value + 1)
  }
}

function dodge() {
  begin()
  const e = props.params.enemy
  const cyc = cycleNo.value
  // Just after an impact the hit has already landed: rolling now is late.
  if (cyc >= 1 && ef.value < e.lateGrace && dodgedCycle.value !== cyc - 1) {
    dodgedCycle.value = cyc - 1
    say('dodgeLate', 'bad')
    return
  }
  if (cyc < 0 || dodgedCycle.value === cyc || ef.value < e.cycle - e.windup) {
    say('dodgeNone')
    return
  }
  dodgedCycle.value = cyc
  if (ef.value >= e.cycle - e.iframeWindow) {
    dodges.value++
    say('dodgeOk', 'ok')
    played()
    if (!fast.value) {
      shake.value = true
      flash.value = true
      window.setTimeout(() => { shake.value = false }, 140)
      window.setTimeout(() => { flash.value = false }, 260)
    }
  } else {
    say('dodgeEarly', 'bad')
  }
}

const claimed = (event: KeyboardEvent) => event.code === 'Space' || event.key === 'Shift'
function onKey(event: KeyboardEvent) {
  if (isTyping(event) || !claimed(event)) return
  event.preventDefault()
  if (event.repeat) return
  if (event.code === 'Space') attack()
  else dodge()
}
function onKeyUp(event: KeyboardEvent) {
  if (claimed(event)) event.preventDefault()
}
</script>

<style scoped>
.ct { display: grid; gap: 14px; padding: 4px 0 2px; outline-offset: 6px; }
.ct.is-shake { animation: ct-shake 140ms steps(4, end); }
@keyframes ct-shake {
  0% { transform: translate(2px, -1px); }
  25% { transform: translate(-2px, 1px); }
  50% { transform: translate(1px, 1px); }
  75% { transform: translate(-1px, -1px); }
  100% { transform: none; }
}
.ct-track-head { margin-bottom: 6px !important; display: flex; align-items: center; gap: 12px; font-size: 0.92rem !important; }
.ct-track-name { font-weight: 700; }
.ct-readout { margin-left: auto; color: var(--muted); font-variant-numeric: tabular-nums; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
.ct-pips { display: inline-flex; gap: 4px; }
.ct-pip {
  width: 22px;
  height: 22px;
  display: inline-grid;
  place-items: center;
  border: 2px solid var(--line);
  color: var(--muted);
  font-family: "Chakra Petch", sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1;
}
.ct-pip.is-on { border-color: var(--accent); color: var(--on-accent); background: var(--accent); }
.ct-pip.is-now { box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent); }

.ct-bar {
  position: relative;
  height: 34px;
  display: grid;
  border: 1px solid var(--line);
  background: rgba(0, 0, 0, 0.25);
}
/* One tick per frame (enemy: one per 10 frames). */
.ct-bar::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.14) 0 1px, transparent 1px calc(100% / var(--ticks)));
}
.ct-seg { display: block; }
.ct-seg--startup { background: rgba(170, 176, 200, 0.35); }
.ct-seg--active { background: #e2bd72; }
.ct-seg--recovery { background: rgba(58, 99, 216, 0.45); }
.ct-seg--cancel { background: repeating-linear-gradient(-45deg, #3a63d8 0 6px, #5d84ee 6px 12px); box-shadow: inset 0 0 0 2px #9db6ff; }
.ct-seg--idle { background: transparent; }
.ct-seg--windup { background: rgba(200, 69, 47, 0.35); }
.ct-seg--iframe { background: repeating-linear-gradient(-45deg, #2f9c7e 0 6px, #48c29f 6px 12px); box-shadow: inset 0 0 0 2px #a8f0d8; }
.ct-seg--iframe.is-dodged { background: #a8f0d8; }
.ct-head {
  position: absolute;
  top: -5px;
  bottom: -5px;
  width: 3px;
  margin-left: -1px;
  z-index: 1;
  background: #fff6dc;
  box-shadow: 0 0 0 1px #131a2e;
}
.ct-head--enemy { background: #ffb19f; }

.ct-legend { margin-top: 4px; display: grid; color: var(--muted); font-size: 0.78rem; line-height: 1.3; }
.ct-legend > span { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: clip; }
.ct-legend-rec { grid-column: 3 / span 3; }
.ct-legend-cancel { grid-column: 4; grid-row: 2; color: #9db6ff; }
.ct-legend-iframe { grid-column: 2 / span 2; justify-self: end; color: #a8f0d8; }

/* Narrow screens: the legend stops tracking segment widths and becomes a wrapping key with swatches. */
@media (max-width: 620px) {
  .ct-legend { display: flex !important; flex-wrap: wrap; gap: 2px 12px; font-size: 0.78rem; }
  .ct-legend > span:empty { display: none; }
  .ct-key { display: inline-flex; align-items: center; gap: 4px; }
  .ct-key::before { content: ""; width: 10px; height: 10px; flex: none; }
  .ct-key--startup::before { background: rgba(170, 176, 200, 0.6); }
  .ct-key--active::before { background: #e2bd72; }
  .ct-key--recovery::before { background: rgba(58, 99, 216, 0.7); }
  .ct-key--cancel::before { background: #5d84ee; box-shadow: inset 0 0 0 1px #9db6ff; }
  .ct-key--windup::before { background: rgba(200, 69, 47, 0.6); }
  .ct-key--iframe::before { background: #48c29f; box-shadow: inset 0 0 0 1px #a8f0d8; }
}
@media (prefers-reduced-motion: reduce) {
  .ct.is-shake { animation: none; }
}
</style>
