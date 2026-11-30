<template>
  <div class="lb" :class="{ 'is-scaled': fit }" :style="fitStyle" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <!-- Fixed sky: always fills the viewport; two star layers drift for parallax. -->
    <WorldBackdrop :world="activeId" :still="fast || reducedMotion" />

    <section class="lb-lobby" data-debug="stage" aria-labelledby="lb-name">
      <header class="lb-hud">
        <div class="lb-player" data-debug="player">
          <button type="button" class="lb-avatar" :aria-label="[p.name, L(lc.profileHint, locale)].filter(Boolean).join(' · ')" @click="openChar('profile')">
            <img src="/img/nsh-photo.jpg" alt="" />
          </button>
          <div class="lb-player-id">
            <h1 id="lb-name">{{ p.name }}</h1>
            <p>{{ p.role }}</p>
            <!-- Secret entrance: the internship line opens the hidden level. -->
            <button
              type="button"
              class="lb-secret"
              :class="{ 'is-found': state.secret }"
              data-debug="secret"
              :aria-label="state.secret ? `${p.industryLine}: EX-1` : `${p.industryLine}. ${t.secretHint}`"
              @click="onSecret"
            >
              <span>{{ p.industryLine }}</span>
              <span v-if="state.secret" class="lb-secret-tag" aria-hidden="true">EX-1</span>
              <span v-else class="lb-secret-q" aria-hidden="true">?<span class="lb-secret-tip">{{ L(lc.tryClick, locale) }}</span></span>
            </button>
            <!-- The hidden co-op raid: the USC Games line. Looks exactly like the NetEase line above (P10 §2). -->
            <button type="button" class="lb-secret lb-usc" :class="{ 'is-found': state.coop, 'is-flash': coopFlash }" :aria-label="state.coop ? `${L(lc.uscLine, locale)}: ${L(lc.coopName, locale)}` : `${L(lc.uscLine, locale)}. ${t.secretHint}`" @click="onCoopLine">
              <span>{{ L(lc.uscLine, locale) }}</span>
              <span v-if="state.coop" class="lb-secret-tag" aria-hidden="true">RAID</span>
              <span v-else class="lb-secret-q" aria-hidden="true">?<span class="lb-secret-tip">{{ L(lc.tryClick, locale) }}</span></span>
            </button>
          </div>
          <button type="button" class="lb-chip lb-more" :aria-expanded="charOpen" @click="openChar('profile')">
            <svg class="lb-book" viewBox="0 0 12 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 1h5v1h1v8H5V9H0zM7 2h1V1h4v8H7v1H6V2z" fill="currentColor" /><path d="M1 2h4v6H1zM7 2h4v6H7z" fill="#171b30" /></svg>
            {{ t.profileMore }} <kbd>C</kbd>
          </button>
          <p v-if="L(lc.profileHint, locale)" class="lb-hint">{{ L(lc.profileHint, locale) }}</p>
          <p v-if="secretToast" class="lb-secret-toast" role="status">★ {{ t.secretFound }}</p>
        </div>

        <div class="lb-codex-wrap">
          <button type="button" class="lb-codex-btn" data-debug="codex" :aria-expanded="openPanel === 'codex'" aria-controls="lb-codex" @click="toggle('codex')">
            <span class="lb-codex-label">{{ t.codex }}</span>
            <!-- Grouped by level (P10 §4): the level code, then each badge as a dark silhouette that lights up when earned. -->
            <span class="lb-slots" aria-hidden="true">
              <span v-for="study in mainStudies" :key="study.id" class="lb-sgroup">
                <i class="lb-sgcode">{{ study.level }}</i>
                <span
                  v-for="badge in badgesOf(study.id)"
                  :key="badge.id"
                  class="lb-slot"
                  :class="{ 'is-lit': earned.includes(badge.id), 'is-new': recent.includes(badge.id) && !fast }"
                >
                  <PixelBadge :id="badge.id" :earned="earned.includes(badge.id)" :locale="locale" :size="10" :show-label="false" />
                </span>
              </span>
              <!-- Hidden levels: one dark "?" cell each, from the start; lit once found. -->
              <span
                v-for="g in hiddenGroups"
                :key="g.id"
                class="lb-slot lb-slot--hidden"
                :class="{ 'is-lit': groupFound(g.id), 'is-new': g.badges.some((b) => recent.includes(b)) && !fast, [`is-${g.id}`]: true }"
              ><i v-if="!groupFound(g.id)">?</i></span>
            </span>
            <b>{{ visibleEarned }}/{{ visibleBadges.length }}<template v-if="hiddenSuffix"> · {{ hiddenSuffix }}</template></b>
          </button>
          <div v-if="openPanel === 'codex'" id="lb-codex" class="lb-pop lb-codex">
            <section v-for="study in mainStudies" :key="study.id" class="lb-codex-world">
              <h2>{{ study.level }} {{ L(study.hero.title, locale) }}</h2>
              <ul>
                <li v-for="badge in badgesOf(study.id)" :key="badge.id" :class="{ 'is-lit': earned.includes(badge.id) }">
                  <PixelBadge :id="badge.id" :earned="earned.includes(badge.id)" :locale="locale" :size="24" :show-label="false" />
                  <span>{{ L(badge.name, locale) }}</span>
                </li>
              </ul>
            </section>
            <section class="lb-codex-world lb-codex-hidden">
              <h2>{{ t.hiddenBadges }} <small>{{ t.hiddenBadgesNote }}</small></h2>
              <ul>
                <template v-for="g in hiddenGroups" :key="g.id">
                  <template v-if="groupFound(g.id)">
                    <li v-for="id in g.badges" :key="id" :class="{ 'is-lit': earned.includes(id), 'is-new': recent.includes(id) && !fast }">
                      <PixelBadge :id="id" :earned="earned.includes(id)" :locale="locale" :size="24" :show-label="false" />
                      <span>{{ L(badgeName(id), locale) }}</span>
                    </li>
                  </template>
                  <!-- Not found yet: a dark "?" that doesn't say which level it belongs to. -->
                  <li v-else class="lb-codex-q" :title="L(lc.hiddenSlot, locale)">
                    <span class="lb-qcell" aria-hidden="true">?</span>
                    <span>???</span>
                    <span class="lb-q-tip" role="tooltip">{{ L(lc.hiddenSlot, locale) }}</span>
                  </li>
                </template>
              </ul>
            </section>
          </div>
        </div>

        <nav class="lb-sys" :aria-label="t.system">
          <button type="button" class="lb-sys-link" @click="openChar('rep')">{{ p.resume }}</button>
          <button type="button" class="lb-sys-link" @click="openChar('profile', true)">{{ p.contact }}</button>
          <button type="button" role="switch" class="lb-switch-btn lb-skip" data-debug="skip" :aria-checked="fast" @click="fast = !fast">
            {{ t.skip }} <span class="lb-switch" aria-hidden="true"></span>
          </button>
          <div class="lb-sys-wrap">
            <button type="button" class="lb-chip" :aria-expanded="openPanel === 'sys'" aria-controls="lb-sys-menu" @click="toggle('sys')">{{ t.system }}</button>
            <div v-if="openPanel === 'sys'" id="lb-sys-menu" class="lb-pop lb-sys-menu">
              <button type="button" class="lb-sys-menu-link" @click="openChar('rep')">{{ p.resume }}</button>
              <button type="button" class="lb-sys-menu-link" @click="openChar('profile', true)">{{ p.contact }}</button>
              <button type="button" role="switch" class="lb-switch-btn lb-skip-menu" :aria-checked="fast" @click="fast = !fast">
                {{ t.skip }} <span class="lb-switch" aria-hidden="true"></span>
              </button>
              <button type="button" role="switch" class="lb-switch-btn" :aria-checked="soundEnabled" @click="setSoundEnabled(!soundEnabled)">
                {{ t.sound }} <span class="lb-switch" aria-hidden="true"></span>
              </button>
              <button v-if="DEV" type="button" role="switch" class="lb-switch-btn" :aria-checked="debugOn" @click="debugOn = !debugOn">
                {{ t.debug }} <kbd>`</kbd> <span class="lb-switch" aria-hidden="true"></span>
              </button>
              <div v-if="confirmReset" class="lb-confirm">
                <p>{{ t.resetConfirm }}</p>
                <button type="button" class="lb-chip lb-danger" @click="doReset">{{ t.resetYes }}</button>
                <button type="button" class="lb-chip" @click="confirmReset = false">{{ t.resetNo }}</button>
              </div>
              <button v-else type="button" class="lb-chip" @click="confirmReset = true">{{ t.reset }}</button>
            </div>
          </div>
          <button type="button" class="lb-chip" :aria-label="t.languageLabel" @click="toggleLocale">{{ t.language }}</button>
        </nav>
      </header>

      <!-- The top half: the big VII on the left, minimap and level info on the right. Sticky on phones. -->
      <div class="lb-top">
        <div ref="stageEl" class="lb-stage" :class="{ 'is-hit': hit }">
          <ViiStage
            :world-id="activeId"
            :label="active?.vii ? `${t.viiWorld}: ${L(active.study.hero.title, locale)}` : t.vii"
            :hero-state="heroState"
            :zoom="zoom"
            :heroes="true"
            :preload="true"
            :scaffold="!themes[activeId].vii"
            :still="fast"
          />
        </div>

        <div class="lb-map">
            <LobbyMinimap
              ref="mapRef"
              :locale="locale"
              :sel="sel"
              :secret="state.secret"
              :coop="state.coop"
              :still="fast || reducedMotion"
              :read-of="readOf"
              @pick="onMapPick"
              @hover="pick"
            />
            <button type="button" class="lb-map-zoom" :aria-label="L(lc.mapOpen, locale)" @click="openMap">
              <svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h4v1H2v1h1v1H2V2H1v2H0zM6 0h4v4H9V2H8v1H7V2h1V1H6zM0 6h1v2h1V7h1v1H2v1h2v1H0zM9 6h1v4H6V9h2V8H7V7h1v1h1z" fill="currentColor" /></svg>
            </button>
        </div>

        <div class="lb-info" aria-live="polite">
            <template v-if="sideInfo">
              <p class="lb-world">{{ L(sideInfo.world, locale) }}</p>
              <p class="lb-info-head"><strong>{{ L(sideInfo.name, locale) }}</strong></p>
              <p v-if="sideInfo.locked" class="lb-info-meta"><span class="lb-status is-locked">{{ L(lc.coopLocked, locale) }}</span></p>
              <p class="lb-info-blurb">{{ L(sideInfo.text, locale) }}</p>
              <button v-if="!sideInfo.locked" type="button" class="lb-enter" @click="enter(sel)">{{ L(lc.enter, locale) }} <kbd>Enter</kbd></button>
            </template>
            <template v-else-if="active">
              <p class="lb-world">{{ L(worldNames[active.study.id], locale) }}</p>
              <p class="lb-info-head">
                <span class="lb-code">{{ active.study.level }}</span>
                <strong>{{ L(active.study.hero.title, locale) }}</strong>
              </p>
              <p v-if="active.study.hero.subtitle" class="lb-info-sub">{{ L(active.study.hero.subtitle, locale) }}</p>
              <p class="lb-info-meta">
                <span>{{ L(active.study.genre, locale) }}</span>
                <span class="lb-status" :class="`is-${statusOf(active.study.id)}`">{{ statusLabel(active.study.id) }}</span>
              </p>
              <p class="lb-info-blurb">{{ L(active.study.hero.pitch, locale) }}</p>
              <div class="lb-info-badges">
                <PixelBadge
                  v-for="badge in badgesOf(active.study.id)"
                  :id="badge.id"
                  :key="badge.id"
                  :earned="earned.includes(badge.id)"
                  :locale="locale"
                  :size="22"
                />
                <span class="lb-muted">{{ t.badges }} {{ earnedIn(active.study.id) }}/{{ badgesOf(active.study.id).length }}</span>
              </div>
              <button type="button" class="lb-enter" data-debug="enter" @click="enter(active.study.id)">
                {{ active.study.id === 'magnetwin' ? t.enterSite : t.enter }} <kbd>Enter</kbd>
              </button>
            </template>
            <p v-else class="lb-idle-text">{{ t.choose }}</p>
        </div>
      </div>

      <div class="lb-levels">
        <!-- P8's two-column branching route, switched off (P9 went back to one strip). -->
        <LobbyRoute
          v-if="ROUTE_LAYOUT"
          :locale="locale"
          :sel="sel"
          :secret="state.secret"
          :still="fast"
          :label="t.choose"
          :badges-label="t.badges"
          :world-labels="[t.world1, t.world2]"
          :cleared-ids="state.cleared"
          :status-of="statusOf"
          :status-label="statusLabel"
          :earned-in="earnedIn"
          @select="pick"
          @enter="(id) => enter(id)"
        />
        <LevelStrip
          v-else
          ref="stripRef"
          :locale="locale"
          :sel="sel"
          :secret="state.secret"
          :coop="state.coop"
          :still="fast || reducedMotion"
          :label="t.choose"
          :badges-label="t.badges"
          :status-of="statusOf"
          :status-label="statusLabel"
          :earned-in="earnedIn"
          @select="pick"
          @enter="(id) => enter(id)"
        />
      </div>

      <p class="lb-controls" aria-hidden="true">
        <template v-if="padConnected">
          <span class="lb-key">✚</span> {{ t.controlsChoose }}
          <span class="lb-key lb-key--round">A</span> {{ t.controlsEnter }}
          <span class="lb-key lb-key--round">B</span> {{ t.controlsBack }}
        </template>
        <template v-else>
          <kbd>←</kbd><kbd>→</kbd> {{ t.controlsChoose }}
          <kbd>Enter</kbd> {{ t.controlsEnter }}
          <kbd>M</kbd> {{ L(lc.map, locale) }}
          <kbd>C</kbd> {{ t.profileMore }}
          <template v-if="DEV"><kbd>`</kbd> {{ t.controlsDebug }}</template>
        </template>
      </p>

      <aside v-if="rewardOpen" class="lb-reward" aria-labelledby="lb-reward-title">
        <h2 id="lb-reward-title">{{ t.reward }}</h2>
        <p>{{ t.rewardBody }}</p>
        <p class="lb-pop-links">
          <button type="button" class="lb-sys-link" @click="openChar('rep')">{{ p.resume }}</button>
          <button type="button" class="lb-sys-link" @click="openChar('profile', true)">{{ p.contact }}</button>
        </p>
        <button type="button" class="lb-chip" @click="rewardOpen = false">{{ t.close }}</button>
      </aside>
      <button v-else-if="allCleared" type="button" class="lb-reward-btn" @click="rewardOpen = true">★ {{ t.reward }}</button>
    </section>

    <!-- Phones: the minimap folds into a round button that opens the big map. -->
    <button type="button" class="lb-map-fab" :aria-label="L(lc.mapOpen, locale)" @click="openMap">
      <img src="/img/brand/seven/seven-front.png" alt="" />
    </button>

    <!-- The big map. -->
    <div v-if="mapOpen" class="lb-mapover" role="dialog" aria-modal="true" :aria-label="L(lc.map, locale)" @click.self="closeMap">
      <div class="lb-mapover-box">
        <button ref="mapCloseEl" type="button" class="lb-chip lb-mapover-x" @click="closeMap">{{ L(lc.mapClose, locale) }} <kbd>Esc</kbd></button>
        <LobbyMinimap
          :locale="locale"
          :sel="sel"
          :secret="state.secret"
          :coop="state.coop"
          :still="fast || reducedMotion"
          :read-of="readOf"
          big
          @pick="onMapPick"
          @hover="pick"
        />
        <p v-if="L(lc.mapHint, locale)" class="lb-mapover-hint">{{ L(lc.mapHint, locale) }}</p>
        <p class="lb-mapover-legend">
          <span><i class="is-read"></i>{{ L(lc.legendRead, locale) }}</span>
          <span><i class="is-bang">!</i>{{ L(lc.legendUnread, locale) }}</span>
          <span><i class="is-lead"></i>{{ L(lc.legendLeads, locale) }}</span>
        </p>
      </div>
    </div>

    <!-- Character panel: the player card, C, or the top bar's résumé / contact. -->
    <div v-if="charOpen" class="lb-charpanel" @click.self="closeChar">
      <CharacterPanel :locale="locale" :still="fast" :start-tab="charTab" :start-invite="charInvite" :coop="state.coop" hide-card :hotkey="false" @close="closeChar" @coop="onCoopLine" />
    </div>

    <p v-if="coopToast" class="lb-raid-toast" role="status">
      <svg viewBox="0 0 22 12" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h3v3H3zM9.5 0h3v3h-3zM16 0h3v3h-3zM2 4h5v8H2zM8.5 4h5v8h-5zM15 4h5v8h-5z" fill="currentColor" /></svg>
      {{ L(lc.coopFound, locale) }}
    </p>

    <component :is="DebugOverlay" v-if="DebugOverlay && debugOn" :locale="locale" @clear-all="clearAll" />

  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { useSound } from '@/audio/sfx'
import { badges, badgesOf, caseOf, caseStudies, hiddenGroups, L, levelPath, mainLevels, visibleBadges, worldNames, type Localized, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { profile, ui } from '@/data/v3/copy'
import { lc } from '@/data/v3/lobbyCopy'
import type { RouteId } from '@/data/v3/lobbyMap'
import { useProgress } from '@/v3/progress'
import { beginSeq, coverForRoute, endSeq, hold, onSeqForce, revealIfPending, seqAlive, seqNavigate, wait } from '@/v3/wipe'
import { ENTER, HOP_WIPE } from '@/v3/fxTiming'
import { useGamepad, useIdle, useV3Fonts } from '@/v3/input'
import WorldBackdrop from '@/components/v3/WorldBackdrop.vue'
import ViiStage from '@/components/v3/ViiStage.vue'
import PixelBadge from '@/components/v3/PixelBadge.vue'
import LobbyRoute from '@/components/v3/LobbyRoute.vue'
import LevelStrip from '@/components/v3/LevelStrip.vue'
import LobbyMinimap from '@/components/v3/LobbyMinimap.vue'
import CharacterPanel from '@/components/v3/CharacterPanel.vue'
import { playEvent } from '@/audio/sfx'

/** P8's branching-route layout. Off: P9 is back to the original lobby with one strip of cards. */
const ROUTE_LAYOUT = false

const route = useRoute()

/**
 * P13 §1: the lobby is a game screen. It is laid out on a fixed logical box (1600 × 900 px, so a 1920 × 1080 screen
 * shows it at zoom 1.2) and zoomed to fit: zoom = min(width / 1600, height / 900), never below 0.9 so body text stays
 * ≥ 14 px and buttons ≥ 40 px. The logical box takes the rest of the screen, so a wider or taller screen gets more
 * room, not black bars. Narrow (≤ 1100 wide) or short (< 700 high) windows keep the fluid phone / narrow layout.
 * CSS zoom (not transform) re-lays out text at the final size, so it stays sharp and clicks land where they look.
 */
const LOGICAL_W = 1600
const LOGICAL_H = 900
const MIN_ZOOM = 0.9
const fit = ref<{ z: number; w: number; h: number } | null>(null)
function measureFit() {
  const w = window.innerWidth
  const h = window.innerHeight
  if (w <= 1100 || h < 700) {
    fit.value = null
    return
  }
  const z = Math.max(MIN_ZOOM, Math.min(w / LOGICAL_W, h / LOGICAL_H))
  fit.value = { z, w: w / z, h: h / z }
}
measureFit()
const fitStyle = computed(() => (fit.value ? { '--z': String(fit.value.z), '--lw': `${fit.value.w}px`, '--lh': `${fit.value.h}px` } : {}))
// rem inside the zoomed lobby must not follow the site's screen-size root font (that would scale twice).
watch(fit, (v) => document.documentElement.classList.toggle('lobby-scaled', Boolean(v)), { immediate: true })
onMounted(() => window.addEventListener('resize', measureFit))
onBeforeUnmount(() => {
  window.removeEventListener('resize', measureFit)
  document.documentElement.classList.remove('lobby-scaled')
})
const router = useRouter()
const { locale: siteLocale, toggleLocale } = useI18n()
const { soundEnabled, setSoundEnabled, playSfx } = useSound()
useV3Fonts()

const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const p = computed(() => profile[locale.value])
const t = computed(() => ui[locale.value])
const { state, fast, reducedMotion, allCleared, earned, visit, revealSecret, unlockCoop, reset, clearAll, snapshotBadges, takeNewBadges, session, debugOn } = useProgress()
/**
 * The debug view exists only while developing (dev server and editor mode). In a build this is `null` and the
 * component, its notes and its import are dropped from the bundle (P13b).
 */
const DebugOverlay = import.meta.env.DEV ? defineAsyncComponent(() => import('@/components/v3/DebugOverlay.vue')) : null
const DEV = import.meta.env.DEV

const mainStudies = mainLevels.map((id) => caseOf(id)!)
const visibleEarned = computed(() => visibleBadges.filter((b) => earned.value.includes(b.id)).length)
const groupFound = (id: 'nsh' | 'coop') => (id === 'nsh' ? state.secret : state.coop)
const badgeName = (id: string): Localized => badges.find((b) => b.id === id)?.name ?? { en: id, zh: id }
/** Codex count: the main total, then "???" while a hidden level is still unfound, "+n" for hidden badges earned. */
const hiddenSuffix = computed(() => {
  const parts: string[] = []
  const got = hiddenGroups.flatMap((g) => g.badges).filter((id) => earned.value.includes(id)).length
  if (got) parts.push(`+${got}`)
  if (hiddenGroups.some((g) => !groupFound(g.id))) parts.push('???')
  return parts.join(' ')
})

const initialSel = (): RouteId => {
  const q = String(route.query.world ?? '')
  if (q === 'board' || q === 'coop') return q
  return caseStudies.find((c) => c.id === q && (c.status !== 'hidden' || state.secret))?.id ?? 'rta'
}
const sel = ref<RouteId>(initialSel())
const activeId = ref<WorldId>(sel.value === 'board' || sel.value === 'coop' ? 'rta' : sel.value)
const active = computed(() => {
  const study = caseOf(activeId.value)
  return study ? { study, vii: themes[study.id].vii } : null
})
const sideInfo = computed(() => {
  if (sel.value === 'board') return { world: lc.boardWorld, name: lc.boardName, text: lc.boardText, locked: false }
  if (sel.value === 'coop') return { world: lc.coopWorld, name: lc.coopName, text: lc.coopText, locked: !state.coop }
  return null
})
function pick(id: RouteId) {
  if (busy.value) return
  sel.value = id
  if (id !== 'board' && id !== 'coop') activeId.value = id
}
const stripRef = ref<InstanceType<typeof LevelStrip> | null>(null)
const mapRef = ref<InstanceType<typeof LobbyMinimap> | null>(null)

/** Read = cleared, or every badge of the level earned (levels that can't be "cleared" yet). */
function readOf(id: RouteId) {
  if (id === 'board') return true
  if (id === 'coop') return state.coop
  if (state.cleared.includes(id)) return true
  const list = badgesOf(id)
  return list.length > 0 && list.every((b) => earned.value.includes(b.id))
}

/* ---------- Character panel ---------- */
const charOpen = ref(route.query.open === 'character')
const charTab = ref(String(route.query.tab ?? 'profile'))
const charInvite = ref(route.query.invite === '1')
function openChar(tab = 'profile', invite = false) {
  charTab.value = tab
  charInvite.value = invite
  charOpen.value = true
  openPanel.value = null
  playEvent('panelOpen')
}
function closeChar() {
  if (!charOpen.value) return
  charOpen.value = false
  playEvent('panelClose')
}

/* ---------- Big map ---------- */
const mapOpen = ref(route.query.open === 'map')
const mapCloseEl = ref<HTMLElement | null>(null)
async function openMap() {
  mapOpen.value = true
  openPanel.value = null
  playEvent('panelOpen')
  await nextTick()
  mapCloseEl.value?.focus()
}
function closeMap() {
  if (!mapOpen.value) return
  mapOpen.value = false
  playEvent('panelClose')
}
/**
 * A stop on the map. Mouse, pen or Enter: go in at once (hovering already selected it). Touch: the first tap selects,
 * a tap on the selected stop goes in. The sealed raid only shakes.
 */
function onMapPick(id: RouteId, pointer: string) {
  if (pointer !== 'touch') {
    void enter(id)
    return
  }
  if (sel.value === id) {
    if (id === 'coop' && !state.coop) stripRef.value?.poke()
    else void enter(id)
  } else pick(id)
}

const openPanel = ref<'codex' | 'sys' | null>(route.query.open === 'codex' || route.query.open === 'sys' ? route.query.open : null)
const confirmReset = ref(false)
const rewardOpen = ref(false)
const busy = ref(false)
const jumping = ref(false)
const zoom = ref(false)
const hit = ref(false)
const recent = ref<string[]>([])
const secretToast = ref(false)
const coopToast = ref(false)
const coopFlash = ref(false)
const stageEl = ref<HTMLElement | null>(null)
const { idle } = useIdle(4000)
const heroState = computed(() => (jumping.value ? 'jump' : idle.value && !fast.value ? 'idle' : 'still'))

function toggle(panel: 'codex' | 'sys') {
  openPanel.value = openPanel.value === panel ? null : panel
  confirmReset.value = false
}

const earnedIn = (id: WorldId) => badgesOf(id).filter((b) => earned.value.includes(b.id)).length
function statusOf(id: WorldId) {
  const study = caseOf(id)!
  if (study.status === 'hidden') return state.cleared.includes(id) ? 'cleared' : 'hidden'
  // 2-2 is unlocked though still in development: it reads like any open level.
  if (study.status === 'in-development' && id !== 'mage') return 'building'
  if (state.cleared.includes(id)) return 'cleared'
  if (state.visited.includes(id)) return 'visited'
  return 'new'
}
function statusLabel(id: WorldId) {
  const s = statusOf(id)
  if (s === 'cleared') return `✔ ${t.value.statusCleared}`
  if (s === 'building') return t.value.statusBuilding
  if (s === 'hidden') return t.value.statusHidden
  return s === 'visited' ? t.value.statusVisited : t.value.statusNew
}

let hitTimer = 0
/** Hit-stop: 2 frozen frames, then a 2px shake. Only on the visitor's own press; off when skipping cinematics. */
function hitStop() {
  if (fast.value) return
  hit.value = false
  window.clearTimeout(hitTimer)
  requestAnimationFrame(() => {
    hit.value = true
    hitTimer = window.setTimeout(() => { hit.value = false }, 200)
  })
}

/**
 * Enter from the lobby, as one sequence: Seven hops on the minimap (0.3 s), the screen wipes in the level's colour from
 * the card (0.4 s), and the level page plays the rest (build, land, banner). Any click / Esc / Space skips to the end;
 * after 3 s it is ended by force. Side cards just wipe. The sealed raid never goes in.
 */
async function enter(id: RouteId) {
  if (busy.value) return
  if (id === 'coop' && !state.coop) {
    pick('coop')
    stripRef.value?.poke()
    return
  }
  openPanel.value = null
  closeMap()
  const level = id !== 'board' && id !== 'coop'
  const target = id === 'board' ? '/side-quests' : id === 'coop' ? '/co-op' : levelPath(id)
  sel.value = id
  if (level) {
    activeId.value = id
    visit(id)
    snapshotBadges()
  }
  playSfx('cast')
  hitStop()
  if (fast.value) {
    void router.push(target)
    return
  }
  busy.value = true
  const seq = beginSeq()
  onSeqForce((reason) => {
    busy.value = false
    if (reason === 'timeout') void router.push(target)
  })
  playEvent('jump')
  void mapRef.value?.hop()
  if (level) warmArt(id)
  await hold(ENTER.hop)
  const origin = stripRef.value?.originOf(id)
  if (seqAlive(seq)) await coverForRoute(level ? themes[id].page.bg : '#171b30', origin, ENTER.wipe, level ? undefined : HOP_WIPE)
  if (!seqAlive(seq)) {
    busy.value = false
    return
  }
  if (level) session.enterFx = id
  await seqNavigate(() => router.push(target))
  busy.value = false
}

/** Secret entrance: the internship line reveals the hidden level EX-1 (stored in localStorage). */
async function onSecret() {
  if (state.secret) {
    pick('nsh')
    await nextTick()
    stripRef.value?.focusSel()
    return
  }
  revealSecret()
  playSfx('enable')
  secretToast.value = true
  window.setTimeout(() => { secretToast.value = false }, 2600)
  if (!fast.value) await wait(300)
  await nextTick()
  pick('nsh')
}

/** The USC Games line (player card or the panel's reputation tab) unlocks the hidden co-op raid. */
async function onCoopLine() {
  coopFlash.value = false
  requestAnimationFrame(() => { coopFlash.value = true })
  window.setTimeout(() => { coopFlash.value = false }, 900)
  if (!unlockCoop()) {
    if (!charOpen.value) {
      pick('coop')
      await nextTick()
      stripRef.value?.focusSel()
    }
    return
  }
  playSfx('enable')
  recent.value = [...recent.value, 'coop-found']
  window.setTimeout(() => { recent.value = recent.value.filter((id) => id !== 'coop-found') }, 2400)
  coopToast.value = true
  window.setTimeout(() => { coopToast.value = false }, 3200)
  if (!charOpen.value) pick('coop')
}

function doReset() {
  reset()
  confirmReset.value = false
  rewardOpen.value = false
  session.rewardShown = false
  activeId.value = 'rta'
  sel.value = 'rta'
}

function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (import.meta.env.DEV && event.key === '`') {
    debugOn.value = !debugOn.value
    return
  }
  if (charOpen.value) {
    if (event.key === 'Escape' || event.key === 'c' || event.key === 'C') closeChar()
    return
  }
  if (mapOpen.value) {
    if (event.key === 'Escape' || event.key === 'm' || event.key === 'M') closeMap()
    return
  }
  if (event.key === 'Escape' && openPanel.value) {
    openPanel.value = null
    return
  }
  if (target?.closest('input, textarea')) return
  if (event.key === 'c' || event.key === 'C') {
    openChar('profile')
    return
  }
  if (event.key === 'm' || event.key === 'M') {
    void openMap()
    return
  }
  const dirs: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }
  if (dirs[event.key]) {
    if (target?.closest('.lb-pop')) return
    event.preventDefault()
    stripRef.value?.move(dirs[event.key])
    return
  }
  // Enter anywhere on the stage (not on another control) enters the selected card.
  if (event.key === 'Enter' && !target?.closest('button, a, input, .lb-pop')) void enter(sel.value)
}

const { connected: padConnected } = useGamepad({
  left: () => stripRef.value?.move(-1),
  right: () => stripRef.value?.move(1),
  confirm: () => { void enter(sel.value) },
  back: () => { openPanel.value = null; closeChar(); closeMap() }
})

/**
 * Decode the level's VII (building and character) during the hop and wipe, so the transition's build can draw it
 * from its first frame (P12: undecoded, it stayed blank for ~0.3 s after the wipe).
 */
const warmed: HTMLImageElement[] = []
function warmArt(id: RouteId) {
  const art = themes[id as keyof typeof themes]?.vii
  if (!art) return
  for (const src of [art.layers?.building ?? art.src, art.layers?.chars[0]?.src].filter(Boolean) as string[]) {
    const img = new Image()
    img.src = src
    warmed.push(img)
    void img.decode().catch(() => undefined)
  }
}


/** Fetch the level page's code while the visitor looks around, so entering a level doesn't wait on the network. */
let prefetchTimer = 0
onMounted(() => {
  prefetchTimer = window.setTimeout(() => {
    void import('@/views/v3/V3Level.vue')
  }, 1500)
})
onBeforeUnmount(() => window.clearTimeout(prefetchTimer))

onMounted(async () => {
  window.addEventListener('keydown', onKey)
  if (import.meta.env.DEV && route.query.debug === '1') debugOn.value = true
  if (route.query.open === 'reward') rewardOpen.value = true
  const fresh = takeNewBadges()
  // The lobby never waits on images or video: it uncovers as soon as it is mounted.
  await revealIfPending()
  endSeq()
  recent.value = fresh
  window.setTimeout(() => { recent.value = [] }, 1800)
  if (allCleared.value && !session.rewardShown && fresh.length) {
    session.rewardShown = true
    rewardOpen.value = true
  }
  if (route.query.world) stripRef.value?.focusSel()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.clearTimeout(hitTimer)
})
</script>

<style scoped>
.lb {
  --dusk: #171b30;
  --slab: #232946;
  --moon: #f1eee4;
  --haze: #9ca2c2;
  --cursor: #f4cb52;
  --lock: #4b5276;
  --cleared: #7fe0a0;
  --gilt: #e2bd72;
  --raid: #a98bff;

  position: relative;
  min-height: 100vh;
  color: var(--moon);
  background: var(--dusk);
  font-family: "Chakra Petch", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.lb :is(h1, h2, h3) { font-family: inherit; color: inherit; letter-spacing: inherit; }
.lb :focus-visible { outline: 2px solid var(--cursor); outline-offset: 3px; }
.lb a { color: inherit; }
.lb p { margin: 0; }
.lb kbd {
  min-width: 1.6em;
  padding: 0 5px;
  display: inline-block;
  text-align: center;
  border: 1px solid currentColor;
  border-bottom-width: 3px;
  border-radius: 3px;
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-variant-numeric: tabular-nums;
  font-size: 0.78em;
  line-height: 1.5;
}

/* ---------- One screen: top bar, VII + (minimap, info), the strip, the key hints ---------- */
.lb-lobby {
  position: relative;
  z-index: 1;
  height: max(640px, 100svh);
  padding: 14px clamp(16px, 3.4vw, 44px) 10px;
  display: grid;
  /* One column pinned to the screen width: before the web fonts arrive the top bar is wider, and an auto column
     grew with it and then snapped back (P11: most of the lobby's layout shift). */
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr) auto auto;
  gap: 6px;
}
.lb-hud { position: relative; z-index: 6; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }

.lb-player {
  position: relative;
  padding: 8px 10px 8px 8px;
  display: grid;
  grid-template-columns: auto auto auto;
  align-items: center;
  gap: 0 12px;
  border: 2px solid rgba(156, 162, 194, 0.35);
  background: rgba(23, 27, 48, 0.8);
}
.lb-avatar { grid-row: span 2; flex: none; width: 56px; height: 56px; padding: 0; border: 2px solid var(--cursor); background: var(--slab); cursor: pointer; }
.lb-avatar:hover { box-shadow: 0 0 0 3px rgba(244, 203, 82, 0.35); }
.lb-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 20%; display: block; }
.lb-player-id { grid-row: span 2; display: grid; justify-items: start; white-space: nowrap; }
.lb-player-id h1 { margin: 0; font-size: 1.1rem; font-weight: 700; line-height: 1.2; }
.lb-player-id > p { color: var(--haze); font-size: 0.82rem; line-height: 1.35; }
.lb-hint { grid-column: 3; align-self: start; color: var(--haze); font-size: 0.72rem; text-align: center; line-height: 1.2; }
.lb-more { align-self: end; }
.lb-book { width: 14px; height: 12px; image-rendering: pixelated; }

/* The secrets: they look like plain text; the NetEase one has one small blinking "?" as its only tell. */
.lb-secret {
  margin: 1px 0 0 -2px;
  padding: 1px 2px;
  /* Inline flow, so when a line wraps on a phone the "?" still follows its last word. */
  display: inline-block;
  color: var(--moon);
  border: 0;
  background: none;
  font: inherit;
  font-size: 0.82rem;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
}
.lb-secret:hover > span:first-child { text-decoration: underline dotted var(--gilt); text-underline-offset: 3px; }
.lb-usc.is-flash { animation: lb-row-flash 900ms steps(6, end); }
@keyframes lb-row-flash { 0%, 100% { background: none; } 30%, 70% { background: rgba(169, 139, 255, 0.55); color: #fff; } 50% { background: none; } }
.lb-secret-q {
  width: 14px;
  height: 14px;
  display: inline-grid;
  place-items: center;
  color: var(--dusk);
  background: var(--gilt);
  font-family: "Chakra Petch", sans-serif;
  font-size: 0.68rem;
  font-weight: 700;
  animation: lb-blink 3.2s steps(1, end) infinite;
}
.lb-secret-q { position: relative; margin-left: 6px; vertical-align: -0.1em; }
.lb-secret-tag { margin-left: 6px; }
/* "Try clicking": the same small gold tip on both lines, only while hovering the line. */
.lb-secret-tip {
  position: absolute;
  left: calc(100% + 6px);
  top: 50%;
  z-index: 8;
  padding: 2px 7px;
  transform: translateY(-50%);
  color: var(--dusk);
  background: var(--gilt);
  font-size: 0.74rem;
  font-weight: 700;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
}
.lb-secret:hover .lb-secret-q, .lb-secret:focus-visible .lb-secret-q { animation: none; opacity: 1; }
.lb-secret:hover .lb-secret-tip, .lb-secret:focus-visible .lb-secret-tip { opacity: 1; }
@keyframes lb-blink { 0%, 86% { opacity: 0.25; } 88%, 92% { opacity: 1; } 90% { opacity: 0.25; } 94%, 100% { opacity: 0.25; } }
.lb-secret-tag { padding: 0 5px; color: var(--dusk); background: var(--gilt); font-family: "Chakra Petch", sans-serif; font-size: 0.68rem; font-weight: 700; white-space: nowrap; flex: none; }
.lb-secret-toast {
  position: absolute;
  left: 0;
  top: calc(100% + 8px);
  padding: 6px 12px;
  color: var(--dusk);
  background: var(--gilt);
  font-weight: 700;
  white-space: nowrap;
  animation: lb-toast 400ms steps(4, end) both;
}
@keyframes lb-toast { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
/* The raid's toast: a pixel prompt in the middle of the screen. */
.lb-raid-toast {
  position: fixed;
  left: 50%;
  top: 18%;
  z-index: 120;
  margin: 0;
  padding: 12px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  transform: translateX(-50%);
  color: #e6dcff;
  border: 3px solid var(--raid);
  background: #1b1233;
  box-shadow: 0 0 0 3px #1b1233, 6px 6px 0 rgba(0, 0, 0, 0.5), 0 0 30px rgba(169, 139, 255, 0.5);
  font-weight: 800;
  white-space: nowrap;
  animation: lb-toast 400ms steps(4, end) both;
}
.lb-raid-toast svg { width: 30px; image-rendering: pixelated; color: var(--raid); }

.lb-pop {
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
.lb-muted { color: var(--haze); font-size: 0.9rem; }
.lb-pop-links { display: flex; gap: 16px; margin-top: 4px !important; }

.lb-chip,
.lb-switch-btn {
  min-height: 40px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.8);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.lb-chip:hover, .lb-switch-btn:hover { border-color: var(--haze); }
.lb-switch { width: 30px; height: 16px; padding: 2px; border: 2px solid var(--haze); display: inline-flex; }
.lb-switch::after { content: ""; width: 8px; height: 8px; background: var(--haze); }
.lb-switch-btn[aria-checked="true"] .lb-switch { justify-content: flex-end; border-color: var(--cursor); }
.lb-switch-btn[aria-checked="true"] .lb-switch::after { background: var(--cursor); }

.lb-codex-wrap { position: relative; }
.lb-codex-btn {
  min-height: 48px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--moon);
  border: 2px solid rgba(156, 162, 194, 0.35);
  background: rgba(23, 27, 48, 0.8);
  font: inherit;
  cursor: pointer;
}
.lb-codex-btn:hover { border-color: var(--haze); }
.lb-codex-label { font-size: 0.9rem; font-weight: 600; white-space: nowrap; }
.lb-codex-btn b { color: var(--cursor); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-variant-numeric: tabular-nums; font-weight: 600; white-space: nowrap; }
.lb-slots { display: inline-flex; align-items: center; gap: 7px; }
.lb-sgroup { display: inline-flex; align-items: center; gap: 1px; }
.lb-sgcode { margin-right: 3px; color: var(--haze); font: 600 0.7rem/1 "Chakra Petch", sans-serif; font-style: normal; font-variant-numeric: tabular-nums; white-space: nowrap; }
.lb-slot { display: inline-grid; }
/* A smaller frame than the panel's badges: the silhouette is what reads at this size. */
.lb-slot :deep(.pb-frame) { padding: 1px; border-width: 1px; background: #0d0f1c; }
.lb-slot:not(.is-lit) :deep(.pb-frame) { border-color: #2c3150; }
.lb-slot.is-new { animation: lb-slot-flash 900ms steps(6, end) 3; }
@keyframes lb-slot-flash { 50% { filter: brightness(2.2); transform: scale(1.3); } }
/* Hidden levels: a dark "?" cell each. */
.lb-slot--hidden { width: 14px; height: 14px; place-items: center; border: 1px solid #2c3150; background: #0d0f1c; }
.lb-slots > .lb-slot--hidden:first-of-type { margin-left: 2px; }
.lb-slot--hidden i { color: #6e7392; font: 700 10px/1 "Chakra Petch", sans-serif; font-style: normal; }
.lb-slot--hidden.is-lit.is-nsh { border-color: var(--gilt); background: var(--gilt); }
.lb-slot--hidden.is-lit.is-coop { border-color: var(--raid); background: var(--raid); }
.lb-codex { left: 50%; width: min(600px, calc(100vw - 32px)); transform: translateX(-50%); gap: 14px; max-height: 70svh; overflow: auto; }
.lb-codex-world h2 { margin: 0 0 6px; font-size: 0.95rem; font-weight: 700; }
.lb-codex-world h2 small { margin-left: 6px; color: var(--haze); font-size: 0.8rem; font-weight: 500; }
.lb-codex-world ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 14px; }
.lb-codex-world li { position: relative; display: flex; align-items: center; gap: 8px; color: var(--haze); font-size: 0.88rem; line-height: 1.25; }
.lb-codex-world li.is-lit { color: var(--moon); }
.lb-codex-world li.is-new { animation: lb-badge-flash 900ms steps(6, end) 2; }
@keyframes lb-badge-flash { 50% { background: rgba(255, 255, 255, 0.35); } }
.lb-codex-hidden { padding-top: 12px; border-top: 2px dashed rgba(226, 189, 114, 0.4); }
.lb-qcell { width: 34px; height: 34px; display: grid; place-items: center; color: #6e7392; border: 2px solid #2c3150; background: #0d0f1c; font: 700 1rem "Chakra Petch", sans-serif; }
.lb-codex-q { cursor: help; }
.lb-q-tip { position: absolute; left: 0; bottom: calc(100% + 6px); z-index: 2; padding: 4px 8px; color: var(--dusk); background: var(--gilt); font-size: 0.8rem; font-weight: 700; white-space: nowrap; opacity: 0; pointer-events: none; }
.lb-codex-q:hover .lb-q-tip { opacity: 1; }

.lb-sys { display: flex; align-items: center; gap: 6px; }
.lb-sys-link { min-height: 40px; padding: 0 8px; white-space: nowrap; display: inline-flex; align-items: center; color: var(--moon); border: 0; background: none; font: inherit; font-weight: 600; cursor: pointer; }
.lb-sys-link:hover { color: var(--cursor); }
.lb-sys-wrap { position: relative; }
.lb-sys-menu { right: 0; width: 250px; }
.lb-sys-menu .lb-switch-btn { justify-content: space-between; width: 100%; }
.lb-sys-menu .lb-switch-btn kbd { margin-left: auto; margin-right: 4px; }
.lb-sys-menu-link, .lb-skip-menu { display: none !important; }
.lb-confirm { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.lb-confirm p { width: 100%; font-size: 0.88rem; }
.lb-danger { border-color: #d8443a; color: #ffb3ad; }

/* ---------- Top half ---------- */
.lb-top { min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(290px, 360px) 210px; gap: 0 28px; }
/* No z-index here: a stacking context would cut the VII off from the sky it blends with (collector icon). */
.lb-stage { grid-column: 1; grid-row: 1; display: grid; place-items: center; min-height: 0; --vs-line: #9ca2c2; }
/* The stage includes room for each VII's spill (about 1134 × 1105); sized to the height left over. */
.lb-stage :deep(.vs) { width: min(100%, 620px, calc((100svh - 350px) * 1.03)); min-width: 240px; }
.lb-stage.is-hit { animation: lb-hit 200ms linear; }
@keyframes lb-hit {
  0%, 17% { transform: none; filter: brightness(1.45); }
  34% { transform: translateX(2px); filter: none; }
  51% { transform: translateX(-2px); }
  68% { transform: translateX(1px); }
  100% { transform: none; }
}
.lb-map { grid-column: 3; grid-row: 1; position: relative; align-self: start; justify-self: end; z-index: 3; margin-top: 4px; }
.lb-map-zoom { position: absolute; right: -4px; top: 156px; z-index: 3; width: 34px; height: 34px; display: grid; place-items: center; color: var(--dusk); border: 2px solid var(--dusk); background: var(--cursor); cursor: pointer; box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.45); }
.lb-map-zoom svg { width: 16px; height: 16px; image-rendering: pixelated; }
.lb-map-zoom:hover { background: #ffdb6e; }

.lb-info { grid-column: 2; grid-row: 1; align-self: center; display: grid; gap: 7px; justify-items: start; }
.lb-world { color: var(--haze); font-size: 0.85rem; }
.lb-info-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
.lb-info-head strong { font-size: 1.6rem; font-weight: 700; line-height: 1.15; }
.lb-code { color: var(--cursor); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-variant-numeric: tabular-nums; font-weight: 600; }
.lb-info-head .lb-code { font-size: 1.15rem; }
.lb-info-sub { margin-top: -4px !important; color: var(--moon); font-size: 0.95rem; }
.lb-info-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; color: var(--haze); }
.lb-info-blurb { font-size: 0.95rem; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.lb-info-badges { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px; }
.lb-info-badges .lb-muted { align-self: center; margin-left: 4px; }
.lb-idle-text { color: var(--haze); font-size: 1.2rem; }
.lb-enter {
  min-height: 46px;
  margin-top: 4px;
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
.lb-enter:hover { background: #ffdb6e; }

.lb-status { padding: 1px 8px; border: 2px solid currentColor; font-size: 0.78rem; font-weight: 700; line-height: 1.4; white-space: nowrap; }
.lb-status.is-new { color: var(--cursor); }
.lb-status.is-visited { color: var(--haze); }
.lb-status.is-cleared { color: var(--dusk); border-color: var(--cleared); background: var(--cleared); }
.lb-status.is-hidden { color: var(--dusk); border-color: var(--gilt); background: var(--gilt); }
.lb-status.is-locked { color: var(--raid); }
.lb-status.is-building { color: #fff; border-color: #d8443a; background: repeating-linear-gradient(-45deg, #d8443a 0 6px, #8a231c 6px 12px); }

/* ---------- Strip ---------- */
.lb-levels { position: relative; z-index: 2; min-width: 0; }

.lb-controls { justify-self: end; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--haze); font-size: 0.82rem; }
.lb-controls kbd + kbd { margin-left: -2px; }
.lb-controls kbd:not(:first-child) { margin-left: 8px; }
.lb-controls kbd + kbd:not(:first-child) { margin-left: -2px; }
.lb-key { min-width: 1.8em; display: inline-grid; place-items: center; border: 2px solid currentColor; font-size: 0.8rem; font-weight: 700; }
.lb-key--round { border-radius: 50%; }

/* ---------- Big map, panel ---------- */
.lb-map-fab {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 30;
  width: 56px;
  height: 56px;
  display: none;
  place-items: center;
  padding: 0;
  border: 3px solid var(--cursor);
  border-radius: 50%;
  background: #0b0e1f;
  box-shadow: 0 0 0 3px #171b30, 4px 4px 0 rgba(0, 0, 0, 0.45);
  cursor: pointer;
}
.lb-map-fab img { height: 34px; image-rendering: pixelated; }
.lb-mapover { position: fixed; inset: 0; z-index: 95; display: grid; place-items: center; padding: 16px; background: rgba(8, 10, 20, 0.78); }
.lb-mapover-box { position: relative; display: grid; justify-items: center; gap: 10px; padding: 18px 22px 16px; border: 3px solid var(--gilt); background: rgba(14, 17, 32, 0.96); box-shadow: 8px 8px 0 rgba(0, 0, 0, 0.5); }
.lb-mapover-x { justify-self: end; }
.lb-mapover-hint { color: var(--haze); font-size: 0.88rem; }
.lb-mapover-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; font-size: 0.82rem; color: var(--haze); }
.lb-mapover-legend span { display: inline-flex; align-items: center; gap: 6px; }
.lb-mapover-legend i { width: 18px; height: 12px; display: inline-grid; place-items: center; font-style: normal; }
.lb-mapover-legend i.is-read { border: 2px solid var(--cursor); background: #232946; }
.lb-mapover-legend i.is-bang { width: 10px; color: var(--dusk); background: var(--cursor); font-weight: 900; font-size: 0.7rem; }
.lb-mapover-legend i.is-lead { height: 0; border-top: 2px dashed var(--haze); }
.lb-charpanel { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px; background: rgba(8, 10, 20, 0.7); }

.lb-reward {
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
.lb-reward h2 { margin: 0; color: var(--cursor); font-size: 1.5rem; }
.lb-reward .lb-chip { justify-self: start; }
.lb-reward-btn {
  position: absolute !important;
  left: clamp(16px, 3.4vw, 44px);
  bottom: 12px;
  z-index: 4;
  min-height: 40px;
  padding: 0 12px;
  color: var(--dusk);
  border: 0;
  background: var(--cursor);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

/* Short desktop windows: drop the blurb lines first, then the badges. */
@media (max-height: 820px) and (min-width: 768px) {
  .lb-info-blurb { -webkit-line-clamp: 2; }
}
@media (max-height: 720px) and (min-width: 768px) {
  .lb-info-badges, .lb-info-sub { display: none; }
}
/* The top bar on a 1440 screen: the codex keeps its slots, "skip cinematics" moves into the system menu. */
/* Up to 1700px the top bar can't fit card, codex and menu in one row (English is widest): the menu and the codex stack
   on the right, beside the player card, so nothing is cut off and the bar is no taller (P11). */
@media (min-width: 768px) and (max-width: 1700px) {
  .lb-hud { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto; gap: 6px 16px; }
  .lb-player { grid-column: 1; grid-row: 1 / span 2; }
  .lb-sys { grid-column: 2; grid-row: 1; justify-self: end; }
  .lb-codex-wrap { grid-column: 2; grid-row: 2; justify-self: end; }
}
/* Tablet: the codex no longer fits beside the card either, so it takes its own row. */
@media (min-width: 768px) and (max-width: 1100px) {
  .lb-codex-wrap { grid-column: 1 / -1; grid-row: 3; justify-self: start; }
}
@media (max-width: 1500px) {
  .lb-codex-label { display: none; }
  .lb-skip { display: none; }
  .lb-skip-menu { display: flex !important; }
}
@media (max-width: 1100px) {
  .lb-codex-label, .lb-sys > .lb-sys-link { display: none; }
  .lb-sys-menu-link { display: inline-flex !important; min-height: 40px; align-items: center; font-weight: 600; }
  .lb-top { grid-template-columns: minmax(0, 1fr) minmax(270px, 320px); gap: 0 24px; }
  /* Narrow desktops: the minimap folds into the round button. */
  .lb-map { display: none; }
  .lb-map-fab { display: grid !important; }
  .lb-player-id > p { display: none; }
}

/* Phones: the page scrolls; the VII and the level info stay pinned at the top (about 40% of the screen). */
@media (max-width: 767px) {
  .lb-secret-q { width: 17px; height: 17px; font-size: 0.75rem; }
  .lb-lobby { height: auto; min-height: 100svh; padding: 10px 16px 24px; grid-template-rows: none; gap: 10px; }
  .lb-hud { flex-wrap: wrap; gap: 10px; }
  .lb-player { flex: 1 1 100%; padding: 0; border: 0; background: none; grid-template-columns: auto minmax(0, 1fr); gap: 0 10px; }
  .lb-player-id { white-space: normal; }
  .lb-sys { margin-left: auto; }
  .lb-avatar { width: 48px; height: 48px; }
  .lb-player-id h1 { font-size: 1rem; }
  .lb-player-id > p { display: none; }
  .lb-more { display: none; }
  .lb-hint { grid-column: 2; text-align: left; }
  .lb-secret { font-size: 0.76rem; }
  .lb-hud { position: relative; }
  .lb-codex-wrap { position: static; }
  .lb-codex { left: 0; transform: none; width: 100%; }
  .lb-slots { display: none; }
  .lb-codex-btn { min-height: 44px; padding: 0 10px; }
  .lb-sys-wrap { position: static; }
  .lb-skip { display: none; }
  .lb-skip-menu { display: flex !important; }
  .lb-controls { display: none; }
  .lb-top {
    position: sticky;
    top: 0;
    z-index: 5;
    height: 40svh;
    margin: 0 -16px;
    padding: 8px 16px;
    grid-template-columns: 44% minmax(0, 1fr);
    gap: 0 12px;
    align-items: center;
    background: rgba(23, 27, 48, 0.94);
    border-bottom: 2px solid var(--lock);
    box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  }
  .lb-stage :deep(.vs) { width: min(100%, calc(40svh - 24px)); min-width: 0; }
  .lb-map { display: none; }
  .lb-info { gap: 5px; min-width: 0; }
  .lb-info-head strong { overflow-wrap: anywhere; }
  .lb-status { white-space: normal; }
  .lb-world, .lb-info-sub, .lb-info-badges { display: none; }
  .lb-info-head strong { font-size: 1.15rem; }
  .lb-info-head .lb-code { font-size: 0.95rem; }
  .lb-info-meta { gap: 6px; font-size: 0.82rem; }
  .lb-info-blurb { font-size: 0.82rem; -webkit-line-clamp: 3; }
  .lb-enter { min-height: 44px; padding: 0 14px; font-size: 0.95rem; }
  .lb-enter kbd { display: none; }
  .lb-map-fab { display: grid; }
  .lb-reward-btn { position: fixed !important; left: 16px; bottom: 16px; }
  .lb-mapover-box { padding: 12px; }
  .lb-raid-toast { white-space: normal; width: calc(100vw - 32px); }
}

/* ---------- P13 §1: the zoomed game screen (see measureFit) ---------- */
.lb.is-scaled .lb-lobby {
  zoom: var(--z);
  width: var(--lw);
  height: var(--lh);
  padding: 18px 44px 12px;
}
.lb.is-scaled .lb-codex { width: min(600px, calc(var(--lw) - 32px)); max-height: calc(var(--lh) * 0.7); }
.lb.is-scaled .lb-stage :deep(.vs) { width: min(100%, 640px, calc((var(--lh) - 360px) * 1.03)); }
.lb.is-scaled .lb-reward-btn { left: 44px; }
/* The logical box is ~1600 wide: the two-row top bar, whatever the real screen width. */
.lb.is-scaled .lb-hud { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto; gap: 6px 16px; }
.lb.is-scaled .lb-player { grid-column: 1; grid-row: 1 / span 2; }
.lb.is-scaled .lb-sys { grid-column: 2; grid-row: 1; justify-self: end; }
.lb.is-scaled .lb-codex-wrap { grid-column: 2; grid-row: 2; justify-self: end; }
.lb.is-scaled .lb-top { grid-template-columns: minmax(0, 1fr) minmax(340px, 400px) 200px; gap: 0 32px; }
/* Base sizes (× 1.2 = the 1920 × 1080 values in the brief). */
.lb.is-scaled .lb-info-head strong { font-size: 1.85rem; }
.lb.is-scaled .lb-info-head .lb-code { font-size: 1.3rem; }
.lb.is-scaled .lb-enter { min-height: 47px; }
.lb.is-scaled .lb-sys-link { font-size: 0.85rem; }
.lb.is-scaled .lb-controls { font-size: 0.8rem; }
.lb.is-scaled :deep(.ls) { --card-w: 250px; --card-h: 142px; }
/* Small labels: ≥ 12 px on screen even at the smallest zoom (0.9), i.e. ≥ 13.5 logical px. */
.lb.is-scaled .lb-sgcode { font-size: 0.78rem; }
.lb.is-scaled .lb-secret-q { width: 17px; height: 17px; font-size: 0.78rem; }
.lb.is-scaled .lb-slot--hidden { width: 17px; height: 17px; }
.lb.is-scaled .lb-slot--hidden i { font-size: 0.75rem; }
.lb.is-scaled kbd { font-size: max(0.78em, 0.75rem); }
.lb.is-scaled .lb-controls kbd { font-size: 0.95em; }
.lb.is-scaled :deep(.ls-status) { font-size: 0.78rem; }
.lb.is-scaled :deep(.ls-coop-tag) { font-size: 0.78rem; }
.lb.is-scaled :deep(.ls-card.is-board .ls-meta) { font-size: 0.78rem; }
.lb.is-scaled :deep(.pb-label) { font-size: 0.75rem; }
/* Click areas: ≥ 40 px on screen even at the smallest zoom (0.9). */
.lb.is-scaled :is(.lb-chip, .lb-switch-btn, .lb-sys-link, .lb-sys-menu-link) { min-height: 46px; }
.lb.is-scaled .lb-map-zoom { width: 46px; height: 46px; top: 150px; }
/* The 1500 px "narrow desktop" rules are about the real screen; the zoomed box doesn't need them. */
@media (max-width: 1500px) {
  .lb.is-scaled .lb-codex-label { display: inline; }
}

@media (prefers-reduced-motion: reduce) {
  .lb-stage.is-hit, .lb-slot.is-new, .lb-secret-toast, .lb-raid-toast, .lb-usc.is-flash, .lb-codex-world li.is-new { animation: none; }
  .lb-secret-q { animation: none; opacity: 0.6; }
}
</style>
