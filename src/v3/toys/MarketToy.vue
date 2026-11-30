<template>
  <ToyShell kind="market" :label="t.toyLabel" :what="what" :demo="t.demo" :feedback="feedback" :tone="tone">
    <div ref="stageEl" class="mt">
      <p class="mt-hud">
        <span class="mt-hud-item"><span>{{ t.round }}</span> <strong>{{ round }}/{{ params.rounds }}</strong></span>
        <span class="mt-hud-item"><span>{{ t.balance }}</span> <strong>${{ balance }}</strong></span>
        <span class="mt-hud-item"><span>{{ t.library }}</span> <strong>${{ libraryValue }}</strong></span>
        <span v-if="trend" class="mt-trend"><span>{{ genreName(trend) }}</span> <span>{{ t.trendUp }}</span></span>
      </p>

      <ul class="mt-list">
        <li v-for="game in games" :key="game.id" class="mt-row" :class="{ 'is-owned': game.owned, 'is-flash': game.flash && !fast }">
          <span class="mt-cover" :style="{ '--cover': game.color }" aria-hidden="true">{{ initial(game) }}</span>
          <span class="mt-name">
            <span class="mt-title">{{ L(game.name, locale) }}</span>
            <span class="mt-tags">
              <span class="mt-genre">{{ genreName(game.genre) }}</span>
              <span v-if="game.event === 'sale'" class="mt-event mt-event--sale"><span>{{ t.sale }}</span> <span>-{{ salePct }}%</span></span>
              <span v-if="game.event === 'hot'" class="mt-event mt-event--hot">{{ t.hot }}</span>
              <span v-if="game.owned" class="mt-owned">{{ t.owned }}</span>
            </span>
          </span>
          <svg class="mt-spark" :viewBox="`0 0 ${sparkW} 28`" preserveAspectRatio="none" aria-hidden="true">
            <polyline :points="spark(game.history)" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" />
          </svg>
          <span class="mt-price">
            <strong>${{ game.price }}</strong>
            <span class="mt-delta" :class="delta(game) >= 0 ? 'is-up' : 'is-down'">{{ delta(game) >= 0 ? '+' : '' }}{{ delta(game) }}%</span>
          </span>
          <button
            type="button"
            class="toy-btn mt-trade"
            :class="game.owned ? '' : 'toy-btn--primary'"
            :disabled="ended || (!game.owned && balance < game.price)"
            @click="trade(game)"
          >
            <span>{{ game.owned ? t.sell : t.buy }}</span>
            <span class="mt-trade-name">{{ L(game.name, locale) }}</span>
          </button>
        </li>
      </ul>

      <div v-if="ended" class="mt-result">
        <p class="mt-result-title">{{ t.settle }}</p>
        <p>
          <span>{{ t.library }}</span> <strong>${{ libraryValue }}</strong>
          <span class="mt-muted"><span>{{ ownedCount }}</span> <span>{{ t.gamesOwned }}</span></span>
        </p>
        <p><span>{{ t.balance }}</span> <strong>${{ balance }}</strong></p>
        <p>
          <span>{{ t.total }}</span> <strong>${{ libraryValue + balance }}</strong>
          <span class="mt-muted"><span>{{ t.startedWith }}</span> <span>${{ params.balance }}</span></span>
        </p>
      </div>
    </div>

    <template #controls>
      <button v-if="!started || ended" type="button" class="toy-btn toy-btn--primary" @click="openMarket">{{ ended ? t.again : t.open }}</button>
      <template v-else>
        <button type="button" class="toy-btn" @click="paused = !paused">{{ paused ? t.resume : t.pause }}</button>
        <button type="button" class="toy-btn" :disabled="!paused" @click="tickOnce">{{ t.step }}</button>
      </template>
    </template>
  </ToyShell>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { L, type MarketGame, type MarketToyParams } from '@/data/v3/caseStudies'
import { toyUi } from '@/data/v3/copy'
import { useProgress } from '@/v3/progress'
import { slowmo } from '@/v3/wipe'
import ToyShell from './ToyShell.vue'
import { useInView } from './loop'

interface GameState extends MarketGame {
  value: number
  history: number[]
  owned: boolean
  event: 'sale' | 'hot' | null
  flash: boolean
}

const props = defineProps<{ params: MarketToyParams; what: string; locale: 'en' | 'zh' }>()
const emit = defineEmits<{ played: [] }>()
const t = computed(() => toyUi[props.locale])
const { fast } = useProgress()

const stageEl = ref<HTMLElement | null>(null)
const inView = useInView(stageEl)

const games = reactive<GameState[]>([])
const balance = ref(0)
const round = ref(0)
const started = ref(false)
const paused = ref(false)
const ended = ref(false)
const trend = ref<string | null>(null)
const msg = ref<{ key: keyof typeof toyUi.en; extra?: string; tone: 'ok' | 'bad' | '' }>({ key: 'marketStart', tone: '' })
let playedOnce = false
let timer = 0

const sparkW = computed(() => props.params.rounds * 10)
const salePct = computed(() => Math.round((1 - props.params.events.sale.factor) * 100))
const libraryValue = computed(() => games.filter((g) => g.owned).reduce((sum, g) => sum + g.price, 0))
const ownedCount = computed(() => games.filter((g) => g.owned).length)
const feedback = computed(() => `${t.value[msg.value.key]}${msg.value.extra ?? ''}`)
const tone = computed(() => msg.value.tone)

const genreName = (id: string) => {
  const genre = props.params.genres.find((g) => g.id === id)
  return genre ? L(genre.name, props.locale) : id
}
/** Cover monogram: first letters of the first two words ("Elden Civilization" → EC). */
const initial = (game: GameState) => L(game.name, 'en').split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join('')
const delta = (game: GameState) => {
  const prev = game.history[game.history.length - 2]
  return prev ? Math.round((game.price / prev - 1) * 100) : 0
}
function spark(history: number[]) {
  const min = Math.min(...history)
  const max = Math.max(...history)
  const span = Math.max(1, max - min)
  return history.map((v, i) => `${i * 10},${(26 - ((v - min) / span) * 24).toFixed(1)}`).join(' ')
}

function reset() {
  games.splice(0, games.length, ...props.params.games.map((g) => ({ ...g, value: g.price, history: [g.price], owned: false, event: null, flash: false })))
  balance.value = props.params.balance
  round.value = 0
  started.value = false
  paused.value = false
  ended.value = false
  trend.value = null
  msg.value = { key: 'marketStart', tone: '' }
}

/** One tick = one round: drift, the round's hot genre, then the random events. */
function tickOnce() {
  if (ended.value) return
  const p = props.params
  round.value++
  trend.value = p.genres[Math.floor(Math.random() * p.genres.length)].id
  msg.value = { key: 'marketStart', tone: '' }
  let news: typeof msg.value | null = null
  for (const g of games) {
    const drift = (Math.random() * 2 - 1) * p.volatility + (g.genre === trend.value ? p.trendBoost : 0)
    g.value = Math.max(5, g.value * (1 + drift))
    g.event = null
    const roll = Math.random()
    if (roll < p.events.sale.chance) {
      g.event = 'sale'
    } else if (roll < p.events.sale.chance + p.events.hot.chance) {
      g.event = 'hot'
      g.value *= p.events.hot.factor
    }
    g.price = Math.max(1, Math.round(g.value * (g.event === 'sale' ? p.events.sale.factor : 1)))
    g.history.push(g.price)
    g.flash = true
  }
  window.setTimeout(() => games.forEach((g) => { g.flash = false }), 400)
  if (Math.random() < p.events.transfer.chance) {
    balance.value += p.events.transfer.amount
    news = { key: 'transfer', extra: ` +$${p.events.transfer.amount}`, tone: 'ok' }
  }
  if (news) msg.value = news
  else msg.value = { key: 'round', extra: ` ${round.value}/${p.rounds}`, tone: '' }
  if (round.value >= p.rounds) finish()
}

function finish() {
  ended.value = true
  window.clearInterval(timer)
  msg.value = { key: 'settle', extra: `: $${libraryValue.value + balance.value}`, tone: 'ok' }
  if (!playedOnce) {
    playedOnce = true
    emit('played')
  }
}

function openMarket() {
  if (ended.value) reset()
  started.value = true
  paused.value = false
}

function trade(game: GameState) {
  if (ended.value) return
  if (game.owned) {
    balance.value += game.price
    game.owned = false
  } else if (balance.value >= game.price) {
    balance.value -= game.price
    game.owned = true
  } else {
    msg.value = { key: 'cantAfford', tone: 'bad' }
  }
}

// The market only moves while it is open, unpaused and on screen.
watch([started, paused, ended, inView], ([go, hold, done, visible]) => {
  window.clearInterval(timer)
  if (go && !hold && !done && visible) timer = window.setInterval(tickOnce, props.params.tickMs * slowmo())
})
watch(() => props.params, reset, { immediate: true })
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<style scoped>
.mt { display: grid; gap: 10px; }
.mt-hud { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 18px; padding: 8px 12px; background: #171a21; border: 1px solid var(--line); font-size: 0.9rem !important; }
.mt-hud-item { color: var(--muted); }
.mt-hud-item strong { color: var(--text); font-variant-numeric: tabular-nums; }
.mt-trend { margin-left: auto; color: var(--accent2); font-weight: 600; }
.mt-list { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.mt-row {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 96px 72px auto;
  align-items: center;
  gap: 12px;
  padding: 6px 8px;
  background: linear-gradient(90deg, rgba(102, 192, 244, 0.1), rgba(22, 32, 45, 0.7));
  border: 1px solid transparent;
}
.mt-row.is-owned { border-color: rgba(164, 208, 7, 0.55); }
.mt-row.is-flash .mt-price strong { animation: mt-flash 400ms steps(2, end); }
@keyframes mt-flash { 50% { color: var(--accent); } }
.mt-cover {
  width: 52px;
  height: 34px;
  display: grid;
  place-items: center;
  color: rgba(255, 255, 255, 0.85);
  background: linear-gradient(135deg, var(--cover) 0 55%, color-mix(in srgb, var(--cover) 55%, #000) 55%);
  font-family: Barlow, sans-serif;
  font-size: 1.1rem;
  font-weight: 800;
}
.mt-name { min-width: 0; display: grid; gap: 2px; }
.mt-title { font-weight: 700; line-height: 1.25; }
.mt-tags { display: flex; flex-wrap: wrap; gap: 4px; font-size: 0.74rem; line-height: 1.5; }
.mt-genre { padding: 0 5px; color: var(--muted); background: rgba(0, 0, 0, 0.35); }
.mt-event { padding: 0 5px; font-weight: 700; }
.mt-event--sale { color: #0e1a26; background: #a4d007; }
.mt-event--hot { color: #0e1a26; background: #66c0f4; }
.mt-owned { padding: 0 5px; color: #a4d007; border: 1px solid currentColor; }
.mt-spark { width: 96px; height: 28px; color: var(--accent); overflow: visible; }
.mt-price { display: grid; justify-items: end; font-variant-numeric: tabular-nums; line-height: 1.25; }
.mt-delta { font-size: 0.75rem; }
.mt-delta.is-up { color: #a4d007; }
.mt-delta.is-down { color: #e0684f; }
.mt-trade { min-width: 76px; }
.mt-trade-name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.mt .toy-btn--primary { color: #fff; border-color: #75b022; background: linear-gradient(180deg, #75b022, #588a1b); }
.mt-result { padding: 12px 14px; display: grid; gap: 4px; border: 2px solid var(--accent); background: #171a21; }
.mt-result p { font-size: 1rem !important; line-height: 1.5 !important; font-variant-numeric: tabular-nums; }
.mt-result-title { color: var(--accent); font-weight: 700; }
.mt-muted { margin-left: 8px; color: var(--muted); font-size: 0.88rem; }

@media (max-width: 620px) {
  .mt-row { grid-template-columns: 44px minmax(0, 1fr) auto; grid-template-areas: "cover name trade" "spark spark price"; gap: 6px 10px; }
  .mt-cover { grid-area: cover; width: 44px; height: 30px; }
  .mt-name { grid-area: name; }
  .mt-trade { grid-area: trade; }
  .mt-spark { grid-area: spark; width: 100%; }
  .mt-price { grid-area: price; }
  .mt-trend { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .mt-row.is-flash .mt-price strong { animation: none; }
}
</style>
