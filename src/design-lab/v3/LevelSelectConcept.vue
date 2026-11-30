<template>
  <div class="ls" :lang="locale === 'zh' ? 'zh-CN' : 'en'" :class="{ 'is-fast': fast }">
    <section v-if="view === 'lobby'" class="ls-lobby" data-debug="stage" aria-labelledby="ls-name">
      <WorldBackdrop :world="activeId" :still="fast || reducedMotion" />

      <header class="ls-hud">
        <div class="ls-player" data-debug="player">
          <button
            type="button"
            class="ls-avatar-btn"
            :aria-expanded="playerOpen"
            aria-controls="ls-player-more"
            :aria-label="copy.name"
            @click="toggle('player')"
          >
            <img src="/img/nsh-photo.jpg" alt="" />
          </button>
          <div class="ls-player-id">
            <h1 id="ls-name">{{ copy.name }}</h1>
            <p>{{ copy.role }}</p>
            <p class="ls-player-industry">{{ copy.industryStudio }} {{ copy.industryRole }}</p>
          </div>
          <button type="button" class="ls-chip-btn ls-more" :aria-expanded="playerOpen" aria-controls="ls-player-more" @click="toggle('player')">
            {{ playerOpen ? (locale === 'zh' ? '收起' : 'Less') : (locale === 'zh' ? '档案' : 'Profile') }}
          </button>
          <div v-if="playerOpen" id="ls-player-more" class="ls-pop ls-player-more">
            <p class="ls-headline">{{ copy.headline }}</p>
            <p class="ls-draft">{{ copy.draft }}</p>
            <p>{{ copy.lead }}</p>
            <p class="ls-pop-label">{{ copy.industryLabel }}</p>
            <p><strong>{{ copy.industryStudio }} {{ copy.industryRole }}</strong></p>
            <p class="ls-muted">{{ copy.industryProject }}{{ locale === 'zh' ? '，' : ', ' }}{{ copy.industryDate }}</p>
            <p>{{ copy.industryBody }}</p>
            <p class="ls-pop-links">
              <router-link to="/resume">{{ copy.resume }}</router-link>
              <router-link to="/contact">{{ copy.contact }}</router-link>
            </p>
          </div>
        </div>

        <div class="ls-codex-wrap">
          <button
            type="button"
            class="ls-codex-btn"
            data-debug="codex"
            :aria-expanded="codexOpen"
            aria-controls="ls-codex"
            @click="toggle('codex')"
          >
            <span class="ls-codex-label">{{ t.codex }}</span>
            <span class="ls-slots" aria-hidden="true">
              <span
                v-for="badge in badges"
                :key="badge.id"
                class="ls-slot"
                :class="{ 'is-lit': earned.includes(badge.id), 'is-new': recent.includes(badge.id) && !fast }"
                :style="{ '--slot': stageThemes[badge.world].light }"
              ></span>
            </span>
            <b>{{ earned.length }}/{{ badges.length }}</b>
          </button>
          <div v-if="codexOpen" id="ls-codex" class="ls-pop ls-codex">
            <section v-for="project in v3Projects" :key="project.id" class="ls-codex-world">
              <h2>{{ project.level }} {{ pick(project.title, locale) }}</h2>
              <ul>
                <li v-for="badge in badgesOf(project.id)" :key="badge.id" :class="{ 'is-lit': earned.includes(badge.id) }">
                  <span class="ls-glyph" :style="{ '--slot': stageThemes[badge.world].light }">{{ earned.includes(badge.id) ? badge.glyph : '?' }}</span>
                  {{ L(badge.name, locale) }}
                </li>
              </ul>
            </section>
          </div>
        </div>

        <nav class="ls-sys" :aria-label="t.system">
          <router-link class="ls-sys-link" to="/resume">{{ copy.resume }}</router-link>
          <router-link class="ls-sys-link" to="/contact">{{ copy.contact }}</router-link>
          <button type="button" role="switch" class="ls-switch-btn ls-skip" data-debug="skip" :aria-checked="fast" @click="fast = !fast">
            {{ t.skip }} <span class="ls-switch" aria-hidden="true"></span>
          </button>
          <div class="ls-sys-wrap">
            <button type="button" class="ls-chip-btn" :aria-expanded="sysOpen" aria-controls="ls-sys-menu" @click="toggle('sys')">{{ t.system }}</button>
            <div v-if="sysOpen" id="ls-sys-menu" class="ls-pop ls-sys-menu">
              <router-link class="ls-sys-menu-link" to="/resume">{{ copy.resume }}</router-link>
              <router-link class="ls-sys-menu-link" to="/contact">{{ copy.contact }}</router-link>
              <button type="button" role="switch" class="ls-switch-btn ls-skip-menu" :aria-checked="fast" @click="fast = !fast">
                {{ t.skip }} <span class="ls-switch" aria-hidden="true"></span>
              </button>
              <button type="button" role="switch" class="ls-switch-btn" :aria-checked="soundEnabled" @click="setSoundEnabled(!soundEnabled)">
                {{ t.sound }} <span class="ls-switch" aria-hidden="true"></span>
              </button>
              <button type="button" role="switch" class="ls-switch-btn" :aria-checked="debugOn" @click="debugOn = !debugOn">
                {{ t.debug }} <kbd>`</kbd> <span class="ls-switch" aria-hidden="true"></span>
              </button>
              <div v-if="confirmReset" class="ls-confirm">
                <p>{{ t.resetConfirm }}</p>
                <button type="button" class="ls-chip-btn ls-danger" @click="doReset">{{ t.resetYes }}</button>
                <button type="button" class="ls-chip-btn" @click="confirmReset = false">{{ t.resetNo }}</button>
              </div>
              <button v-else type="button" class="ls-chip-btn" @click="confirmReset = true">{{ t.reset }}</button>
            </div>
          </div>
          <button type="button" class="ls-chip-btn" :aria-label="copy.languageLabel" @click="toggleLocale">{{ copy.language }}</button>
        </nav>
      </header>

      <div ref="stageEl" class="ls-stage" :class="{ 'is-hit': hit }">
        <LobbyVii :active-id="activeId" :hero-state="heroState" :zoom="zoom" :label="viiLabel" />
      </div>

      <div class="ls-info" aria-live="polite">
        <template v-if="active">
          <p class="ls-world">{{ worldName(active.id) }}</p>
          <p class="ls-info-head">
            <span class="ls-code">{{ active.level }}</span>
            <strong>{{ pick(active.title, locale) }}</strong>
          </p>
          <p class="ls-info-meta">
            {{ L(genre[active.id], locale) }}
            <span class="ls-status" :class="`is-${statusOf(active.id)}`">{{ statusLabel(active.id) }}</span>
          </p>
          <p class="ls-info-blurb">{{ pick(active.blurb, locale) }}</p>
          <p class="ls-info-badges">
            <span
              v-for="badge in badgesOf(active.id)"
              :key="badge.id"
              class="ls-glyph ls-glyph--sm"
              :class="{ 'is-lit': earned.includes(badge.id) }"
              :style="{ '--slot': stageThemes[badge.world].light }"
              :title="L(badge.name, locale)"
            >{{ earned.includes(badge.id) ? badge.glyph : '?' }}</span>
            <span class="ls-muted">{{ t.badgesCount(earnedIn(active.id), badgesOf(active.id).length) }}</span>
          </p>
          <button type="button" class="ls-enter" data-debug="enter" @click="enter(active.id)">
            {{ active.id === 'magnetwin' ? t.enterSite : t.enter }} <kbd>Enter</kbd>
          </button>
        </template>
        <p v-else class="ls-idle-text">{{ t.choose }}</p>
      </div>

      <div ref="levelsEl" class="ls-levels" role="radiogroup" data-debug="levels" :aria-label="copy.games" @keydown="onTileKey">
        <button
          v-for="(project, index) in v3Projects"
          :key="project.id"
          type="button"
          role="radio"
          class="ls-tile"
          :class="{ 'is-active': activeId === project.id, 'is-scaffold': !project.vii }"
          :style="{ '--world': stageThemes[project.id].light }"
          :aria-checked="activeId === project.id"
          :tabindex="rovingIndex === index ? 0 : -1"
          :data-debug="project.vii ? undefined : 'construction'"
          @mouseenter="preview(project.id)"
          @focus="preview(project.id)"
          @click="onTileClick(project.id)"
        >
          <span class="ls-tile-art" aria-hidden="true">
            <img v-if="project.image" :src="project.image" alt="" loading="lazy" />
            <svg v-else viewBox="60 200 1134 830">
              <path d="M105 272 H272 L390 700 L487 272 H632 L440 968 H326 Z M684 272 H838 V968 H684 Z M912 272 H1066 V968 H912 Z" />
            </svg>
          </span>
          <span class="ls-tile-top">
            <span class="ls-code">{{ project.level }}</span>
            <span class="ls-status" :class="`is-${statusOf(project.id)}`">{{ statusLabel(project.id) }}</span>
          </span>
          <span class="ls-tile-name">{{ pick(project.title, locale) }}</span>
          <span class="ls-tile-meta">{{ L(genre[project.id], locale) }}<span aria-hidden="true">／</span>{{ t.badgesCount(earnedIn(project.id), badgesOf(project.id).length) }}</span>
        </button>
      </div>

      <p class="ls-controls" aria-hidden="true">
        <template v-if="padConnected">
          <span class="ls-key">✚</span> {{ t.controlsChoose }}
          <span class="ls-key ls-key--round">A</span> {{ t.controlsEnter }}
          <span class="ls-key ls-key--round">B</span> {{ t.controlsBack }}
        </template>
        <template v-else>
          <kbd>←</kbd><kbd>→</kbd> {{ t.controlsChoose }}
          <kbd>Enter</kbd> {{ t.controlsEnter }}
          <kbd>Esc</kbd> {{ t.controlsBack }}
          <kbd>`</kbd> {{ t.controlsDebug }}
        </template>
      </p>

      <aside v-if="rewardOpen" class="ls-reward" aria-labelledby="ls-reward-title">
        <h2 id="ls-reward-title">{{ t.reward }}</h2>
        <p>{{ t.rewardBody }}</p>
        <p class="ls-pop-links">
          <router-link to="/resume">{{ t.rewardResume }}</router-link>
          <router-link to="/contact">{{ t.rewardContact }}</router-link>
        </p>
        <button type="button" class="ls-chip-btn" @click="rewardOpen = false">{{ locale === 'zh' ? '关闭' : 'Close' }}</button>
      </aside>
      <button v-else-if="allCleared" type="button" class="ls-reward-btn" @click="rewardOpen = true">★ {{ t.reward }}</button>
    </section>

    <LevelPage
      v-else-if="levelId"
      :key="levelId"
      :level-id="levelId"
      :locale="locale"
      :earned="earned"
      :fast="fast"
      @back="exitLevel"
      @next="goNext"
      @award="award"
      @clear="clear(levelId)"
    />

    <canvas ref="wipeEl" class="ls-wipe" :class="{ 'is-busy': busy }" aria-hidden="true"></canvas>
    <DebugOverlay v-if="debugOn" :locale="locale" @clear-all="clearAll" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '@/i18n'
import { useSound } from '@/audio/sfx'
import { pick, useLabFonts, useWorldSelection, v3Copy, v3Projects, type V3Locale, type WorldId } from './content'
import { badges, badgesOf, genre, heroBoxes, L, lobbyText, stageThemes, worldGroups } from './lobby/data'
import { useGamepad, useIdle, useProgress } from './lobby/useLobby'
import { pixelWipe } from './lobby/pixelWipe'
import WorldBackdrop from './lobby/WorldBackdrop.vue'
import LobbyVii from './lobby/LobbyVii.vue'
import LevelPage from './lobby/LevelPage.vue'
import DebugOverlay from './lobby/DebugOverlay.vue'

const props = defineProps<{ locale: V3Locale }>()
const { toggleLocale } = useI18n()
const { soundEnabled, setSoundEnabled, playSfx } = useSound()
useLabFonts('b')

const route = useRoute()
const copy = computed(() => v3Copy[props.locale])
const t = computed(() => lobbyText[props.locale])

const { state, fast, reducedMotion, allCleared, award, visit, clear, reset, clearAll } = useProgress()
const earned = computed(() => state.badges)
const { activeId, active, preview, toggle: select } = useWorldSelection({ sticky: true })
// A level select always has a cursor somewhere: start on 1-1 unless ?world= says otherwise.
if (!activeId.value) select('rta')

const queryLevel = v3Projects.find((p) => p.id === route.query.level)?.id ?? null
const view = ref<'lobby' | 'level'>(queryLevel ? 'level' : 'lobby')
const levelId = ref<WorldId | null>(queryLevel)
const busy = ref(false)
const jumping = ref(false)
const zoom = ref(false)
const hit = ref(false)
const recent = ref<string[]>([])
const debugOn = ref(route.query.debug === '1')
const openPanel = ref<'player' | 'codex' | 'sys' | null>(
  route.query.open === 'player' || route.query.open === 'codex' || route.query.open === 'sys' ? route.query.open : null
)
const playerOpen = computed(() => openPanel.value === 'player')
const codexOpen = computed(() => openPanel.value === 'codex')
const sysOpen = computed(() => openPanel.value === 'sys')
const confirmReset = ref(false)
const rewardOpen = ref(route.query.open === 'reward')
let rewardShown = false

const stageEl = ref<HTMLElement | null>(null)
const levelsEl = ref<HTMLElement | null>(null)
const wipeEl = ref<HTMLCanvasElement | null>(null)
const { idle } = useIdle(4000)

const heroState = computed(() => jumping.value ? 'jump' : idle.value && !fast.value ? 'idle' : 'still')
const viiLabel = computed(() => active.value?.vii ? copy.value.viiAlt(pick(active.value.title, props.locale)) : copy.value.viiFrameAlt)
const rovingIndex = computed(() => Math.max(0, v3Projects.findIndex((p) => p.id === activeId.value)))

function toggle(panel: 'player' | 'codex' | 'sys') {
  openPanel.value = openPanel.value === panel ? null : panel
  confirmReset.value = false
}

const earnedIn = (id: WorldId) => badgesOf(id).filter((b) => earned.value.includes(b.id)).length
const worldName = (id: WorldId) => L(worldGroups.find((g) => g.levels.includes(id))!.name, props.locale)
function statusOf(id: WorldId) {
  if (id === 'magnetwin') return 'building'
  if (state.cleared.includes(id)) return 'cleared'
  if (state.visited.includes(id)) return 'visited'
  return 'new'
}
function statusLabel(id: WorldId) {
  const s = statusOf(id)
  return s === 'cleared' ? `✔ ${t.value.statusCleared}` : s === 'building' ? t.value.statusBuilding : s === 'visited' ? t.value.statusVisited : t.value.statusNew
}

// Dev-only ?slowmo=4 stretches the cinematic timings so review screenshots can catch mid-transition frames.
const slowmo = Math.max(1, Number(route.query.slowmo) || 1)
const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms * slowmo))
let hitTimer = 0

/** Hit-stop: 2 frozen frames, then a 2px shake. Only on the visitor's own press; off in fast mode. */
function hitStop() {
  if (fast.value) return
  hit.value = false
  window.clearTimeout(hitTimer)
  requestAnimationFrame(() => {
    hit.value = true
    hitTimer = window.setTimeout(() => { hit.value = false }, 200)
  })
}

function wipeOrigin() {
  const rect = stageEl.value?.getBoundingClientRect()
  return rect ? { x: rect.left + rect.width * 0.55, y: rect.top + rect.height * 0.5 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

async function wipe(mode: 'cover' | 'reveal', color: string, origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 }) {
  if (!wipeEl.value) return
  await pixelWipe(wipeEl.value, { color, origin, mode, duration: 340 * slowmo })
}

let badgesAtEntry: string[] = []

async function enter(id: WorldId | null) {
  if (!id || busy.value) return
  if (activeId.value !== id) select(id)
  openPanel.value = null
  playSfx('cast')
  hitStop()
  visit(id)
  badgesAtEntry = [...earned.value]
  if (fast.value) {
    levelId.value = id
    view.value = 'level'
    return
  }
  busy.value = true
  const color = stageThemes[id].top
  if (heroBoxes[id]) {
    jumping.value = true
    await wait(280)
  }
  zoom.value = true
  const origin = wipeOrigin()
  await wait(220)
  await wipe('cover', color, origin)
  levelId.value = id
  view.value = 'level'
  zoom.value = false
  jumping.value = false
  await nextTick()
  await wipe('reveal', color, origin)
  busy.value = false
}

async function goNext(id: WorldId) {
  if (busy.value) return
  playSfx('page')
  visit(id)
  if (fast.value) {
    levelId.value = id
    select(id)
    return
  }
  busy.value = true
  await wipe('cover', stageThemes[id].top)
  levelId.value = id
  select(id)
  await nextTick()
  await wipe('reveal', stageThemes[id].top)
  busy.value = false
}

async function exitLevel() {
  if (busy.value || view.value !== 'level' || !levelId.value) return
  playSfx('close')
  const from = levelId.value
  recent.value = earned.value.filter((id) => !badgesAtEntry.includes(id))
  window.setTimeout(() => { recent.value = [] }, 1800)
  if (fast.value) {
    view.value = 'lobby'
  } else {
    busy.value = true
    await wipe('cover', stageThemes[from].top)
    view.value = 'lobby'
    await nextTick()
    await wipe('reveal', stageThemes[from].top)
    busy.value = false
  }
  await nextTick()
  if (allCleared.value && !rewardShown) {
    rewardShown = true
    rewardOpen.value = true
  }
  levelsEl.value?.querySelectorAll<HTMLButtonElement>('.ls-tile')[rovingIndex.value]?.focus({ preventScroll: true })
}

function doReset() {
  reset()
  confirmReset.value = false
  rewardShown = false
  rewardOpen.value = false
}

function move(step: number) {
  if (view.value !== 'lobby' || busy.value) return
  const next = (rovingIndex.value + step + v3Projects.length) % v3Projects.length
  const tile = levelsEl.value?.querySelectorAll<HTMLButtonElement>('.ls-tile')[next]
  select(v3Projects[next].id)
  tile?.focus({ preventScroll: true })
}

/** Click on an unselected tile selects it; clicking the selected one enters (like confirming on a pad). */
function onTileClick(id: WorldId) {
  if (activeId.value === id) void enter(id)
  else {
    select(id)
    hitStop()
  }
}

function onTileKey(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    event.stopPropagation()
    void enter(activeId.value)
  }
}

function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (event.key === '`') {
    debugOn.value = !debugOn.value
    return
  }
  if (view.value === 'level') {
    if (event.key === 'Escape') void exitLevel()
    return
  }
  if (event.key === 'Escape' && openPanel.value) {
    openPanel.value = null
    return
  }
  if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
    if (target?.closest('.ls-pop')) return
    event.preventDefault()
    move(event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1)
    return
  }
  // Enter anywhere on the stage (not on another control) enters the selected level.
  if (event.key === 'Enter' && !target?.closest('button, a, input, .ls-pop')) {
    void enter(activeId.value)
  }
}

const { connected: padConnected } = useGamepad({
  left: () => move(-1),
  right: () => move(1),
  confirm: () => { if (view.value === 'lobby') void enter(activeId.value) },
  back: () => { if (view.value === 'level') void exitLevel(); else openPanel.value = null }
})

onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (queryLevel) visit(queryLevel)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.clearTimeout(hitTimer)
})
</script>

<style scoped>
.ls {
  --dusk: #171b30;
  --slab: #232946;
  --moon: #f1eee4;
  --haze: #9ca2c2;
  --cursor: #f4cb52;
  --lock: #4b5276;
  --cleared: #7fe0a0;

  min-height: 100%;
  color: var(--moon);
  background: var(--dusk);
  font-family: "Chakra Petch", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.ls :is(h1, h2, h3) { font-family: inherit; color: inherit; letter-spacing: inherit; }
.ls :focus-visible { outline: 2px solid var(--cursor); outline-offset: 3px; }
.ls a { color: inherit; }
.ls p { margin: 0; }
.ls kbd {
  min-width: 1.6em;
  padding: 0 5px;
  display: inline-block;
  text-align: center;
  border: 1px solid currentColor;
  border-bottom-width: 3px;
  border-radius: 3px;
  font-family: "Pixelify Sans", "Chakra Petch", monospace;
  font-size: 0.78em;
  line-height: 1.5;
}

/* ---------- Lobby: the stage is the whole first screen ---------- */
.ls-lobby {
  position: relative;
  min-height: max(620px, calc(100svh - 66px));
  padding: 14px clamp(16px, 3.4vw, 44px) 16px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
  grid-template-rows: auto minmax(0, 1fr) auto auto;
  grid-template-areas:
    "hud hud"
    "stage info"
    "levels levels"
    "controls controls";
  gap: 10px 40px;
}
.ls-lobby > :not(.wbd) { position: relative; z-index: 1; }

.ls-hud { grid-area: hud; z-index: 4 !important; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }

.ls-player {
  position: relative;
  max-width: 400px;
  padding: 8px 10px 8px 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 2px solid rgba(156, 162, 194, 0.35);
  background: rgba(23, 27, 48, 0.78);
}
.ls-avatar-btn { flex: none; width: 48px; height: 48px; padding: 0; border: 2px solid var(--cursor); background: var(--slab); cursor: pointer; }
.ls-avatar-btn img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 20%; display: block; }
.ls-player-id h1 { margin: 0; font-size: 1.12rem; font-weight: 700; line-height: 1.2; }
.ls-player-id p { color: var(--haze); font-size: 0.85rem; line-height: 1.35; }
.ls-player-id .ls-player-industry { color: var(--moon); }
.ls-player-more { left: 0; width: min(440px, calc(100vw - 32px)); }

.ls-pop {
  position: absolute;
  top: calc(100% + 8px);
  z-index: 10;
  padding: 16px 18px;
  display: grid;
  gap: 8px;
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.97);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
}
.ls-headline { font-size: 1.35rem; font-weight: 700; line-height: 1.25; }
.ls-draft { color: var(--cursor); font-size: 0.82rem; }
.ls-pop-label { margin-top: 6px !important; color: var(--cursor); font-family: "Pixelify Sans", "Chakra Petch", sans-serif; font-size: 0.85rem; }
.ls-muted { color: var(--haze); font-size: 0.9rem; }
.ls-pop-links { display: flex; gap: 16px; margin-top: 4px !important; }
.ls-pop-links a { min-height: 40px; display: inline-flex; align-items: center; color: var(--cursor) !important; font-weight: 600; }

.ls-chip-btn,
.ls-switch-btn {
  min-height: 40px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.78);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.ls-chip-btn:hover, .ls-switch-btn:hover { border-color: var(--haze); }
.ls-more { align-self: center; }
.ls-switch { width: 30px; height: 16px; padding: 2px; border: 2px solid var(--haze); display: inline-flex; }
.ls-switch::after { content: ""; width: 8px; height: 8px; background: var(--haze); }
.ls-switch-btn[aria-checked="true"] .ls-switch { justify-content: flex-end; border-color: var(--cursor); }
.ls-switch-btn[aria-checked="true"] .ls-switch::after { background: var(--cursor); }

.ls-codex-wrap { position: relative; }
.ls-codex-btn {
  min-height: 48px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--moon);
  border: 2px solid rgba(156, 162, 194, 0.35);
  background: rgba(23, 27, 48, 0.78);
  font: inherit;
  cursor: pointer;
}
.ls-codex-btn:hover { border-color: var(--haze); }
.ls-codex-label { font-size: 0.9rem; font-weight: 600; }
.ls-codex-btn b { color: var(--cursor); font-family: "Pixelify Sans", "Chakra Petch", monospace; font-weight: 600; }
.ls-slots { display: inline-flex; gap: 3px; }
.ls-slot { width: 10px; height: 14px; border: 2px solid var(--lock); }
.ls-slot:nth-child(5), .ls-slot:nth-child(8), .ls-slot:nth-child(11) { margin-left: 5px; }
.ls-slot.is-lit { border-color: var(--slot); background: var(--slot); }
.ls-slot.is-new { animation: ls-slot-flash 900ms steps(6, end) 3; }
@keyframes ls-slot-flash { 50% { background: #fff; border-color: #fff; transform: scale(1.3); } }
.ls-codex { left: 50%; width: min(560px, calc(100vw - 32px)); transform: translateX(-50%); gap: 14px; max-height: 60svh; overflow: auto; }
.ls-codex-world h2 { margin: 0 0 6px; font-size: 0.95rem; font-weight: 700; }
.ls-codex-world ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 14px; }
.ls-codex-world li { display: flex; align-items: center; gap: 8px; color: var(--haze); font-size: 0.88rem; line-height: 1.25; }
.ls-codex-world li.is-lit { color: var(--moon); }

.ls-glyph {
  flex: none;
  width: 36px;
  height: 36px;
  display: inline-grid;
  place-items: center;
  color: var(--haze);
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.85);
  font-family: "Pixelify Sans", "Chakra Petch", monospace;
  font-size: 0.72rem;
  font-weight: 600;
  clip-path: polygon(7px 0, calc(100% - 7px) 0, 100% 7px, 100% calc(100% - 7px), calc(100% - 7px) 100%, 7px 100%, 0 calc(100% - 7px), 0 7px);
}
.ls-codex-world li.is-lit .ls-glyph,
.ls-glyph.is-lit { color: var(--dusk); border-color: var(--slot); background: var(--slot); }
.ls-glyph--sm { width: 32px; height: 32px; font-size: 0.66rem; }

.ls-sys { display: flex; align-items: center; gap: 6px; }
.ls-sys-link { min-height: 40px; padding: 0 8px; display: inline-flex; align-items: center; font-weight: 600; text-decoration: none; }
.ls-sys-link:hover { color: var(--cursor); }
.ls-sys-wrap { position: relative; }
.ls-sys-menu { right: 0; width: 240px; }
.ls-sys-menu .ls-switch-btn { justify-content: space-between; width: 100%; }
.ls-sys-menu .ls-switch-btn kbd { margin-left: auto; margin-right: 4px; }
.ls-sys-menu-link, .ls-skip-menu { display: none !important; }
.ls-confirm { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.ls-confirm p { width: 100%; font-size: 0.88rem; }
.ls-danger { border-color: #d8443a; color: #ffb3ad; }

/* ---------- Stage + info ---------- */
.ls-stage { grid-area: stage; display: grid; place-items: center; min-height: 0; }
.ls-stage :deep(.lv) { width: min(100%, 640px, calc((100svh - 66px - 330px) * 1.366)); min-width: 280px; }
.ls-stage.is-hit { animation: ls-hit 200ms linear; }
@keyframes ls-hit {
  0%, 17% { transform: none; filter: brightness(1.45); }
  34% { transform: translateX(2px); filter: none; }
  51% { transform: translateX(-2px); }
  68% { transform: translateX(1px); }
  100% { transform: none; }
}

.ls-info { grid-area: info; align-self: center; display: grid; gap: 8px; justify-items: start; }
.ls-world { color: var(--haze); font-size: 0.85rem; }
.ls-info-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
.ls-info-head strong { font-size: 1.75rem; font-weight: 700; line-height: 1.15; }
.ls-code { color: var(--cursor); font-family: "Pixelify Sans", "Chakra Petch", monospace; font-weight: 600; }
.ls-info-head .ls-code { font-size: 1.2rem; }
.ls-info-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; color: var(--haze); }
.ls-info-blurb { font-size: 0.98rem; }
.ls-info-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.ls-info-badges .ls-muted { margin-left: 6px; }
.ls-idle-text { color: var(--haze); font-size: 1.2rem; }
.ls-enter {
  min-height: 48px;
  margin-top: 6px;
  padding: 0 22px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--dusk);
  border: 0;
  background: var(--cursor);
  font: inherit;
  font-size: 1.05rem;
  font-weight: 700;
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
  cursor: pointer;
}
.ls-enter:hover { background: #ffdb6e; }

.ls-status { padding: 1px 8px; border: 2px solid currentColor; font-size: 0.78rem; font-weight: 700; line-height: 1.4; white-space: nowrap; }
.ls-status.is-new { color: var(--cursor); }
.ls-status.is-visited { color: var(--haze); }
.ls-status.is-cleared { color: var(--dusk); border-color: var(--cleared); background: var(--cleared); }
.ls-status.is-building {
  color: #fff;
  border-color: #d8443a;
  background: repeating-linear-gradient(-45deg, #d8443a 0 6px, #8a231c 6px 12px);
}

/* ---------- Level strip ---------- */
.ls-levels { grid-area: levels; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; padding-top: 10px; }
.ls-tile {
  position: relative;
  min-height: 128px;
  padding: 10px 12px;
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: var(--slab);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.ls-tile-art { position: absolute; inset: 0; overflow: hidden; }
.ls-tile-art img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 5s linear; }
/* Silent "preview": a slow pan across the cover while the tile is hovered or selected. */
.ls-tile:hover .ls-tile-art img,
.ls-tile.is-active .ls-tile-art img { transform: scale(1.14) translateX(-3%); }
.ls-tile-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(14, 17, 32, 0.95) 8%, rgba(14, 17, 32, 0.55) 48%, rgba(14, 17, 32, 0) 75%); }
.ls-tile > span:not(.ls-tile-art) { position: relative; }
.ls-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ls-tile-top .ls-code { padding: 0 6px; background: rgba(14, 17, 32, 0.75); }
.ls-tile-top .ls-status { background-color: rgba(14, 17, 32, 0.75); }
.ls-tile-top .ls-status.is-cleared { background: var(--cleared); }
.ls-tile-top .ls-status.is-building { background: repeating-linear-gradient(-45deg, #d8443a 0 6px, #8a231c 6px 12px); }
.ls-tile-name { grid-row: 3; font-size: 1.15rem; font-weight: 700; line-height: 1.2; }
.ls-tile-meta { grid-row: 4; color: var(--haze); font-size: 0.8rem; }
.ls-tile-meta span { margin: 0 4px; }
.ls-tile:hover { border-color: var(--haze); }
.ls-tile.is-active { border-color: var(--world); }

/* Magnetwin: under construction, but enterable — scaffold, not a padlock. */
.ls-tile.is-scaffold { border-style: dashed; border-color: rgba(232, 232, 232, 0.5); background: #1c1c1c; }
.ls-tile.is-scaffold .ls-tile-art {
  background:
    repeating-linear-gradient(-45deg, #d8443a 0 10px, #1c1c1c 10px 20px) top / 100% 8px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 16px 16px,
    linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px) 0 0 / 16px 16px;
}
.ls-tile.is-scaffold .ls-tile-art::after { display: none; }
.ls-tile-art svg { position: absolute; right: 8px; top: 18px; width: 46%; height: auto; }
.ls-tile-art svg path { fill: none; stroke: rgba(232, 232, 232, 0.55); stroke-width: 14; stroke-dasharray: 26 18; }

/* Selection cursor: four pixel corner brackets that snap in. */
.ls-tile.is-active::before,
.ls-tile.is-active::after {
  content: "";
  position: absolute;
  inset: -9px;
  z-index: 2;
  border: 4px solid var(--cursor);
  pointer-events: none;
  animation: ls-cursor 120ms steps(3, end) both;
}
.ls-tile.is-active::before { clip-path: polygon(0 0, 18px 0, 18px 4px, 4px 4px, 4px 18px, 0 18px, 0 0, 100% 0, 100% 18px, calc(100% - 4px) 18px, calc(100% - 4px) 4px, calc(100% - 18px) 4px, calc(100% - 18px) 0); }
.ls-tile.is-active::after { clip-path: polygon(0 100%, 18px 100%, 18px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 18px), 0 calc(100% - 18px), 0 100%, 100% 100%, 100% calc(100% - 18px), calc(100% - 4px) calc(100% - 18px), calc(100% - 4px) calc(100% - 4px), calc(100% - 18px) calc(100% - 4px), calc(100% - 18px) 100%); }
@keyframes ls-cursor {
  from { transform: scale(1.12); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.ls-controls { grid-area: controls; justify-self: end; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--haze); font-size: 0.85rem; }
.ls-controls kbd + kbd { margin-left: -2px; }
.ls-key { min-width: 1.8em; display: inline-grid; place-items: center; border: 2px solid currentColor; font-size: 0.8rem; font-weight: 700; }
.ls-key--round { border-radius: 50%; }

.ls-reward {
  position: absolute !important;
  left: 50%;
  top: 50%;
  z-index: 6 !important;
  width: min(420px, calc(100% - 32px));
  padding: 22px;
  display: grid;
  gap: 10px;
  transform: translate(-50%, -50%);
  border: 2px solid var(--cursor);
  background: rgba(23, 27, 48, 0.97);
  box-shadow: 0 0 0 6px rgba(244, 203, 82, 0.15);
}
.ls-reward h2 { margin: 0; color: var(--cursor); font-size: 1.5rem; }
.ls-reward .ls-chip-btn { justify-self: start; }
.ls-reward-btn {
  position: absolute !important;
  right: clamp(16px, 3.4vw, 44px);
  top: 76px;
  min-height: 40px;
  padding: 0 12px;
  color: var(--dusk);
  border: 0;
  background: var(--cursor);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.ls-wipe { position: fixed; inset: 0; z-index: 90; width: 100vw; height: 100vh; pointer-events: none; }
.ls-wipe.is-busy { pointer-events: auto; }

@media (max-width: 1100px) {
  .ls-codex-label, .ls-sys-link { display: none; }
  .ls-sys-menu-link { display: inline-flex !important; min-height: 40px; align-items: center; font-weight: 600; }
}

@media (max-width: 860px) {
  .ls-lobby {
    min-height: 0;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: none;
    grid-template-areas: "hud" "stage" "info" "levels";
    gap: 14px;
  }
  .ls-player { padding: 0; border: 0; background: none; position: static; }
  .ls-player-id, .ls-more { display: none; }
  .ls-hud { position: relative; }
  .ls-codex-wrap { position: static; }
  .ls-codex { left: 0; transform: none; width: 100%; }
  .ls-slots { display: none; }
  .ls-codex-btn { min-height: 44px; padding: 0 10px; }
  .ls-sys-wrap { position: static; }
  .ls-skip { display: none; }
  .ls-skip-menu { display: flex !important; }
  .ls-controls { display: none; }
  .ls-stage :deep(.lv) { width: min(100%, 460px); min-width: 0; }
  .ls-info { justify-items: center; text-align: center; }
  .ls-info-head, .ls-info-meta, .ls-info-badges { justify-content: center; }
  .ls-levels { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .ls-reward-btn { top: auto; bottom: 8px; right: 16px; position: fixed !important; }
}

@media (prefers-reduced-motion: reduce) {
  .ls-stage.is-hit { animation: none; }
  .ls-slot.is-new { animation: none; }
  .ls-tile-art img { transition: none; }
  .ls-tile.is-active::before, .ls-tile.is-active::after { animation: none; }
}
</style>
