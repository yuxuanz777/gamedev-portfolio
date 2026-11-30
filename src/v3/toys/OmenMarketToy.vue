<template>
  <ToyShell kind="omen" :label="t.label" :what="t.what" :demo="t.demo" :feedback="feedback" :tone="tone" @keydown="onKey">
    <div ref="stageEl" class="om" :class="{ 'is-shake': shake }" tabindex="0" :aria-label="t.keys">
      <!-- Top bar: the stock, the price, your position, the Inspector's attention. -->
      <div class="om-top">
        <p class="om-stock">
          <span class="om-stock-name">{{ L(M.stock, locale) }}</span>
          <span class="om-price" :class="lastDir > 0 ? 'is-up' : lastDir < 0 ? 'is-down' : ''">{{ price.toFixed(2) }}</span>
          <span class="om-clock">{{ Math.min(M.ticks, Math.floor(tick)) }}/{{ M.ticks }}</span>
        </p>
        <div class="om-attn" :title="t.attention">
          <span class="om-attn-label">{{ t.attention }}</span>
          <span class="om-attn-bar"><span :style="{ width: `${attention}%` }"></span></span>
        </div>
      </div>

      <div class="om-board">
        <canvas ref="canvasEl" class="om-chart" width="640" height="260" aria-hidden="true"></canvas>
        <!-- The crystal ball (Far Sight): omens appear here. -->
        <figure class="om-ball" :class="{ 'is-lit': Boolean(omenShown), 'is-blur': omenShown?.blur }">
          <img src="/img/projects/mage/prop-crystal-ball.webp" alt="" />
          <figcaption v-if="omenShown" aria-live="polite">{{ L(omenShown.text, locale) }}</figcaption>
        </figure>
        <!-- The owl with the news (or the letter pulled early with Time Stop). -->
        <figure v-if="owl" class="om-owl" :class="{ 'is-still': motionOff, 'is-early': owl.early }" aria-live="polite">
          <img src="/img/projects/mage/prop-news-owl.webp" alt="" />
          <figcaption><span class="om-owl-tag">{{ owl.early ? t.pulled : t.extra }}</span> {{ owl.early ? L(owl.text, locale) : bareNews(L(owl.text, locale)) }}</figcaption>
        </figure>
      </div>

      <!-- Close: one attribution card per event. -->
      <div v-if="phase === 'done'" class="om-close" role="dialog" :aria-label="t.close">
        <h4>{{ t.close }} <span class="om-total" :class="total >= 0 ? 'is-up' : 'is-down'">{{ fmtPct(total) }}</span></h4>
        <ul>
          <li v-for="c in cards" :key="c.id" class="om-card" :class="`is-${c.lesson}`">
            <p class="om-card-lesson">{{ t.lessons[c.lesson] }}</p>
            <p class="om-card-news">{{ L(c.news, locale) }}</p>
            <p class="om-card-text">{{ c.text }}</p>
          </li>
        </ul>
        <p v-if="endedEarly" class="om-early-end">{{ t.caught }}</p>
      </div>
    </div>

    <template #stats>
      <span><span>{{ t.position }}</span> <span>{{ holding ? t.long : t.flat }}</span></span>
      <span v-if="holding"><span>{{ t.pnl }}</span> <span :class="openPnl >= 0 ? 'om-up' : 'om-down'">{{ fmtPct(openPnl) }}</span></span>
    </template>

    <template #controls>
      <button v-if="phase !== 'running'" type="button" class="toy-btn toy-btn--primary" @click="start">{{ phase === 'done' ? t.again : t.start }} <kbd>Enter</kbd></button>
      <template v-else>
        <button type="button" class="toy-btn om-buy" :disabled="holding" v-bind="press(buy)">{{ t.buy }} <kbd>B</kbd></button>
        <button type="button" class="toy-btn om-sell" :disabled="!holding" v-bind="press(sell)">{{ t.sell }} <kbd>S</kbd></button>
        <button type="button" class="toy-btn om-spell" :disabled="farSight <= 0" v-bind="press(castFarSight)">{{ t.farSight }} ×{{ farSight }} <kbd>1</kbd></button>
        <button type="button" class="toy-btn om-spell" :disabled="timeStops <= 0" v-bind="press(castTimeStop)">{{ t.timeStop }} ×{{ timeStops }} <kbd>2</kbd></button>
      </template>
    </template>
  </ToyShell>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { L, type Localized } from '@/data/v3/caseStudies'
import { OMEN_MODEL as M, type OmenEvent } from '@/data/v3/omenModel'
import { playEvent } from '@/audio/sfx'
import ToyShell from './ToyShell.vue'
import { isTyping, press } from './loop'

/** The news text starts with "EXTRA:" / "号外："; the tag beside it already says so. */
const bareNews = (text: string) => text.replace(/^(EXTRA:\s*|号外：)/, '')
const props = defineProps<{ locale: 'en' | 'zh'; still: boolean }>()
const emit = defineEmits<{ played: [] }>()

type Lesson = 'missed' | 'early' | 'idle' | 'chase' | 'rumour'
const T = {
  en: {
    label: 'Ahead of the paper', what: '',
    demo: 'Demo model, not measured in game', keys: 'B buy, S sell, 1 Far Sight, 2 Time Stop, Enter start',
    start: 'Open the market', again: 'Play again', buy: 'Buy', sell: 'Sell', farSight: 'Far Sight', timeStop: 'Time Stop',
    attention: 'Inspector’s attention', extra: 'EXTRA', pulled: 'Pulled early', position: 'Position', long: 'holding', flat: 'none', pnl: 'P&L',
    close: 'Closing ledger', caught: 'The Inspector noticed you: the session ended early.',
    idleMsg: 'Watch the crystal ball, read the signs, and buy before the news breaks.', omenMsg: 'An omen in the crystal ball…', newsMsg: 'The owl has the news.',
    fsMsg: 'Far Sight: the next omen will show at once, and clearly.', tsMsg: 'Time Stop: you read the next paper before it is out.', noLetter: 'No paper left to pull.',
    lessons: { missed: 'Didn’t notice', early: 'Ahead of the paper, and acted', idle: 'Ahead of the paper, but didn’t move', chase: 'Chased the paper', rumour: 'A rumour' } as Record<Lesson, string>
  },
  zh: {
    label: '比报纸早一步', what: '',
    demo: '演示模型，非游戏实测', keys: 'B 买入，S 卖出，1 千里眼，2 时停，Enter 开盘',
    start: '开盘', again: '再来一局', buy: '买入', sell: '卖出', farSight: '千里眼', timeStop: '时停',
    attention: '监察官留意度', extra: '号外', pulled: '提前抽出', position: '持仓', long: '持有', flat: '空仓', pnl: '盈亏',
    close: '收盘账本', caught: '监察官注意到你了：这局提前结束。',
    idleMsg: '盯着水晶球，判断局势，在号外之前买入。', omenMsg: '水晶球里有了前兆……', newsMsg: '猫头鹰送来了号外。',
    fsMsg: '千里眼：下一个前兆会立刻出现，而且看得清。', tsMsg: '时停：你提前读到了下一张号外。', noLetter: '已经没有号外可抽了。',
    lessons: { missed: '没注意', early: '早于报纸且下手', idle: '早于报纸但没动', chase: '追报纸', rumour: '谣言' } as Record<Lesson, string>
  }
}
const t = computed(() => T[props.locale])
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const motionOff = computed(() => reduced || props.still)

/* ---------- Price path (precomputed per session, seeded) ---------- */
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
function eventOffset(e: OmenEvent, time: number) {
  let v = 0
  if (e.rumour) {
    const a = smooth((time - e.newsAt) / M.jumpTicks)
    const back = smooth((time - e.newsAt - M.jumpTicks - 2) / M.rumourRevertTicks)
    return e.dir * M.rumourJump * (a - back)
  }
  if (e.omenAt !== null) {
    const span = e.newsAt - e.omenAt
    const x = Math.min(1, Math.max(0, (time - e.omenAt) / span))
    v += M.informed * x * x
  }
  v += M.jump * smooth((time - e.newsAt) / M.jumpTicks)
  const t0 = e.newsAt + M.jumpTicks
  v += M.overshoot * smooth((time - t0) / M.overshootTicks)
  v -= M.retrace * smooth((time - t0 - M.overshootTicks) / M.retraceTicks)
  return e.dir * v
}
let path: number[] = []
function buildPath(seed: number) {
  let s = seed
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const steps = M.ticks * M.substeps
  let walk = 0
  path = []
  for (let k = 0; k <= steps; k++) {
    if (k % M.substeps === 0) walk += (rand() - 0.5) * 2 * M.noise
    const time = k / M.substeps
    const ev = M.events.reduce((sum, e) => sum + eventOffset(e, time), 0)
    path.push(M.start * Math.exp(walk + ev + (rand() - 0.5) * M.noise * 0.6))
  }
}
const priceAt = (time: number) => path[Math.min(path.length - 1, Math.max(0, Math.round(time * M.substeps)))]

/* ---------- Session state ---------- */
const phase = ref<'ready' | 'running' | 'done'>('ready')
const tick = ref(0)
const price = ref(M.start)
const lastDir = ref(0)
const attention = ref(M.attentionStart)
const farSight = ref(M.farSightUses)
const timeStops = ref(M.timeStopUses)
const farSightArmed = ref(false)
const shake = ref(false)
const endedEarly = ref(false)
interface Trade { buy: number; sell: number | null; entry: number; exit: number | null }
const trades = ref<Trade[]>([])
const holding = computed(() => trades.value.some((tr) => tr.sell === null))
const openPnl = computed(() => {
  const tr = trades.value.find((x) => x.sell === null)
  return tr ? price.value / tr.entry - 1 : 0
})
/** When each omen became visible (tick), and whether it was clear; news shown so far; letters pulled early. */
const omenSeen = ref<Record<string, { at: number; blur: boolean }>>({})
const pulled = ref<Set<string>>(new Set())
const newsDone = ref<Set<string>>(new Set())
const omenShown = ref<{ text: Localized; blur: boolean } | null>(null)
const owl = ref<{ text: Localized; early: boolean } | null>(null)
const msg = ref<{ text: string; tone: 'ok' | 'bad' | '' }>({ text: '', tone: '' })
const feedback = computed(() => msg.value.text || t.value.idleMsg)
const tone = computed(() => msg.value.tone)
const say = (text: string, tn: 'ok' | 'bad' | '' = '') => { msg.value = { text, tone: tn } }
let owlTimer = 0

function start() {
  buildPath(1 + Math.floor(Math.random() * 100000))
  phase.value = 'running'
  tick.value = 0
  price.value = M.start
  attention.value = M.attentionStart
  farSight.value = M.farSightUses
  timeStops.value = M.timeStopUses
  farSightArmed.value = false
  endedEarly.value = false
  trades.value = []
  omenSeen.value = {}
  pulled.value = new Set()
  newsDone.value = new Set()
  omenShown.value = null
  owl.value = null
  say('')
  stageEl.value?.focus({ preventScroll: true })
  last = performance.now()
  raf = requestAnimationFrame(frame)
}

let raf = 0
let last = 0
function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  const prev = tick.value
  tick.value = Math.min(M.ticks, tick.value + dt)
  const p = priceAt(tick.value)
  lastDir.value = Math.sign(p - price.value) || lastDir.value
  price.value = p
  for (const e of M.events) {
    // Omens: shown after a delay and blurred, or at once and clear when Far Sight is armed.
    if (e.omenAt !== null && !omenSeen.value[e.id]) {
      const armed = farSightArmed.value
      const at = armed ? e.omenAt : e.omenAt + M.omenDelay
      if (tick.value >= at) {
        omenSeen.value = { ...omenSeen.value, [e.id]: { at, blur: !armed } }
        omenShown.value = { text: e.omen!, blur: !armed }
        if (armed) farSightArmed.value = false
        say(t.value.omenMsg)
      }
    }
    // News: the owl arrives and the price jumps.
    if (prev < e.newsAt && tick.value >= e.newsAt && !newsDone.value.has(e.id)) {
      newsDone.value = new Set([...newsDone.value, e.id])
      showOwl(e.news, false)
      say(t.value.newsMsg)
      if (!motionOff.value) {
        shake.value = true
        window.setTimeout(() => { shake.value = false }, 160)
      }
      if (omenShown.value && e.omen && omenShown.value.text === e.omen) omenShown.value = null
    }
  }
  draw()
  if (tick.value >= M.ticks) finish()
  else raf = requestAnimationFrame(frame)
}

function showOwl(text: Localized, early: boolean) {
  owl.value = { text, early }
  window.clearTimeout(owlTimer)
  owlTimer = window.setTimeout(() => { owl.value = null }, 3600)
}

function buy() {
  if (phase.value !== 'running' || holding.value) return
  trades.value = [...trades.value, { buy: tick.value, sell: null, entry: price.value, exit: null }]
  playEvent('coin')
}
function sell() {
  if (phase.value !== 'running' || !holding.value) return
  trades.value = trades.value.map((tr) => (tr.sell === null ? { ...tr, sell: tick.value, exit: price.value } : tr))
  playEvent('tab')
}
function castFarSight() {
  if (phase.value !== 'running' || farSight.value <= 0) return
  farSight.value--
  farSightArmed.value = true
  say(t.value.fsMsg, 'ok')
}
function castTimeStop() {
  if (phase.value !== 'running' || timeStops.value <= 0) return
  const next = M.events.find((e) => e.newsAt > tick.value && !pulled.value.has(e.id))
  if (!next) {
    say(t.value.noLetter)
    return
  }
  timeStops.value--
  pulled.value = new Set([...pulled.value, next.id])
  attention.value = Math.min(100, attention.value + M.attentionPerStop)
  showOwl(next.news, true)
  say(t.value.tsMsg, 'ok')
  if (attention.value >= 100) {
    endedEarly.value = true
    finish()
  }
}

function finish() {
  cancelAnimationFrame(raf)
  trades.value = trades.value.map((tr) => (tr.sell === null ? { ...tr, sell: tick.value, exit: price.value } : tr))
  phase.value = 'done'
  say(endedEarly.value ? t.value.caught : '', endedEarly.value ? 'bad' : '')
  playEvent('quest')
  emit('played')
  draw()
}

/* ---------- Closing ledger ---------- */
const fmtPct = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x * 100).toFixed(1)}%`
const total = computed(() => trades.value.reduce((acc, tr) => acc * ((tr.exit ?? price.value) / tr.entry), 1) - 1)
const cards = computed(() => {
  const zh = props.locale === 'zh'
  const out: { id: string; lesson: Lesson; news: Localized; text: string }[] = []
  for (const e of M.events) {
    if (e.newsAt > tick.value) continue
    const heldAt = (time: number) => trades.value.find((tr) => tr.buy <= time && (tr.sell === null || tr.sell > time))
    const pct = (tr: Trade) => (tr.exit ?? price.value) / tr.entry - 1
    const seen = omenSeen.value[e.id] || pulled.value.has(e.id) ? true : false
    const chase = trades.value.find((tr) => tr.buy > e.newsAt && tr.buy <= e.newsAt + M.chaseWindow)
    if (e.rumour) {
      if (chase) out.push({ id: e.id, lesson: 'chase', news: e.news, text: zh ? `谣言没有前兆。你看到号外才追进去，${fmtPct(pct(chase))}。` : `Rumours have no omen. You bought after the paper: ${fmtPct(pct(chase))}.` })
      else out.push({ id: e.id, lesson: 'rumour', news: e.news, text: zh ? '谣言没有前兆，只有跳价；追进去的人跟着回落。' : 'A rumour has no omen, only the jump; whoever chases it falls back with it.' })
      continue
    }
    const held = heldAt(e.newsAt)
    if (e.dir > 0) {
      if (held) out.push({ id: e.id, lesson: 'early', news: e.news, text: zh ? `你比报纸早了 ${Math.max(1, Math.round(e.newsAt - held.buy))} 拍，${fmtPct(pct(held))}。` : `You were ${Math.max(1, Math.round(e.newsAt - held.buy))} ticks ahead of the paper: ${fmtPct(pct(held))}.` })
      else if (chase) out.push({ id: e.id, lesson: 'chase', news: e.news, text: zh ? `你看到号外才追进去，${fmtPct(pct(chase))}。` : `You bought after the paper: ${fmtPct(pct(chase))}.` })
      else if (seen) out.push({ id: e.id, lesson: 'idle', news: e.news, text: zh ? '你看见了前兆，但没动。' : 'You saw the omen, but didn’t move.' })
      else out.push({ id: e.id, lesson: 'missed', news: e.news, text: zh ? '这件事你没注意到。' : 'You didn’t notice this one.' })
    } else {
      const drop = priceAt(e.newsAt + M.jumpTicks + M.overshootTicks) / priceAt(e.newsAt - 0.25) - 1
      const soldEarly = trades.value.find((tr) => tr.sell !== null && e.omenAt !== null && tr.sell >= e.omenAt && tr.sell < e.newsAt)
      if (held) out.push({ id: e.id, lesson: 'missed', news: e.news, text: zh ? `号外一出你还拿着，跌了 ${fmtPct(drop)}。` : `You were still holding when the paper came out: ${fmtPct(drop)}.` })
      else if (soldEarly) out.push({ id: e.id, lesson: 'early', news: e.news, text: zh ? `你比报纸早 ${Math.max(1, Math.round(e.newsAt - (soldEarly.sell ?? 0)))} 拍离场，躲过了 ${fmtPct(drop)}。` : `You got out ${Math.max(1, Math.round(e.newsAt - (soldEarly.sell ?? 0)))} ticks ahead of the paper and dodged ${fmtPct(drop)}.` })
      else if (chase) out.push({ id: e.id, lesson: 'chase', news: e.news, text: zh ? `你看到号外才进场，${fmtPct(pct(chase))}。` : `You bought after the paper: ${fmtPct(pct(chase))}.` })
      else if (seen) out.push({ id: e.id, lesson: 'idle', news: e.news, text: zh ? '你看见了前兆，但没动；手里没货，这次没事。' : 'You saw the omen and didn’t move; with nothing in hand, nothing was lost.' })
      else out.push({ id: e.id, lesson: 'missed', news: e.news, text: zh ? '这件事你没注意到。' : 'You didn’t notice this one.' })
    }
  }
  return out
})

/* ---------- Drawing: candles on paper ---------- */
const canvasEl = ref<HTMLCanvasElement | null>(null)
const stageEl = ref<HTMLElement | null>(null)
/**
 * The chart is drawn in 640 × 260 logical units; the canvas itself is sized to its on-screen width × devicePixelRatio
 * (P13 §2), so it stays sharp when the page is wide or the screen is dense.
 */
const LW = 640
const LH = 260
function fitCanvas(cv: HTMLCanvasElement) {
  const k = Math.max(1, (cv.clientWidth * (window.devicePixelRatio || 1)) / LW)
  const w = Math.round(LW * k)
  if (cv.width !== w) {
    cv.width = w
    cv.height = Math.round(LH * k)
  }
  return cv.width / LW
}
function draw() {
  const cv = canvasEl.value
  const ctx = cv?.getContext('2d')
  if (!cv || !ctx) return
  const k = fitCanvas(cv)
  ctx.setTransform(k, 0, 0, k, 0, 0)
  const W = LW
  const H = LH
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f2e6c8'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(59, 42, 30, 0.12)'
  ctx.lineWidth = 1
  for (let y = 20; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke() }
  if (!path.length) return
  const shown = Math.min(M.ticks, Math.floor(tick.value) + 1)
  const all = path.slice(0, Math.round(tick.value * M.substeps) + 1)
  const lo = Math.min(...path) * 0.995
  const hi = Math.max(...path) * 1.005
  const y = (v: number) => H - 14 - ((v - lo) / (hi - lo)) * (H - 28)
  const cw = W / M.ticks
  // News markers.
  for (const e of M.events) {
    if (tick.value < e.newsAt) continue
    const x = e.newsAt * cw
    ctx.strokeStyle = 'rgba(107, 95, 199, 0.55)'
    ctx.setLineDash([4, 4])
    ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, H - 6); ctx.stroke()
    ctx.setLineDash([])
  }
  for (let i = 0; i < shown; i++) {
    const seg = all.slice(i * M.substeps, (i + 1) * M.substeps + 1)
    if (!seg.length) break
    const o = seg[0]
    const c = seg[seg.length - 1]
    const h = Math.max(...seg)
    const l = Math.min(...seg)
    const up = c >= o
    // Red rises, green falls, as in the game.
    ctx.strokeStyle = ctx.fillStyle = up ? '#c8423a' : '#3f8f5a'
    const x = i * cw + cw / 2
    ctx.beginPath(); ctx.moveTo(x + 0.5, y(h)); ctx.lineTo(x + 0.5, y(l)); ctx.stroke()
    const top = y(Math.max(o, c))
    ctx.fillRect(i * cw + 2, top, cw - 4, Math.max(1.5, y(Math.min(o, c)) - top))
  }
  // Your trades.
  for (const tr of trades.value) {
    ctx.fillStyle = '#3b2a1e'
    ctx.beginPath(); ctx.arc(tr.buy * cw, y(tr.entry), 5, 0, Math.PI * 2); ctx.fill()
    if (tr.sell !== null && tr.exit !== null) {
      ctx.strokeStyle = '#3b2a1e'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(tr.sell * cw, y(tr.exit), 5, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1
    }
  }
}

function onKey(event: KeyboardEvent) {
  if (isTyping(event)) return
  const k = event.key.toLowerCase()
  if (event.key === 'Enter' && phase.value !== 'running' && (event.target as HTMLElement).tagName !== 'BUTTON') { event.preventDefault(); start(); return }
  if (phase.value !== 'running') return
  if (k === 'b') buy()
  else if (k === 's') sell()
  else if (k === '1') castFarSight()
  else if (k === '2') castTimeStop()
  else return
  event.preventDefault()
}

let resizeObs: ResizeObserver | null = null
onMounted(() => {
  draw()
  if (canvasEl.value && 'ResizeObserver' in window) {
    resizeObs = new ResizeObserver(() => draw())
    resizeObs.observe(canvasEl.value)
  }
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); window.clearTimeout(owlTimer); resizeObs?.disconnect() })
defineExpose({ start, buy, sell, castFarSight, castTimeStop })
</script>

<style scoped>
.om { position: relative; display: grid; gap: 10px; outline-offset: 4px; }
.om.is-shake { animation: om-shake 160ms steps(4, end); }
@keyframes om-shake { 25% { transform: translate(3px, -1px); } 50% { transform: translate(-3px, 1px); } 75% { transform: translate(2px, 0); } }
.om-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; }
.om-stock { display: flex; align-items: baseline; gap: 10px; }
.om-stock-name { font-weight: 700; }
.om-price { font-family: "Chakra Petch", sans-serif; font-size: 1.3rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.om-price.is-up, .om-up { color: #c8423a; }
.om-price.is-down, .om-down { color: #3f8f5a; }
.om-clock { color: var(--muted); font-family: "Chakra Petch", sans-serif; font-size: 0.85rem; }
.om-attn { display: flex; align-items: center; gap: 8px; font-size: 0.82rem; }
.om-attn-bar { width: 120px; height: 10px; border: 1px solid #3b2a1e; background: #f2e6c8; }
.om-attn-bar span { display: block; height: 100%; background: linear-gradient(90deg, #e0b24a, #c8423a); transition: width 300ms; }
.om-board { position: relative; border: 2px solid #8a5a3b; border-radius: 4px; overflow: hidden; background: #f2e6c8; }
.om-chart { display: block; width: 100%; height: auto; }
.om-ball { position: absolute; left: 8px; bottom: 8px; margin: 0; display: flex; align-items: flex-end; gap: 8px; max-width: 70%; }
.om-ball img { width: 72px; height: auto; filter: grayscale(0.4) brightness(0.9); transition: filter 300ms; }
.om-ball.is-lit img { filter: drop-shadow(0 0 10px rgba(107, 95, 199, 0.9)); }
.om-ball figcaption { padding: 6px 10px; color: #f2e6c8; background: rgba(43, 33, 60, 0.92); border: 1px solid #6b5fc7; border-radius: 8px; font-size: 0.9rem; line-height: 1.4; }
.om-ball.is-blur figcaption { filter: blur(1.4px); }
.om-owl { position: absolute; right: 8px; top: 8px; margin: 0; max-width: 62%; display: flex; align-items: flex-start; gap: 8px; animation: om-owl 520ms cubic-bezier(0.2, 1.2, 0.4, 1); }
.om-owl.is-still { animation: none; }
@keyframes om-owl { from { transform: translate(120%, -30%) rotate(8deg); opacity: 0; } to { transform: none; opacity: 1; } }
.om-owl img { width: 64px; height: auto; }
.om-owl figcaption { padding: 6px 10px; color: #3b2a1e; background: #fffaf0; border: 2px solid #3b2a1e; font-size: 0.88rem; font-weight: 700; line-height: 1.4; box-shadow: 3px 3px 0 rgba(59, 42, 30, 0.25); }
.om-owl.is-early figcaption { border-style: dashed; }
.om-owl-tag { color: #c8423a; }
.om-close { padding: 14px 16px; border: 2px solid #3b2a1e; border-radius: 4px; background: #fffaf0; box-shadow: 4px 4px 0 rgba(59, 42, 30, 0.2); }
.om-close h4 { margin: 0; display: flex; justify-content: space-between; font-size: 1.1rem; }
.om-total.is-up { color: #c8423a; }
.om-total.is-down { color: #3f8f5a; }
.om-close ul { margin: 10px 0 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.om-card { padding: 8px 12px; border-left: 4px solid #8a5a3b; background: #f2e6c8; }
.om-card.is-early { border-left-color: #c8423a; }
.om-card.is-chase { border-left-color: #3f8f5a; }
.om-card.is-idle { border-left-color: #6b5fc7; }
.om-card-lesson { font-weight: 800; }
.om-card-news { color: var(--muted); font-size: 0.82rem; }
.om-card-text { font-size: 0.95rem; }
.om-early-end { margin-top: 8px !important; color: #c8423a; font-weight: 700; }
.toy .om-buy { border-color: #c8423a; }
.toy .om-sell { border-color: #3f8f5a; }
.toy .om-spell { border-color: #6b5fc7; }
@media (max-width: 620px) {
  .om-ball img { width: 52px; }
  .om-ball figcaption, .om-owl figcaption { font-size: 0.8rem; }
  .om-owl img { width: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .om.is-shake, .om-owl { animation: none; }
}
</style>
