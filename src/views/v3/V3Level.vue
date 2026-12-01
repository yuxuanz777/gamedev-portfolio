<template>
  <div class="lv3" :class="[study ? `lv3--${study.id}` : '', { 'is-veiled': !bodyReady }]" :style="skin" data-debug="skin" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <template v-if="study">
      <header class="lv3-bar">
        <button type="button" class="lv3-back" @click="back">
          <kbd>Esc</kbd> <span>{{ t.back }}</span>
        </button>
        <p class="lv3-bar-title">
          <span class="lv3-code">{{ study.level }}</span>
          <span>{{ L(study.hero.title, locale) }}</span>
        </p>
        <p v-if="readable.length" class="lv3-progress">
          <span v-for="pillar in readable" :key="pillar.id" class="lv3-pip" :class="{ 'is-read': read.has(pillar.id) }" aria-hidden="true"></span>
          <span class="lv3-progress-text">{{ read.size }}/{{ readable.length }} {{ t.readOf }}</span>
        </p>
      </header>

      <!-- Arriving from the lobby, the body mounts only once the transition has played (it held up the build by ~0.3 s). -->
      <template v-if="bodyReady">
      <!-- Magnetwin has its own page body (P4); the bar, the result panel and the pickups stay shared. -->
      <MagnetField v-if="isMag" :still="fast" />
      <MagnetwinPage v-if="isMag" :study="study" :locale="locale" :fast="fast" @read="markRead" />
      <MagePage v-if="isMage" :locale="locale" :fast="fast" @read="markRead" />
      <!-- P14 §4: the two USC Games team projects. -->
      <TeamProjectPage v-if="isTeam" :id="(study.id as 'dreamcatcher' | 'zero')" :locale="locale" :fast="fast" />

      <section v-if="!ownBody" class="lv3-hero">
        <div class="lv3-hero-copy">
          <p class="lv3-world">{{ L(worldNames[study.id], locale) }}</p>
          <h1 ref="titleEl" tabindex="-1">{{ L(study.hero.title, locale) }}</h1>
          <p v-if="study.hero.subtitle" class="lv3-subtitle">{{ L(study.hero.subtitle, locale) }}</p>
          <p v-else class="lv3-kind">{{ L(study.kind, locale) }}</p>
          <p class="lv3-pitch">{{ L(study.hero.pitch, locale) }}</p>
          <ul class="lv3-meta">
            <li>{{ L(study.year, locale) }}</li>
            <li v-if="study.game">{{ L(study.game, locale) }}</li>
            <li v-for="tag in study.tags" :key="tag">{{ tag }}</li>
          </ul>
        </div>
        <div class="lv3-hero-vii">
          <ViiStage :world-id="theme.vii ? study.id : null" :label="t.vii" :scaffold="!theme.vii" :still="fast" />
        </div>
      </section>

      <!-- P14 §3: what I did, under the title and before any video or packaging. -->
      <div v-if="!ownBody" class="lv3-role">
        <MyRoleBox :id="study.id" :locale="locale" />
      </div>

      <div v-if="study.hero.media && !ownBody" class="lv3-hero-media">
        <img v-if="study.hero.media.kind === 'image'" :src="study.hero.media.src" :alt="L(study.hero.media.title, locale)" width="1280" height="720" fetchpriority="high" />
        <LoopVideo
          v-else-if="study.hero.media.kind === 'loop'"
          :src="study.hero.media.src!"
          :poster="study.hero.media.poster!"
          :title="L(study.hero.media.title, locale)"
          :caption="L(study.hero.media.title, locale)"
        />
      </div>

      <div class="lv3-body">
        <main class="lv3-main">
          <section v-if="showIntro" class="lv3-section lv3-intro">
            <p>{{ L(study.intro, locale) }}</p>
          </section>

          <!-- Return to Azeroth: the level taken apart comes first (it took the old toy's place). -->
          <AbbeyMap v-if="study.id === 'rta'" :locale="locale" :still="fast" :check-label="t.toCheck" @completed="markRead('northshire')" />

          <template v-if="study.pillars.length">
            <h2 class="lv3-worktitle">{{ L(study.myWorkTitle, locale) }}</h2>
            <section v-for="pillar in study.pillars" :key="pillar.id" class="lv3-section">
              <h3>
                <span>{{ L(pillar.title, locale) }}</span>
                <span v-if="DEV && pillar.draft" class="lv3-draft">{{ t.draft }}</span>
              </h3>
              <p>{{ textOf(pillar) }}</p>
              <LoopVideo
                v-if="pillar.media?.kind === 'loop'"
                class="lv3-loop"
                :src="pillar.media.src!"
                :poster="pillar.media.poster!"
                :title="L(pillar.media.title, locale)"
                :caption="L(pillar.media.title, locale)"
              />
              <!-- A section with a toy counts as read once the toy has been played, not when it scrolls past. -->
              <template v-if="study.toy && study.toy.pillar === pillar.id && !study.toy.off">
                <ComboToy v-if="study.toy.params.kind === 'combo'" :params="study.toy.params" :what="L(study.toy.what, locale)" :locale="locale" @played="markRead(pillar.id)" />
                <LayersToy v-else-if="study.toy.params.kind === 'layers'" :params="study.toy.params" :what="L(study.toy.what, locale)" :locale="locale" @played="markRead(pillar.id)" />
                <MarketToy v-else-if="study.toy.params.kind === 'market'" :params="study.toy.params" :what="L(study.toy.what, locale)" :locale="locale" @played="markRead(pillar.id)" />
              </template>
              <span v-else class="lv3-sentinel" :data-section="pillar.id" aria-hidden="true"></span>
            </section>
          </template>

          <!-- Return to Azeroth's signature: the level taken apart, then the dev demos in order. -->
          <DemoTimeline v-if="study.id === 'rta'" :locale="locale" />

          <!-- How it was made: screenshots in order, one caption each. -->
          <section v-if="study.process" class="lv3-section lv3-process">
            <h2>
              <span>{{ L(study.process.title, locale) }}</span>
              <span v-if="DEV && study.process.draft" class="lv3-draft">{{ t.draft }}</span>
            </h2>
            <ol class="lv3-process-list">
              <li v-for="card in study.process.cards" :key="card.img" class="lv3-process-card">
                <a class="lv3-process-shot" :href="card.img" target="_blank" rel="noopener">
                  <img :src="card.img" :alt="L(card.title, locale)" loading="lazy" />
                </a>
                <div class="lv3-process-copy">
                  <h3>{{ L(card.title, locale) }}</h3>
                  <p>{{ L(card.text, locale) }}</p>
                </div>
              </li>
            </ol>
            <a v-if="study.process.journal" class="lv3-journal" :href="study.process.journal.url" target="_blank" rel="noopener">{{ L(study.process.journal.label, locale) }}</a>
          </section>

          <!-- One list, one heading (the internship): sourced from the résumé; draft tag only if the data asks for it. -->
          <section v-if="study.myWorkList" class="lv3-section lv3-worklist">
            <h2>
              <span>{{ L(study.myWorkTitle, locale) }}</span>
              <span v-if="DEV && study.myWorkList.draft" class="lv3-draft">{{ t.draft }}</span>
            </h2>
            <ul>
              <li v-for="(item, index) in study.myWork" :key="index">{{ L(item, locale) }}</li>
            </ul>
            <span v-if="study.myWorkList.badge" class="lv3-sentinel" data-section="worklist" aria-hidden="true"></span>
          </section>

          <section v-if="study.skills" class="lv3-section lv3-skills">
            <h2>{{ t.skills }}</h2>
            <div class="lv3-skill-grid">
              <article v-for="skill in study.skills" :key="skill.id" class="lv3-skill">
                <img class="lv3-skill-icon" :src="skill.icon" alt="" />
                <div class="lv3-skill-body">
                  <h3>{{ L(skill.name, locale) }}</h3>
                  <p class="lv3-skill-type">{{ L(skill.type, locale) }}</p>
                  <p>{{ L(skill.summary, locale) }}</p>
                  <a class="lv3-skill-video" :href="skill.video.url" target="_blank" rel="noopener">{{ L(skill.video.label, locale) }}</a>
                </div>
                <span class="lv3-sentinel" :data-section="skill.id" aria-hidden="true"></span>
              </article>
              <!-- Unreleased skills: a locked silhouette and one line, nothing else is said about them. -->
              <article v-for="skill in study.lockedSkills" :key="skill.id" class="lv3-skill is-locked">
                <span class="lv3-skill-icon lv3-skill-lock" aria-hidden="true">
                  <svg viewBox="0 0 16 16" shape-rendering="crispEdges">
                    <path d="M5 3h6v1H5zM4 4h1v3H4zM11 4h1v3h-1zM3 7h10v7H3z" />
                    <path class="lv3-lock-hole" d="M7 9h2v3H7z" />
                  </svg>
                </span>
                <div class="lv3-skill-body">
                  <h3>{{ t.lockedSkill }}</h3>
                  <p>{{ t.lockedSkillNote }}</p>
                </div>
              </article>
            </div>
            <p v-if="study.skillsSource" class="lv3-source">
              <a :href="study.skillsSource.url" target="_blank" rel="noopener">{{ L(study.skillsSource.label, locale) }}</a>
            </p>
          </section>

          <section v-if="study.media.length || study.links.length" class="lv3-section lv3-media">
            <h2 v-if="study.media[0]">{{ L(study.media[0].title, locale) }}</h2>
            <h2 v-else>{{ t.links }}</h2>
            <div v-if="youtube" class="lv3-video">
              <iframe
                v-if="videoOn"
                :src="`https://www.youtube-nocookie.com/embed/${youtube.id}?autoplay=1`"
                :title="L(youtube.title, locale)"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowfullscreen
              ></iframe>
              <button v-else type="button" class="lv3-video-play" @click="videoOn = true">
                <img :src="study.hero.media?.src ?? ''" alt="" />
                <span><span aria-hidden="true">▶ </span><span>{{ t.playVideo }}</span></span>
              </button>
            </div>
            <ul class="lv3-links">
              <li v-for="link in study.links" :key="link.url">
                <a :href="link.url" target="_blank" rel="noopener">{{ L(link.label, locale) }}</a>
              </li>
            </ul>
          </section>

          <ClassPaths v-if="study.id === 'rta'" :locale="locale" />
          <CreditsRoll v-if="study.id === 'shimmer'" :locale="locale" :still="fast" />
          <!-- Justice Online: photos from the internship, right before the result panel. -->
          <InternSnapshots v-if="study.id === 'nsh'" :locale="locale" :still="fast" />

          <section v-if="study.status === 'in-development' && !ownBody" class="lv3-section lv3-placeholder" data-debug="construction">
            <p>{{ L(study.intro, locale) }}</p>
            <p class="lv3-note">{{ t.placeholder }}</p>
            <h2>{{ t.willDrop }}</h2>
            <div class="lv3-badges">
              <div v-for="badge in levelBadges" :key="badge.id" class="lv3-badge-row">
                <PixelBadge :id="badge.id" :earned="earned.includes(badge.id)" :locale="locale" :size="28" />
                <span>{{ L(badge.name, locale) }}</span>
              </div>
            </div>
            <div class="lv3-actions">
              <button type="button" class="lv3-btn" @click="back">{{ t.back }}</button>
            </div>
          </section>

          <section v-else ref="resultEl" class="lv3-result" data-debug="result" aria-labelledby="lv3-result-title">
            <h2 id="lv3-result-title">{{ t.result }}</h2>
            <h3 v-if="levelBadges.length">{{ t.resultBadges }}</h3>
            <div v-if="levelBadges.length" class="lv3-badges">
              <div v-for="badge in levelBadges" :key="badge.id" class="lv3-badge-row" :class="{ 'is-earned': earned.includes(badge.id) }">
                <PixelBadge :id="badge.id" :earned="earned.includes(badge.id)" :locale="locale" :size="28" />
                <span>{{ L(badge.name, locale) }}</span>
              </div>
            </div>
            <dl class="lv3-facts">
              <div><dt>{{ t.period }}</dt><dd>{{ L(study.year, locale) }}</dd></div>
              <div v-if="study.game"><dt>{{ t.game }}</dt><dd>{{ L(study.game, locale) }}</dd></div>
              <div>
                <dt>{{ t.role }}</dt>
                <dd>
                  <span>{{ L(study.role, locale) }}</span>
                  <span v-if="DEV && study.roleDraft" class="lv3-draft">{{ t.toConfirm }}</span>
                </dd>
              </div>
              <div v-if="study.studio"><dt>{{ t.studio }}</dt><dd>{{ L(study.studio, locale) }}</dd></div>
              <div v-if="study.engine"><dt>{{ t.engine }}</dt><dd>{{ study.engine }}</dd></div>
              <div><dt>{{ t.tags }}</dt><dd class="lv3-tags"><span v-for="tag in study.tags" :key="tag">{{ tag }}</span></dd></div>
            </dl>
            <div class="lv3-actions">
              <button v-if="nextId" type="button" class="lv3-btn lv3-btn--primary" @click="goNext">{{ t.next }}</button>
              <button type="button" class="lv3-btn" @click="back">{{ t.back }}</button>
            </div>
          </section>
        </main>

        <aside v-if="levelBadges.length && (study.status !== 'in-development' || ownBody)" class="lv3-pickups" data-debug="pickups" :aria-label="t.pickups">
          <p class="lv3-pickups-title">{{ t.pickups }} {{ levelEarned }}/{{ levelBadges.length }}</p>
          <ol>
            <li
              v-for="badge in levelBadges"
              :key="badge.id"
              :class="{ 'is-earned': earned.includes(badge.id), 'is-fresh': fresh === badge.id && !fast }"
            >
              <PixelBadge :id="badge.id" :earned="earned.includes(badge.id)" :locale="locale" :size="20" />
              <span class="lv3-pickup-name">{{ L(badge.name, locale) }}</span>
            </li>
          </ol>
        </aside>
      </div>

      <p class="lv3-toast" role="status" :class="{ 'is-on': Boolean(toast) }">
        <template v-if="toast">
          <PixelBadge :id="toast" :earned="true" :locale="locale" :size="22" :show-label="false" />
          <span>{{ t.pickupNew }}</span>
        </template>
      </p>
      </template>
    </template>

    <section v-else class="lv3-missing">
      <h1>{{ t.notFound }}</h1>
      <router-link to="/">{{ t.back }}</router-link>
    </section>

    <!-- Enter / leave transition (from the lobby's cards only). -->
    <EnterFrame v-if="study && fxMs !== null" :world="study.id" :code="study.level" :title="L(study.hero.title, locale)" :ms="fxMs" full />

    <component :is="DebugOverlay" v-if="DebugOverlay && debugOn" :locale="locale" :show-clear-all="false" :checklist="debugChecklist" />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { useSound } from '@/audio/sfx'
import { badgesOf, caseOf, clearableLevels, L, levelPath, mainLevels, worldNames, type Pillar, type WorldId } from '@/data/v3/caseStudies'
import { themes } from '@/data/v3/themes'
import { ui } from '@/data/v3/copy'
import { useProgress } from '@/v3/progress'
import { beginSeq, coverForRoute, currentSeq, dropCover, endSeq, onSeqForce, revealIfPending, seqAlive, seqNavigate, skipping, slowmo } from '@/v3/wipe'
import { BACK, HOP_WIPE, T } from '@/v3/fxTiming'
import { useGamepad, useV3Fonts } from '@/v3/input'
import ViiStage from '@/components/v3/ViiStage.vue'
import PixelBadge from '@/components/v3/PixelBadge.vue'
import LoopVideo from '@/components/v3/LoopVideo.vue'
import ComboToy from '@/v3/toys/ComboToy.vue'
import LayersToy from '@/v3/toys/LayersToy.vue'
import MarketToy from '@/v3/toys/MarketToy.vue'
import MagnetField from '@/components/v3/magnetwin/MagnetField.vue'
import AbbeyMap from '@/components/v3/rta/AbbeyMap.vue'
import DemoTimeline from '@/components/v3/rta/DemoTimeline.vue'
import ClassPaths from '@/components/v3/rta/ClassPaths.vue'
import CreditsRoll from '@/components/v3/shimmer/CreditsRoll.vue'
import InternSnapshots from '@/components/v3/nsh/InternSnapshots.vue'
import MagnetwinPage from '@/components/v3/magnetwin/MagnetwinPage.vue'
import MagePage from '@/components/v3/mage/MagePage.vue'
import TeamProjectPage from '@/components/v3/team/TeamProjectPage.vue'
import MyRoleBox from '@/components/v3/MyRoleBox.vue'
import EnterFrame from '@/components/v3/EnterFrame.vue'
import { playEvent } from '@/audio/sfx'
import { magnetwin, uncheckedItems } from '@/data/v3/magnetwin'

const route = useRoute()
const router = useRouter()
const { locale: siteLocale } = useI18n()
const { playSfx } = useSound()
useV3Fonts()

const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const t = computed(() => ui[locale.value])
const { earned, fast, award, visit, clear, revealSecret, debugOn, session } = useProgress()
/**
 * The debug view exists only while developing (dev server and editor mode). In a build this is `null` and the
 * component, its notes and its import are dropped from the bundle (P13b).
 */
const DebugOverlay = import.meta.env.DEV ? defineAsyncComponent(() => import('@/components/v3/DebugOverlay.vue')) : null
/** Magnetwin's "not yet checked" list for the debug view; development only. */
const debugChecklist = import.meta.env.DEV
  ? computed(() => (isMag.value ? { title: L(magnetwin.labels.debugList, locale.value), items: uncheckedItems(locale.value) } : null))
  : null
/** Review marks (draft / to confirm) only while developing (P13b). */
const DEV = import.meta.env.DEV
/**
 * False while the enter transition plays (P12): the page body is heavy to mount (a 0.2–0.3 s task), and mounting it
 * under the transition left the screen blank between the wipe and the build. It mounts behind the transition's last
 * frame instead.
 */
const bodyReady = ref(!(session.enterFx && !fast.value))

/**
 * The second half of the enter transition (the lobby did the hop and the wipe): the VII builds up row by row, Seven
 * lands in this world's skin, the title banner sweeps through. Leaving plays it backwards. Skip cinematics or reduced
 * motion: none of it.
 */
const fxMs = ref<number | null>(null)
let fxRaf = 0
let alive = true
/**
 * Play the transition's timeline from `from` to `to` over `duration` ms. Only one runs at a time (a new one replaces
 * the old). A skip (click / Esc / Space) or leaving the page jumps to the end; a timer backs up requestAnimationFrame.
 */
function playFx(from: number, to: number, duration: number) {
  cancelAnimationFrame(fxRaf)
  return new Promise<void>((resolve) => {
    const start = performance.now()
    const total = duration * slowmo()
    const cues = to > from ? [{ at: T.LAND, s: 'land' as const }, { at: T.TITLE_IN, s: 'thud' as const }] : []
    let finished = false
    const backup = window.setTimeout(() => done(), total + 1500)
    function done() {
      if (finished) return
      finished = true
      window.clearTimeout(backup)
      cancelAnimationFrame(fxRaf)
      fxMs.value = to
      resolve()
    }
    // Time advances at most 50 ms a frame: a hitch (e.g. a web font arriving and the page re-laying out) then pauses
    // the transition instead of skipping it, so the banner is never jumped over (P11).
    let elapsed = 0
    let last = start
    const tick = () => {
      if (finished) return
      const now = performance.now()
      // While the banner stands still, a hitch (the page body mounting) may use up the rest of the stand-still: nothing
      // on screen would have moved anyway. Elsewhere it only pauses the transition.
      const ms = fxMs.value ?? 0
      const still = to > from && ms >= T.TITLE_IN + 90 && ms < T.TITLE_HOLD ? (T.TITLE_HOLD - ms) * slowmo() : 0
      elapsed += Math.min(now - last, Math.max(50, still))
      last = now
      const k = skipping() || !alive ? 1 : Math.min(1, elapsed / total)
      fxMs.value = from + (to - from) * k
      while (cues.length && fxMs.value >= cues[0].at) {
        const cue = cues.shift()!
        if (k < 1) playEvent(cue.s)
      }
      if (k < 1) fxRaf = requestAnimationFrame(tick)
      else done()
    }
    fxRaf = requestAnimationFrame(tick)
  })
}

const study = computed(() => caseOf(String(route.params.id)))
const theme = computed(() => themes[study.value?.id ?? 'none'])
const isMag = computed(() => study.value?.id === 'magnetwin')
const isMage = computed(() => study.value?.id === 'mage')
/** Pages with their own body (shared bar, result panel and pickups only). */
const isTeam = computed(() => study.value?.id === 'dreamcatcher' || study.value?.id === 'zero')
const ownBody = computed(() => isMag.value || isMage.value || isTeam.value)
const levelBadges = computed(() => (study.value ? badgesOf(study.value.id) : []))
const levelEarned = computed(() => levelBadges.value.filter((b) => earned.value.includes(b.id)).length)
/** Everything that can be "read" for progress: case-study sections plus skill cards. */
const readable = computed(() => [
  ...(study.value?.pillars ?? []).map((p) => ({ id: p.id, badge: p.badge })),
  ...(study.value?.myWorkList?.badge ? [{ id: 'worklist', badge: study.value.myWorkList.badge }] : []),
  ...(study.value?.extraReads ?? []),
  ...(study.value?.skills ?? []).map((s) => ({ id: s.id, badge: s.badge }))
])
const showIntro = computed(() => Boolean(study.value && study.value.intro.en && study.value.status !== 'in-development' && !study.value.pillars.some((p) => p.from === 'intro')))
const youtube = computed(() => study.value?.media.find((m) => m.kind === 'youtube') ?? null)
/** "Next level" follows the lobby's order (P14: team projects first, then solo). */
const order: WorldId[] = mainLevels
const nextId = computed(() => {
  const id = study.value?.id
  if (!id) return null
  return order[order.indexOf(id) + 1] ?? null
})

/** The whole page takes this world's tokens. */
const skin = computed(() => {
  const page = theme.value.page
  return {
    '--bg': page.bg,
    '--surface': page.surface,
    '--text': page.text,
    '--muted': page.muted,
    '--accent': page.accent,
    '--accent2': page.accent2,
    '--line': page.line,
    '--on-accent': page.onAccent,
    '--head-font': page.headingFont,
    '--body-font': page.bodyFont,
    '--head-weight': String(page.headingWeight),
    '--radius': page.radius,
    '--texture': page.texture,
    '--vs-line': page.accent
  }
})

function textOf(pillar: Pillar) {
  const s = study.value!
  return pillar.from === 'intro' ? L(s.intro, locale.value) : L(s.myWork[pillar.from], locale.value)
}

const titleEl = ref<HTMLElement | null>(null)
const resultEl = ref<HTMLElement | null>(null)
const videoOn = ref(false)
const read = reactive(new Set<string>())
const fresh = ref<string | null>(null)
const toast = ref<string | null>(null)
let toastTimer = 0
let freshTimer = 0
const dwell = new Map<string, number>()
let observer: IntersectionObserver | null = null

/** One badge per section at most; drops queue in the pickup bar and never cover the text. */
function markRead(sectionId: string) {
  if (read.has(sectionId)) return
  read.add(sectionId)
  const badgeId = readable.value.find((r) => r.id === sectionId)?.badge
  if (!badgeId || !award(badgeId)) return
  playSfx('enable')
  fresh.value = badgeId
  toast.value = badgeId
  window.clearTimeout(toastTimer)
  window.clearTimeout(freshTimer)
  toastTimer = window.setTimeout(() => { toast.value = null }, 3800)
  freshTimer = window.setTimeout(() => { fresh.value = null }, 1200)
}

function observe() {
  observer?.disconnect()
  dwell.forEach((timer) => window.clearTimeout(timer))
  dwell.clear()
  read.clear()
  if (!study.value) return
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target as HTMLElement
      if (target === resultEl.value) {
        if (entry.isIntersecting && study.value && (clearableLevels.includes(study.value.id) || study.value.id === 'nsh')) clear(study.value.id)
        continue
      }
      const id = target.dataset.section!
      if (entry.isIntersecting) {
        // "Read" = the end of the section stayed on screen for a moment…
        dwell.set(id, window.setTimeout(() => markRead(id), fast.value ? 0 : 900))
      } else {
        window.clearTimeout(dwell.get(id))
        // …or the reader scrolled past it.
        if (entry.boundingClientRect.top < 0) markRead(id)
      }
    }
  }, { rootMargin: '0px 0px -12% 0px' })
  document.querySelectorAll('.lv3-sentinel').forEach((el) => observer!.observe(el))
  if (resultEl.value) observer.observe(resultEl.value)
}

/**
 * Back to the lobby (1.2 s): the arrival played backwards, a wipe, and the lobby uncovers itself. It is one sequence:
 * a second press, a click or Space skips to the end; browser back ends it on the spot (so it never covers the page
 * the visitor already reached); after 3 s it is ended by force and the lobby shown.
 */
let leaving = false
async function back() {
  const id = study.value?.id
  const target = { path: '/', query: id ? { world: id } : {} }
  if (leaving) return
  playSfx('close')
  if (fast.value) {
    void router.push(target)
    return
  }
  leaving = true
  const seq = beginSeq()
  onSeqForce((reason) => {
    fxMs.value = null
    leaving = false
    if (reason === 'timeout' && alive) void router.push(target)
  })
  window.scrollTo({ top: 0, behavior: 'instant' })
  await playFx(fxMs.value ?? T.END, T.WIPE_END, BACK.rewind)
  if (seqAlive(seq)) await coverForRoute('#171b30', undefined, BACK.cover, BACK.reveal)
  if (!seqAlive(seq)) {
    dropCover()
    fxMs.value = null
    leaving = false
    return
  }
  fxMs.value = null
  await seqNavigate(() => router.push(target))
  leaving = false
}

async function goNext() {
  if (!nextId.value) return
  playSfx('page')
  visit(nextId.value)
  const target = levelPath(nextId.value)
  if (fast.value) {
    void router.push(target)
    return
  }
  const seq = beginSeq()
  await coverForRoute(themes[nextId.value].page.bg, undefined, HOP_WIPE)
  if (seqAlive(seq)) await seqNavigate(() => router.push(target))
}

function onKey(event: KeyboardEvent) {
  if (import.meta.env.DEV && event.key === '`') debugOn.value = !debugOn.value
  else if (event.key === 'Escape') void back()
}

useGamepad({ left: () => undefined, right: () => undefined, confirm: () => undefined, back: () => { void back() } })

async function arrive() {
  if (!study.value) return
  visit(study.value.id)
  // Reaching the hidden level by its URL counts as finding it.
  if (study.value.status === 'hidden') revealSecret()
  videoOn.value = false
  window.scrollTo({ top: 0 })
  const seq = currentSeq()
  if (session.enterFx === study.value.id && !fast.value && seq) {
    // The lobby did the hop and the wipe; this page plays the rest: build, land, banner.
    session.enterFx = null
    onSeqForce(() => {
      fxMs.value = null
      void showBody()
    })
    // Mount the frame at its first beat before the lobby's cover lifts: otherwise the page showed bare for a few
    // frames until the first animation frame ran (P11, seen in the 10 fps capture).
    fxMs.value = T.WIPE_END
    await nextTick()
    dropCover()
    // The body mounts while the title banner stands still (fully in, not yet leaving): the hitch that costs only
    // holds the banner a moment longer, instead of freezing the build or adding a dead frame at the end.
    const stopMount = watch(fxMs, (ms) => {
      if (ms !== null && ms >= T.TITLE_IN + 95 && !bodyReady.value) {
        stopMount()
        // Let the fully-in banner reach the screen first, then mount (the next task, after that frame's paint).
        requestAnimationFrame(() => window.setTimeout(() => void showBody(), 0))
      }
    })
    await playFx(T.WIPE_END, T.END, T.END - T.WIPE_END)
    stopMount()
    await showBody()
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    fxMs.value = null
    endSeq(seq)
  } else {
    session.enterFx = null
    await showBody()
    await revealIfPending()
    endSeq()
  }
}

/** Mount the page body (if the transition held it back), then focus the title and start watching the sections. */
async function showBody() {
  bodyReady.value = true
  await nextTick()
  ;(titleEl.value ?? document.querySelector<HTMLElement>('.mw-title, .mg-title'))?.focus({ preventScroll: true })
  observe()
}

// The tab title follows the level and the language (the router only sets the site title).
watch([study, locale], () => {
  if (study.value) document.title = `${L(study.value.hero.title, locale.value)} · Seven Zhang`
}, { immediate: true })

// "Next level" reuses this component: re-run the arrival when the id changes.
watch(() => route.params.id, () => { void arrive() })

onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (import.meta.env.DEV && route.query.debug === '1') debugOn.value = true
  void arrive()
})
onBeforeUnmount(() => {
  alive = false
  cancelAnimationFrame(fxRaf)
  window.removeEventListener('keydown', onKey)
  observer?.disconnect()
  dwell.forEach((timer) => window.clearTimeout(timer))
  window.clearTimeout(toastTimer)
  window.clearTimeout(freshTimer)
})
</script>

<style scoped>
.lv3 {
  min-height: 100vh;
  color: var(--text);
  background: var(--texture), var(--bg);
  background-color: var(--bg);
  font-family: var(--body-font);
  font-size: 1.0625rem;
  line-height: 1.6;
}
/* Under the enter transition nothing of the page is painted (its textured background cost ~0.2 s to raster). */
.lv3.is-veiled { background: var(--bg); }
.lv3.is-veiled > :not(.ef) { visibility: hidden; }
.lv3 :is(h1, h2, h3) { font-family: var(--head-font); font-weight: var(--head-weight); color: var(--text); letter-spacing: 0; }
.lv3 :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.lv3 p { margin: 0; }
.lv3 kbd {
  padding: 0 6px;
  border: 1px solid currentColor;
  border-bottom-width: 3px;
  border-radius: 3px;
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-variant-numeric: tabular-nums;
  font-size: 0.8rem;
}

.lv3-bar {
  position: sticky;
  /* Under the site bar (P14), which publishes its height. */
  top: var(--sb-h, 0px);
  z-index: 20;
  padding: 10px clamp(16px, 4vw, 48px);
  display: flex;
  align-items: center;
  gap: 18px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(8px);
}
.lv3-back {
  min-height: 44px;
  padding: 0 14px 0 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: transparent;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.lv3-back:hover { border-color: var(--accent); }
.lv3-bar-title { display: flex; gap: 10px; font-weight: 600; }
.lv3-code { color: var(--accent); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-variant-numeric: tabular-nums; }
/* P14c: reading progress is a quiet aside; it must not compete with the title or the My role box. */
.lv3-progress { margin-left: auto !important; display: flex; align-items: center; gap: 5px; opacity: 0.55; }
.lv3-pip { width: 8px; height: 8px; border: 1.5px solid var(--muted); }
.lv3-pip.is-read { border-color: var(--accent); background: var(--accent); }
.lv3-progress-text { margin-left: 4px; color: var(--muted); font-size: 0.76rem; }

.lv3-hero {
  max-width: min(92vw, 75rem);
  margin: 0 auto;
  padding: clamp(18px, 3vh, 36px) clamp(16px, 4vw, 48px) 12px;
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(220px, 0.6fr);
  align-items: center;
  gap: 40px;
}
.lv3-world { color: var(--muted); font-size: 0.92rem; }
.lv3-hero h1 { margin: 6px 0 0; font-size: clamp(2.2rem, 4vw, 3.2rem); line-height: 1.08; }
.lv3-hero h1:focus { outline: none; }
.lv3-kind { margin-top: 10px !important; color: var(--accent); font-size: 1.05rem; }
.lv3-subtitle { margin-top: 10px !important; color: var(--accent); font-family: var(--head-font); font-size: 1.3rem; font-weight: 600; }
.lv3-pitch { max-width: 38rem; margin-top: 14px !important; font-size: 1.15rem; }
.lv3-meta { margin: 18px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
.lv3-meta li { padding: 2px 10px; color: var(--muted); border: 1px solid var(--line); border-radius: var(--radius); font-size: 0.88rem; }
/* The VII's square has empty sky above and below the letters: let the copy, not that space, set the hero's height. */
.lv3-hero-vii { justify-self: end; width: min(100%, 22rem); margin-block: -2.5rem; }
.lv3-hero-vii :deep(.vs) { width: 100%; }

.lv3-role { max-width: min(92vw, 75rem); margin: 0 auto 1.6rem; padding: 0 clamp(16px, 4vw, 48px); }
.lv3-hero-media { max-width: min(92vw, 75rem); margin: 0 auto; padding: 0 clamp(16px, 4vw, 48px); }
.lv3-hero-media > img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; max-height: 52svh; object-fit: cover; border: 1px solid var(--line); border-radius: var(--radius); }

.lv3-body {
  max-width: min(92vw, 75rem);
  margin: 0 auto;
  padding: 16px clamp(16px, 4vw, 48px) 96px;
  display: grid;
  /* P13 §2: the main column takes the content width (maps, toys, videos grow with it); paragraphs stay ≤ 42em. */
  grid-template-columns: minmax(0, 1fr) minmax(200px, 250px);
  justify-content: space-between;
  gap: 48px;
}
.lv3-worktitle { margin: 40px 0 0; font-size: 1.9rem; line-height: 1.2; }
.lv3-section { position: relative; padding: 28px 0 8px; }
.lv3-section h2 { margin: 0 0 12px; font-size: 2rem; line-height: 1.2; }
.lv3-section h3 { margin: 0 0 8px; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 12px; font-size: 1.35rem; line-height: 1.25; }
.lv3-section p { max-width: 42em; font-size: 1.1rem; line-height: 1.7; }
.lv3-worklist ul { max-width: 46em; }
.lv3-intro p { font-size: 1.2rem; }
.lv3-sentinel { position: absolute; left: 0; bottom: 0; width: 1px; height: 1px; }
.lv3-section h2 .lv3-draft { margin-left: 10px; vertical-align: middle; }
.lv3-worklist ul { margin: 0; padding-left: 1.2em; display: grid; gap: 10px; }
.lv3-worklist li { font-size: 1.08rem; line-height: 1.7; }
.lv3-worklist li::marker { color: var(--accent); }

/* Skill cards: the official icon, name, type, a summary in Seven's words, and a jump into the video. */
.lv3-skill-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.lv3-skill {
  position: relative;
  padding: 20px;
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--surface) 85%, transparent);
}
.lv3-skill-icon { width: 84px; height: 84px; border-radius: 50%; box-shadow: 0 0 0 2px var(--accent), 0 0 0 6px rgba(79, 193, 166, 0.15); }
.lv3-skill h3 { margin: 0; font-size: 1.5rem; }
.lv3-skill-type { margin-top: 2px !important; color: var(--accent); font-size: 0.9rem; }
.lv3-skill-body > p:not(.lv3-skill-type) { margin-top: 10px !important; font-size: 1rem !important; line-height: 1.7; }
.lv3-skill-video {
  min-height: 44px;
  margin-top: 14px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  color: var(--on-accent);
  border-radius: var(--radius);
  background: var(--accent);
  font-weight: 700;
  text-decoration: none;
}
.lv3-skill-video:hover { filter: brightness(1.1); }
.lv3-skill.is-locked { border-style: dashed; background: color-mix(in srgb, var(--surface) 45%, transparent); }
.lv3-skill-lock {
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.3);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--muted) 60%, transparent);
}
.lv3-skill-lock svg { width: 44%; height: 44%; fill: var(--muted); }
.lv3-skill-lock .lv3-lock-hole { fill: var(--bg); }
.lv3-skill.is-locked h3 { color: var(--muted); }
.lv3-source { margin-top: 14px !important; font-size: 0.85rem !important; }
.lv3-source a { color: var(--muted); }
/* Process cards: screenshot on top, caption below; two per row on desktop. */
.lv3-process-list { margin: 6px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.lv3-process-card { display: grid; align-content: start; border: 1px solid var(--line); border-radius: var(--radius); background: color-mix(in srgb, var(--surface) 85%, transparent); overflow: hidden; }
.lv3-process-shot { display: block; aspect-ratio: 16 / 9; background: #000; }
.lv3-process-shot img { width: 100%; height: 100%; display: block; object-fit: cover; }
.lv3-process-shot:hover img { opacity: 0.88; }
.lv3-process-copy { padding: 12px 14px 16px; }
.lv3-process-copy h3 { margin: 0 0 6px; font-size: 1.3rem; line-height: 1.3; }
.lv3-process-copy p { font-size: 0.98rem !important; line-height: 1.65 !important; }
.lv3-journal {
  min-height: 44px;
  margin-top: 18px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  color: var(--on-accent);
  border-radius: var(--radius);
  background: var(--accent);
  font-weight: 700;
  text-decoration: none;
}
.lv3-journal:hover { filter: brightness(1.1); }
.lv3-loop { margin-top: 16px; --loop-border: 1px solid var(--line); --loop-radius: var(--radius); }
.lv3-draft { padding: 0 6px; color: var(--accent2); border: 1px dashed currentColor; font-family: var(--body-font); font-size: 0.8rem; font-weight: 600; }

.lv3-video { aspect-ratio: 16 / 9; border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; background: #000; }
.lv3-video iframe { width: 100%; height: 100%; border: 0; display: block; }
.lv3-video-play { position: relative; width: 100%; height: 100%; padding: 0; border: 0; background: #000; cursor: pointer; }
.lv3-video-play img { width: 100%; height: 100%; object-fit: cover; opacity: 0.55; }
.lv3-video-play span {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 10px 18px;
  color: var(--on-accent);
  background: var(--accent);
  border-radius: var(--radius);
  font: inherit;
  font-weight: 700;
}
.lv3-links { margin: 14px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 10px; }
.lv3-links a {
  min-height: 44px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  color: var(--text);
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  font-weight: 600;
  text-decoration: none;
}
.lv3-links a:hover { color: var(--on-accent); background: var(--accent); }
.lv3-note { margin-top: 14px !important; padding: 12px 14px; color: var(--muted); border-left: 3px solid var(--accent); background: color-mix(in srgb, var(--surface) 80%, transparent); }

.lv3-badges { margin-top: 12px; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.lv3-badge-row { display: flex; align-items: center; gap: 12px; color: var(--muted); }
.lv3-badge-row.is-earned { color: var(--text); }

.lv3-result {
  margin-top: 56px;
  padding: 28px;
  border: 2px solid var(--accent);
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.35);
}
.lv3-result h2 { margin: 0; font-size: 2rem; }
.lv3-result h3 { margin: 18px 0 0; color: var(--muted); font-family: var(--body-font); font-size: 0.95rem; font-weight: 500; }
.lv3-facts { margin: 22px 0 0; display: grid; gap: 8px; }
.lv3-facts div { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 12px; }
.lv3-facts dt { color: var(--muted); }
.lv3-facts dd { margin: 0; display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; }
.lv3-tags span + span::before { content: "/ "; color: var(--muted); }
.lv3-actions { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px; }
.lv3-btn {
  min-height: 46px;
  padding: 0 22px;
  color: var(--text);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: transparent;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.lv3-btn:hover { border-color: var(--accent); }
.lv3-btn--primary { color: var(--on-accent); border-color: var(--accent); background: var(--accent); }

/* P14c: pickups stay faint and small until pointed at. */
.lv3-pickups { position: sticky; top: 90px; align-self: start; margin-top: 40px; opacity: 0.5; transition: opacity 160ms ease-out; }
.lv3-pickups:hover, .lv3-pickups:focus-within { opacity: 1; }
.lv3-pickups-title { margin-bottom: 8px !important; color: var(--muted); font-size: 0.78rem; }
.lv3-pickups ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.lv3-pickups li { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 0.8rem; line-height: 1.3; }
.lv3-pickups li.is-earned { color: var(--text); }
.lv3-pickups li.is-fresh :deep(.pb) { animation: lv3-drop 480ms steps(6, end) both; }
@keyframes lv3-drop {
  /* Never starts invisible: the icon must read in every frame, even if a capture lands mid-drop. */
  0% { transform: translateX(24px) scale(0.7); }
  50% { transform: translateX(0) scale(1.25); }
  100% { transform: none; }
}

.lv3-toast {
  position: fixed;
  left: 50%;
  bottom: 18px;
  z-index: 40;
  padding: 6px 14px 6px 6px;
  display: none;
  align-items: center;
  gap: 10px;
  transform: translateX(-50%);
  color: var(--text);
  border: 2px solid var(--accent);
  background: var(--surface);
}

.lv3-missing { padding: 120px 24px; text-align: center; }
.lv3-missing a { color: var(--accent); }

/* ---------- World skins: what makes each level its own place ---------- */
.lv3--rta .lv3-hero h1 { color: #f3dca4; text-shadow: 0 2px 0 #3a2a10; }
.lv3--rta .lv3-section > h3::before { content: ""; width: 10px; height: 10px; margin-right: 2px; align-self: center; background: var(--accent); transform: rotate(45deg); }
.lv3--rta .lv3-result { border-image: linear-gradient(180deg, #f3dca4, #a87b3c) 1; }

.lv3--shimmer .lv3-hero h1 { text-shadow: 2px 0 0 rgba(255, 79, 216, 0.75), -2px 0 0 rgba(70, 227, 255, 0.75); }
.lv3--shimmer .lv3-section h3 { color: var(--accent); }
.lv3--shimmer .lv3-result { box-shadow: 6px 6px 0 rgba(255, 79, 216, 0.35); }

/* Steam: client panels, a store-blue rule and a green primary button. */
.lv3--steam .lv3-section { padding: 22px 22px 14px; margin-top: 14px; background: linear-gradient(90deg, rgba(102, 192, 244, 0.08), rgba(22, 32, 45, 0.6)); border-radius: var(--radius); }
.lv3--steam .lv3-worktitle { color: var(--accent); }
.lv3--steam .lv3-btn--primary { color: #fff; border-color: #75b022; background: linear-gradient(180deg, #75b022, #588a1b); }

.lv3--magnetwin .lv3-body { position: relative; z-index: 1; padding-top: 72px; }
.lv3--mage .lv3-body { padding-top: 64px; }
.lv3--mage .lv3-result { border: 2px solid #3b2a1e; border-radius: 6px; background: #f2e6c8; box-shadow: 4px 4px 0 rgba(59, 42, 30, 0.2); }
.lv3--magnetwin .lv3-result { background: rgba(18, 18, 19, 0.94); box-shadow: -6px 0 0 #d8443a, 6px 0 0 #3a6fd8; }
.lv3--magnetwin .lv3-placeholder { border: 2px dashed rgba(242, 242, 242, 0.4); padding: 24px; margin-top: 24px; background: repeating-linear-gradient(-45deg, rgba(216, 68, 58, 0.5) 0 12px, transparent 12px 24px) top / 100% 10px no-repeat; }

.lv3--nsh .lv3-hero h1 { font-size: clamp(2rem, 4vw, 3.2rem); }
.lv3--nsh .lv3-section > h3::before { content: ""; width: 14px; height: 14px; margin-right: 2px; align-self: center; border: 2px solid var(--accent2); }
.lv3--nsh .lv3-result { border-color: var(--accent); box-shadow: 6px 6px 0 rgba(200, 69, 47, 0.35); }

@media (max-width: 900px) {
  .lv3-hero { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  /* P14 §3: on narrow screens the VII would push “My role” off the first screen. */
  .lv3-hero-vii { display: none; }
  .lv3-body { grid-template-columns: minmax(0, 1fr); }
  .lv3-pickups { display: none; }
  .lv3-skill-grid { grid-template-columns: minmax(0, 1fr); }
  .lv3-process-list { grid-template-columns: minmax(0, 1fr); }
  .lv3-toast.is-on { display: inline-flex; }
  .lv3-progress-text { display: none; }
}
@media (max-width: 520px) {
  .lv3-bar { gap: 10px; padding-top: 6px; padding-bottom: 6px; }
  .lv3-back { min-height: 40px; font-size: 0.92rem; }
  .lv3-bar-title { display: none; }
  .lv3-result { padding: 20px; }
  .lv3-facts div { grid-template-columns: 1fr; gap: 0; }
  .lv3-skill { grid-template-columns: 64px minmax(0, 1fr); padding: 16px; gap: 12px; }
  .lv3-skill-icon { width: 64px; height: 64px; }
  .lv3--steam .lv3-section { padding: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .lv3-pickups li.is-fresh :deep(.pb) { animation: none; }
}
</style>
