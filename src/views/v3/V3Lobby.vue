<template>
  <div class="lb" :class="{ 'is-scaled': fit }" :style="fitStyle" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <!-- Fixed sky: always fills the viewport; two star layers drift for parallax. -->
    <WorldBackdrop :world="activeId" :still="fast || reducedMotion" />

    <!--
      P14: the lobby reads as a portfolio. An opening line, then the projects in three sections (cards with the role
      first). The game layer (VII, minimap, codex, cinematics) moved to the panel on the right and the tool row.
    -->
    <section class="lb-lobby" data-debug="stage" aria-labelledby="lb-intro-line">
      <header class="lb-intro">
        <button type="button" class="lb-avatar" :aria-label="`${p.name} · ${t.profileMore}`" @click="openChar('profile')">
          <img src="/img/nsh-photo.jpg" alt="" />
        </button>
        <div class="lb-intro-copy">
          <h1 id="lb-intro-line">{{ L(intro.line, locale) }}</h1>
          <p>{{ L(intro.sub, locale) }}</p>
        </div>

        <div class="lb-tools">
          <button type="button" class="lb-chip lb-more" :aria-expanded="charOpen" @click="openChar('profile')">
            <svg class="lb-book" viewBox="0 0 12 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 1h5v1h1v8H5V9H0zM7 2h1V1h4v8H7v1H6V2z" fill="currentColor" /><path d="M1 2h4v6H1zM7 2h4v6H7z" fill="#171b30" /></svg>
            {{ t.profileMore }} <kbd>C</kbd>
          </button>
          <div class="lb-codex-wrap">
            <button type="button" class="lb-chip lb-codex-btn" data-debug="codex" :aria-expanded="openPanel === 'codex'" aria-controls="lb-codex" @click="toggle('codex')">
              <span class="lb-codex-label">{{ t.codex }}</span>
              <b>{{ visibleEarned }}/{{ visibleBadges.length }}<template v-if="hiddenSuffix"> · {{ hiddenSuffix }}</template></b>
            </button>
            <div v-if="openPanel === 'codex'" id="lb-codex" class="lb-pop lb-codex">
              <section v-for="study in mainStudies.filter((s) => badgesOf(s.id).length)" :key="study.id" class="lb-codex-world">
                <h2>{{ study.level }} {{ L(study.hero.title, locale) }}</h2>
                <ul>
                  <li v-for="badge in badgesOf(study.id)" :key="badge.id" :class="{ 'is-lit': earned.includes(badge.id), 'is-new': recent.includes(badge.id) && !fast }">
                    <PixelBadge :id="badge.id" :earned="earned.includes(badge.id)" :locale="locale" :size="24" :show-label="false" />
                    <span>{{ L(badge.name, locale) }}</span>
                  </li>
                </ul>
              </section>
              <section v-if="hiddenGroups.length" class="lb-codex-world lb-codex-hidden">
                <h2>{{ t.hiddenBadges }} <small>{{ t.hiddenBadgesNote }}</small></h2>
                <ul>
                  <template v-for="g in hiddenGroups" :key="g.id">
                    <li v-for="id in g.badges" v-show="groupFound(g.id)" :key="id" :class="{ 'is-lit': earned.includes(id) }">
                      <PixelBadge :id="id" :earned="earned.includes(id)" :locale="locale" :size="24" :show-label="false" />
                      <span>{{ L(badgeName(id), locale) }}</span>
                    </li>
                  </template>
                </ul>
              </section>
            </div>
          </div>
          <div class="lb-sys-wrap">
            <button type="button" class="lb-chip" :aria-expanded="openPanel === 'sys'" aria-controls="lb-sys-menu" @click="toggle('sys')">{{ t.system }}</button>
            <div v-if="openPanel === 'sys'" id="lb-sys-menu" class="lb-pop lb-sys-menu">
              <button type="button" role="switch" class="lb-switch-btn" data-debug="skip" :aria-checked="fast" @click="fast = !fast">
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
          <!-- P14c: on narrow windows the map opens from here; the round button only shows at the end of the list. -->
          <button type="button" class="lb-chip lb-map-chip" @click="openMap">
            <img src="/img/brand/seven/seven-front.png" alt="" />
            {{ L(lc.mapChip, locale) }}
          </button>
        </div>
      </header>

      <div class="lb-body">
        <div id="projects" class="lb-levels">
          <ProjectGrid
            ref="stripRef"
            :locale="locale"
            :sel="sel"
            :still="fast || reducedMotion"
            :tap-enters="narrow"
            :status-label="statusLabel"
            @select="pick"
            @enter="(id) => enter(id)"
          />
        </div>

        <!-- The selected project, the game way: its VII, the minimap with Seven on it, and the way in. -->
        <aside class="lb-side" :aria-label="L(intro.selected, locale)">
          <div class="lb-side-top">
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
                :secret="true"
                :coop="false"
                :still="fast || reducedMotion"
                :read-of="readOf"
                @pick="onMapPick"
                @hover="pick"
              />
              <button type="button" class="lb-map-zoom" :aria-label="L(lc.mapOpen, locale)" @click="openMap">
                <svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h4v1H2v1h1v1H2V2H1v2H0zM6 0h4v4H9V2H8v1H7V2h1V1H6zM0 6h1v2h1V7h1v1H2v1h2v1H0zM9 6h1v4H6V9h2V8H7V7h1v1h1z" fill="currentColor" /></svg>
              </button>
            </div>
          </div>

          <div class="lb-info" aria-live="polite">
            <template v-if="sideInfo">
              <p class="lb-world">{{ L(sideInfo.world, locale) }}</p>
              <p class="lb-info-head"><strong>{{ L(sideInfo.name, locale) }}</strong></p>
              <p class="lb-info-blurb">{{ L(sideInfo.text, locale) }}</p>
              <button type="button" class="lb-enter" @click="enter(sel)">{{ L(intro.enter, locale) }} <kbd>Enter</kbd></button>
            </template>
            <template v-else-if="active">
              <p class="lb-world">{{ L(worldNames[active.study.id], locale) }}</p>
              <p class="lb-info-head">
                <span class="lb-code">{{ active.study.level }}</span>
                <strong>{{ L(active.study.hero.title, locale) }}</strong>
              </p>
              <p class="lb-info-blurb">{{ L(active.study.hero.pitch, locale) }}</p>
              <div v-if="badgesOf(active.study.id).length" class="lb-info-badges">
                <PixelBadge
                  v-for="badge in badgesOf(active.study.id)"
                  :id="badge.id"
                  :key="badge.id"
                  :earned="earned.includes(badge.id)"
                  :locale="locale"
                  :size="18"
                  :show-label="false"
                />
                <span class="lb-muted">{{ t.badges }} {{ earnedIn(active.study.id) }}/{{ badgesOf(active.study.id).length }}</span>
              </div>
              <button type="button" class="lb-enter" data-debug="enter" @click="enter(active.study.id)">
                {{ L(intro.enter, locale) }} <kbd>Enter</kbd>
              </button>
            </template>
          </div>

          <p class="lb-controls" aria-hidden="true">
            <template v-if="padConnected">
              <span class="lb-key">✚</span> {{ t.controlsChoose }}
              <span class="lb-key lb-key--round">A</span> {{ t.controlsEnter }}
              <span class="lb-key lb-key--round">B</span> {{ t.controlsBack }}
            </template>
            <template v-else>
              <span><kbd>←</kbd><kbd>→</kbd> {{ t.controlsChoose }}</span>
              <span><kbd>Enter</kbd> {{ t.controlsEnter }}</span>
              <span><kbd>M</kbd> {{ L(lc.map, locale) }}</span>
              <span><kbd>C</kbd> {{ t.profileMore }}</span>
              <span v-if="DEV"><kbd>`</kbd> {{ t.controlsDebug }}</span>
            </template>
          </p>
        </aside>
      </div>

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

    <!-- Phones and narrow windows: the minimap folds into a round button that opens the big map. P14c: it only shows once
         the list has been read to the end, where the bottom padding leaves it empty space; elsewhere the "Map" chip in
         the tools row opens the same map, so the button never sits on a card's text. -->
    <button type="button" class="lb-map-fab" :class="{ 'is-away': !atEnd }" :aria-label="L(lc.mapOpen, locale)" @click="openMap">
      <img src="/img/brand/seven/seven-front.png" alt="" />
    </button>

    <!-- The big map. -->
    <div v-if="mapOpen" class="lb-mapover" role="dialog" aria-modal="true" :aria-label="L(lc.map, locale)" @click.self="closeMap">
      <div class="lb-mapover-box">
        <button ref="mapCloseEl" type="button" class="lb-chip lb-mapover-x" @click="closeMap">{{ L(lc.mapClose, locale) }} <kbd>Esc</kbd></button>
        <LobbyMinimap
          :locale="locale"
          :sel="sel"
          :secret="true"
          :coop="false"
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

    <!-- Character panel: the avatar, C, or the site bar's Experience / About. -->
    <div v-if="charOpen" class="lb-charpanel" @click.self="closeChar">
      <CharacterPanel :locale="locale" :still="fast" :start-tab="charTab" :start-invite="charInvite" :coop="false" hide-card :hotkey="false" @close="closeChar" />
    </div>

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
import { beginSeq, coverForRoute, endSeq, hold, onSeqForce, revealIfPending, seqAlive, seqNavigate } from '@/v3/wipe'
import { ENTER, HOP_WIPE } from '@/v3/fxTiming'
import { useGamepad, useIdle, useV3Fonts } from '@/v3/input'
import WorldBackdrop from '@/components/v3/WorldBackdrop.vue'
import ViiStage from '@/components/v3/ViiStage.vue'
import PixelBadge from '@/components/v3/PixelBadge.vue'
import ProjectGrid from '@/components/v3/ProjectGrid.vue'
import LobbyMinimap from '@/components/v3/LobbyMinimap.vue'
import CharacterPanel from '@/components/v3/CharacterPanel.vue'
import { playEvent } from '@/audio/sfx'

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
  if (w <= 1100 || h < 600) {
    fit.value = null
    return
  }
  // P14: the lobby is a scrolling page of cards now, so only the width sets the zoom (the height cap kept short
  // windows from shrinking below the 1920 design; with scrolling that cap isn't needed).
  const z = Math.max(MIN_ZOOM, Math.min(w / LOGICAL_W, (h * 1.25) / LOGICAL_H))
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
const { locale: siteLocale } = useI18n()
const { soundEnabled, setSoundEnabled, playSfx } = useSound()
useV3Fonts()

const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const p = computed(() => profile[locale.value])
const t = computed(() => ui[locale.value])
const { state, fast, reducedMotion, allCleared, earned, visit, reset, clearAll, snapshotBadges, takeNewBadges, session, debugOn } = useProgress()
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
  if (q === 'board') return q
  // The old raid address (?world=coop) now means the first team project.
  if (q === 'coop') return 'dreamcatcher'
  return caseStudies.find((c) => c.id === q || c.slug === q)?.id ?? 'nsh'
}
const sel = ref<RouteId>(initialSel())
const activeId = ref<WorldId>(sel.value === 'board' || sel.value === 'coop' ? 'nsh' : sel.value)
const active = computed(() => {
  const study = caseOf(activeId.value)
  return study ? { study, vii: themes[study.id].vii } : null
})
const sideInfo = computed(() => {
  if (sel.value === 'board') return { world: lc.boardWorld, name: lc.boardName, text: lc.boardText, locked: false }
  return null
})
function pick(id: RouteId) {
  if (busy.value) return
  sel.value = id
  if (id !== 'board' && id !== 'coop') activeId.value = id
}
const stripRef = ref<InstanceType<typeof ProjectGrid> | null>(null)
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
/** The site bar's Experience / About links open the panel on the lobby too (P14 §1). */
watch(() => [route.query.open, route.query.tab, route.query.invite], ([open, tab, invite]) => {
  if (open === 'character') openChar(String(tab ?? 'profile'), invite === '1')
})
/** Phones and narrow windows have no selection panel: a tap on a card goes straight in. */
const narrow = ref(window.innerWidth <= 1100)
const onNarrow = () => { narrow.value = window.innerWidth <= 1100 }
onMounted(() => window.addEventListener('resize', onNarrow))
onBeforeUnmount(() => window.removeEventListener('resize', onNarrow))
/* P14c: the round map button only shows at the end of the page (inside the list's bottom padding). */
const atEnd = ref(false)
function onScroll() {
  const doc = document.documentElement
  atEnd.value = window.innerHeight + window.scrollY >= doc.scrollHeight - 4
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  void nextTick(onScroll)
})
onBeforeUnmount(() => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) })
/** P14: the lobby's opening line, in portfolio terms. */
const intro = {
  line: { en: 'I design combat and systems, and build them myself in Unreal and Unity.', zh: '我设计战斗和系统，并在 Unreal 和 Unity 里亲手实现。' },
  sub: { en: 'Combat Design Intern at NetEase Leihuo (Justice Online Mobile) · Combat Designer on two USC Games team projects · M.S. Computer Science, USC', zh: '网易雷火战斗策划实习（《逆水寒》手游）· USC Games 两个团队项目的战斗策划 · 南加州大学计算机科学硕士在读' },
  enter: { en: 'View project', zh: '查看项目' },
  selected: { en: 'Selected', zh: '当前选中' }
} satisfies Record<string, Localized>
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
  // Drop ?open=character so the bar's link can open the panel again.
  if (route.query.open === 'character') void router.replace({ path: '/', query: {} })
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
  if (pointer !== 'touch' || sel.value === id) void enter(id)
  else pick(id)
}

const openPanel = ref<'codex' | 'sys' | null>(route.query.open === 'codex' || route.query.open === 'sys' ? route.query.open : null)
const confirmReset = ref(false)
const rewardOpen = ref(false)
const busy = ref(false)
const jumping = ref(false)
const zoom = ref(false)
const hit = ref(false)
const recent = ref<string[]>([])
const stageEl = ref<HTMLElement | null>(null)
const { idle } = useIdle(4000)
const heroState = computed(() => (jumping.value ? 'jump' : idle.value && !fast.value ? 'idle' : 'still'))

function toggle(panel: 'codex' | 'sys') {
  openPanel.value = openPanel.value === panel ? null : panel
  confirmReset.value = false
}

const earnedIn = (id: WorldId) => badgesOf(id).filter((b) => earned.value.includes(b.id)).length
function statusOf(id: WorldId) {
  if (state.cleared.includes(id)) return 'cleared'
  if (state.visited.includes(id)) return 'visited'
  return 'new'
}
function statusLabel(id: WorldId) {
  const s = statusOf(id)
  if (s === 'cleared') return `✔ ${t.value.statusCleared}`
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
 * after 3 s it is ended by force. The side-quest card just wipes.
 */
async function enter(to: RouteId) {
  if (busy.value) return
  // The old raid id means the first team project now.
  const id: WorldId | 'board' = to === 'coop' ? 'dreamcatcher' : to
  openPanel.value = null
  closeMap()
  const level = id !== 'board'
  const target = id === 'board' ? '/side-quests' : levelPath(id)
  sel.value = id
  if (id !== 'board') {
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
  if (seqAlive(seq)) await coverForRoute(id !== 'board' ? themes[id].page.bg : '#171b30', origin, ENTER.wipe, level ? undefined : HOP_WIPE)
  if (!seqAlive(seq)) {
    busy.value = false
    return
  }
  if (id !== 'board') session.enterFx = id
  await seqNavigate(() => router.push(target))
  busy.value = false
}

function doReset() {
  reset()
  confirmReset.value = false
  rewardOpen.value = false
  session.rewardShown = false
  activeId.value = 'nsh'
  sel.value = 'nsh'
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
    if (target?.closest('.lb-pop, .sb')) return
    event.preventDefault()
    stripRef.value?.move(dirs[event.key], event.key === 'ArrowUp' || event.key === 'ArrowDown')
    return
  }
  // Enter on a card (a link) or anywhere on the stage (not on another control) enters the selected card.
  if (event.key === 'Enter' && target?.closest('.pg-card')) {
    event.preventDefault()
    void enter(sel.value)
    return
  }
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

  position: relative;
  min-height: calc(100vh - 60px);
  color: var(--moon);
  background: var(--dusk);
  font-family: Barlow, "Noto Sans SC", "Microsoft YaHei", sans-serif;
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
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-variant-numeric: tabular-nums;
  font-size: 0.78em;
  line-height: 1.5;
}

/* ---------- The page: opening line, then cards (left) and the selected project (right) ---------- */
.lb-lobby {
  position: relative;
  z-index: 1;
  padding: 18px clamp(16px, 3.4vw, 44px) 32px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}

.lb-intro { position: relative; z-index: 6; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 16px; }
.lb-avatar { width: 60px; height: 60px; padding: 0; border: 2px solid var(--cursor); background: var(--slab); cursor: pointer; }
.lb-avatar:hover { box-shadow: 0 0 0 3px rgba(244, 203, 82, 0.35); }
.lb-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 20%; display: block; }
.lb-intro-copy h1 { margin: 0; font-size: 1.42rem; font-weight: 700; line-height: 1.25; }
.lb-intro-copy p { margin-top: 3px; color: var(--haze); font-size: 0.92rem; line-height: 1.4; }
.lb-tools { display: flex; align-items: center; gap: 8px; }
.lb-book { width: 14px; height: 12px; image-rendering: pixelated; }

.lb-body { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 28px; align-items: start; }
.lb-levels { min-width: 0; }

/* ---------- Right panel (the game layer) ---------- */
.lb-side {
  position: sticky;
  top: calc(var(--sb-h, 60px) + 12px);
  display: grid;
  gap: 14px;
  padding: 14px;
  border: 1px solid rgba(156, 162, 194, 0.22);
  border-radius: 4px;
  background: rgba(20, 24, 44, 0.86);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
}
.lb-side-top { display: grid; grid-template-columns: minmax(0, 1fr) 160px; align-items: center; gap: 8px; }
.lb-stage { display: grid; place-items: center; min-width: 0; --vs-line: #9ca2c2; }
.lb-stage :deep(.vs) { width: 100%; min-width: 0; }
.lb-stage.is-hit { animation: lb-hit 200ms linear; }
@keyframes lb-hit {
  0%, 30% { transform: none; }
  45% { transform: translateX(2px); }
  60% { transform: translateX(-2px); }
  75% { transform: translateX(1px); }
  100% { transform: none; }
}
.lb-map { position: relative; zoom: 0.8; }
.lb-map-zoom { position: absolute; right: -4px; top: 156px; z-index: 3; width: 40px; height: 40px; display: grid; place-items: center; color: var(--dusk); border: 2px solid var(--dusk); background: var(--cursor); cursor: pointer; box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.45); }
.lb-map-zoom svg { width: 16px; height: 16px; image-rendering: pixelated; }
.lb-map-zoom:hover { background: #ffdb6e; }

.lb-info { display: grid; gap: 7px; justify-items: start; font-family: Barlow, "Noto Sans SC", sans-serif; }
.lb-world { color: var(--haze); font-size: 0.82rem; }
.lb-info-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
.lb-info-head strong { font-size: 1.3rem; font-weight: 700; line-height: 1.15; }
.lb-code { color: var(--cursor); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-variant-numeric: tabular-nums; font-weight: 600; font-size: 0.95rem; }
.lb-info-blurb { font-size: 0.9rem; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
.lb-info-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.lb-muted { color: var(--haze); font-size: 0.82rem; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
.lb-enter {
  min-height: 44px;
  margin-top: 2px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--dusk);
  border: 0;
  background: var(--cursor);
  font: inherit;
  font-size: 1rem;
  font-weight: 700;
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
  cursor: pointer;
}
.lb-enter:hover { background: #ffdb6e; }

.lb-controls { display: flex; flex-wrap: wrap; gap: 4px 12px; color: var(--haze); font-size: 0.78rem; }
.lb-controls > span { white-space: nowrap; }
.lb-controls kbd + kbd { margin-left: 2px; }
.lb-key { min-width: 1.8em; display: inline-grid; place-items: center; border: 2px solid currentColor; font-size: 0.8rem; font-weight: 700; }
.lb-key--round { border-radius: 50%; }

/* ---------- Buttons, pop-ups ---------- */
.lb-chip,
.lb-switch-btn {
  min-height: 42px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.8);
  font: inherit;
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-size: 0.88rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.lb-chip:hover, .lb-switch-btn:hover { border-color: var(--haze); }
/* P14c: Profile / Ability codex / System sit one step below the project cards: thinner, dimmer, smaller. */
.lb-tools .lb-chip { min-height: 36px; padding: 0 10px; color: var(--haze); border-width: 1px; background: transparent; font-size: 0.8rem; }
.lb-tools .lb-chip:hover, .lb-tools .lb-chip[aria-expanded="true"] { color: var(--moon); }
.lb-switch { width: 30px; height: 16px; padding: 2px; border: 2px solid var(--haze); display: inline-flex; }
.lb-switch::after { content: ""; width: 8px; height: 8px; background: var(--haze); }
.lb-switch-btn[aria-checked="true"] .lb-switch { justify-content: flex-end; border-color: var(--cursor); }
.lb-switch-btn[aria-checked="true"] .lb-switch::after { background: var(--cursor); }
.lb-pop {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 10;
  padding: 16px 18px;
  display: grid;
  gap: 8px;
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.97);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
}
.lb-pop-links { display: flex; gap: 16px; margin-top: 4px !important; }
.lb-sys-link { min-height: 40px; padding: 0 8px; display: inline-flex; align-items: center; color: var(--moon); border: 0; background: none; font: inherit; font-weight: 600; cursor: pointer; }
.lb-sys-link:hover { color: var(--cursor); }
.lb-codex-wrap, .lb-sys-wrap { position: relative; }
.lb-codex-btn b { color: var(--cursor); font-variant-numeric: tabular-nums; font-weight: 600; }
.lb-codex { width: min(560px, calc(100vw - 32px)); max-height: 70svh; overflow: auto; gap: 14px; }
.lb-codex-world h2 { margin: 0 0 6px; font-size: 0.95rem; font-weight: 700; }
.lb-codex-world h2 small { margin-left: 6px; color: var(--haze); font-size: 0.8rem; font-weight: 500; }
.lb-codex-world ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 14px; }
.lb-codex-world li { display: flex; align-items: center; gap: 8px; color: var(--haze); font-size: 0.86rem; line-height: 1.25; }
.lb-codex-world li.is-lit { color: var(--moon); }
.lb-codex-world li.is-new { animation: lb-badge-flash 900ms steps(6, end) 2; }
@keyframes lb-badge-flash { 50% { color: var(--cursor); } }
.lb-codex-hidden { padding-top: 12px; border-top: 2px dashed rgba(226, 189, 114, 0.4); }
.lb-sys-menu { width: 250px; }
.lb-sys-menu .lb-switch-btn { justify-content: space-between; width: 100%; }
.lb-sys-menu .lb-switch-btn kbd { margin-left: auto; margin-right: 4px; }
.lb-confirm { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.lb-confirm p { width: 100%; font-size: 0.88rem; }
.lb-danger { border-color: #d8443a; color: #ffb3ad; }

/* ---------- Map overlay, panel, reward ---------- */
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
.lb-map-fab { transition: transform 160ms ease-out, opacity 160ms ease-out, visibility 0s linear 0s; transform-origin: 100% 100%; }
.lb-map-fab.is-away { transform: translateY(24px) scale(0.6); opacity: 0; visibility: hidden; pointer-events: none; transition: transform 160ms ease-out, opacity 160ms ease-out, visibility 0s linear 160ms; }
.lb-map-chip { display: none !important; }
.lb-map-chip img { height: 20px; image-rendering: pixelated; }
@media (prefers-reduced-motion: reduce) { .lb-map-fab { transition: none; } }
.lb-mapover { position: fixed; inset: 0; z-index: 95; display: grid; place-items: center; padding: 16px; background: rgba(8, 10, 20, 0.78); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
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
  position: fixed;
  left: 50%;
  top: 50%;
  z-index: 60;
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
  position: fixed;
  left: 16px;
  bottom: 16px;
  z-index: 30;
  min-height: 42px;
  padding: 0 12px;
  color: var(--dusk);
  border: 0;
  background: var(--cursor);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

/* ---------- Narrow windows and phones: no side panel; the map is the round button ---------- */
@media (max-width: 1100px) {
  .lb-body { grid-template-columns: minmax(0, 1fr); }
  .lb-side { display: none; }
  .lb-map-fab { display: grid; }
  .lb-map-chip { display: inline-flex !important; }
  /* Room for the round button under the last card: 56 px button + 16 px offset + 16 px gap. */
  .lb-lobby { padding-bottom: 96px; }
}
@media (max-width: 767px) {
  .lb-lobby { padding: 12px 16px 88px; gap: 16px; }
  .lb-map-fab { right: 12px; bottom: 12px; width: 48px; height: 48px; }
  .lb-map-fab img { height: 30px; }
  .lb-intro { grid-template-columns: auto minmax(0, 1fr); gap: 10px 12px; align-items: start; }
  .lb-avatar { width: 48px; height: 48px; }
  .lb-intro-copy h1 { font-size: 1.12rem; }
  .lb-intro-copy p { font-size: 0.84rem; }
  .lb-tools { grid-column: 1 / -1; flex-wrap: wrap; }
  .lb-tools .lb-chip { min-height: 44px; }
  .lb-codex-wrap, .lb-sys-wrap { position: static; }
  .lb-tools { position: relative; }
  .lb-pop { left: 0; right: auto; width: 100%; }
  .lb-more kbd { display: none; }
}

/* ---------- Zoomed (≥ 1101 wide): the page is laid out at 1600 px wide and zoomed (P13) ---------- */
.lb.is-scaled .lb-lobby { zoom: var(--z); width: var(--lw); padding: 18px 40px 36px; }
.lb.is-scaled .lb-side { top: calc((var(--sb-h, 60px) + 12px) / var(--z)); }
.lb.is-scaled kbd { font-size: max(0.78em, 0.75rem); }
.lb.is-scaled .lb-codex { width: min(560px, calc(var(--lw) - 32px)); max-height: calc(var(--lh) * 0.7); }

@media (prefers-reduced-motion: reduce) {
  .lb-stage.is-hit, .lb-codex-world li.is-new { animation: none; }
}
</style>
