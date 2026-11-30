<template>
  <div class="cpd" @keydown="onKey">
    <!-- Entry: the lobby's player card (click) or the C key. The window grows out of the card. -->
    <button v-if="!hideCard" ref="cardEl" type="button" class="cpd-card" :aria-expanded="open" @click="toggle()">
      <img class="cpd-avatar-sm" src="/img/brand/seven/seven-portrait.png" alt="" />
      <span><b>{{ panel.name }}</b> <span>{{ L(panel.cls, locale) }}</span></span>
      <kbd>{{ panel.hotkey }}</kbd>
    </button>

    <!--
      Fixed frame: 860 × 640 on a desktop (scaled down to fit a smaller window), the whole screen on a phone. Switching
      tabs never moves the frame by a pixel; long pages scroll inside the content area.
    -->
    <div v-if="open" class="cpd-fit" :style="{ '--k': String(scale) }">
      <Transition name="cpd-win" :duration="still ? 0 : 220" appear>
        <section class="cpd-sheet" :class="{ 'is-still': still }" :style="{ transformOrigin: origin }" role="dialog" :aria-label="L(panel.title, locale)">
          <header class="cpd-bar">
            <span class="cpd-bar-gem" aria-hidden="true"></span>
            <h2>{{ panel.name }} · {{ L(panel.title, locale) }}</h2>
            <button type="button" class="cpd-x" :aria-label="locale === 'zh' ? '关闭' : 'Close'" @click="toggle(false)">×</button>
          </header>

          <div class="cpd-frame">
            <div ref="bodyEl" class="cpd-body" :class="{ 'is-flip': !still }">
              <!-- Profile: the old home page's "My path", photo in a gold pixel ring. -->
              <div v-if="tab === 'profile'" :key="'profile'" class="cpd-profile">
                <div class="cpd-me">
                  <div class="cpd-photo"><img :src="about.photo" :alt="L(about.photoAlt, locale)" /></div>
                  <p class="cpd-quest"><i aria-hidden="true"></i>{{ L(about.quest, locale) }}</p>
                  <p class="cpd-where">{{ L(about.location, locale) }}</p>
                </div>
                <div class="cpd-path">
                  <p class="cpd-eyebrow">{{ L(about.eyebrow, locale) }}</p>
                  <h3 class="cpd-path-title">{{ L(about.title, locale) }}</h3>
                  <p class="cpd-lead">{{ L(about.lead, locale) }}</p>
                  <p class="cpd-text">{{ L(about.body, locale) }}</p>
                  <blockquote class="cpd-motto">{{ L(about.motto, locale) }}</blockquote>
                  <ul class="cpd-stats">
                    <li v-for="st in about.stats" :key="st.id"><b>{{ st.value }}</b><span>{{ L(st.label, locale) }}</span></li>
                  </ul>
                  <button type="button" class="cpd-btn cpd-btn--invite" :aria-expanded="invite" @click="invite = !invite">{{ L(panel.invite, locale) }}</button>
                  <h4 class="cpd-sub">{{ L(about.craftTitle, locale) }}</h4>
                  <ul class="cpd-craft">
                    <li v-for="c in about.craft" :key="c.id">
                      <span class="cpd-craft-glyph" aria-hidden="true">{{ c.glyph }}</span>
                      <b>{{ L(c.title, locale) }}</b>
                      <span>{{ L(c.body, locale) }}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <!-- Character: tools are the equipment around a turnable figure. Every block has a fixed place. -->
              <div v-else-if="tab === 'char'" :key="'char'" class="cpd-char">
                <div class="cpd-who">
                  <p class="cpd-name">{{ panel.name }} <span>{{ L(panel.fullName, locale) }}</span></p>
                  <p class="cpd-cls">{{ L(panel.cls, locale) }} · {{ L(panel.where, locale) }}</p>
                  <p class="cpd-intro">{{ L(panel.intro, locale) }}</p>
                </div>
                <ul class="cpd-slots">
                  <li v-for="g in panel.gear" :key="g.id">
                    <button type="button" class="cpd-slot" :class="[`q-${g.level}`, { 'is-on': gear === g.id }]" :aria-label="g.name" :aria-describedby="`tip-${g.id}`" @mouseenter="gear = g.id" @focus="gear = g.id" @click="gear = g.id">{{ g.glyph }}</button>
                  </li>
                </ul>
                <figure class="cpd-figure">
                  <div class="cpd-stage">
                    <img class="cpd-model" :class="{ 'is-still': still }" :src="facingFiles[facing]" :alt="`${panel.name}, ${L(facings[facing], locale)}`" />
                    <span class="cpd-pedestal" aria-hidden="true"></span>
                  </div>
                  <div class="cpd-turn">
                    <button type="button" :aria-label="L(turnLeft, locale)" @click="turn(-1)">◀</button>
                    <span>{{ L(facings[facing], locale) }}</span>
                    <button type="button" :aria-label="L(turnRight, locale)" @click="turn(1)">▶</button>
                  </div>
                </figure>
                <!-- Game-style tooltip in a fixed box: name in its quality colour, proficiency, where it was used, flavour. -->
                <div class="cpd-tipbox">
                  <div v-for="g in panel.gear" v-show="gear === g.id" :id="`tip-${g.id}`" :key="g.id" class="cpd-tip" role="tooltip">
                    <p class="cpd-tip-name" :class="`q-${g.level}`">{{ g.name }}</p>
                    <p>
                      <span class="cpd-tip-key">{{ L(panel.proficiency, locale) }}</span>
                      <span :class="`q-${g.level}`">{{ L(panel.quality[g.level], locale) }}</span>
                      <span v-if="DEV && g.check" class="cpd-check">{{ L(panel.toCheck, locale) }}</span>
                    </p>
                    <p v-if="g.used.length">
                      <span class="cpd-tip-key">{{ L(panel.usedIn, locale) }}</span>
                      <template v-for="(id, i) in g.used" :key="id"><router-link :to="`/games/${id}`">{{ L(panel.levelNames[id], locale) }}</router-link><span v-if="i < g.used.length - 1">、</span></template>
                    </p>
                    <p class="cpd-flavor">{{ L(g.note, locale) }}</p>
                  </div>
                  <p class="cpd-legend">
                    <span class="q-mastered">■ {{ L(panel.quality.mastered, locale) }}</span>
                    <span class="q-proficient">■ {{ L(panel.quality.proficient, locale) }}</span>
                    <span class="q-familiar">■ {{ L(panel.quality.familiar, locale) }}</span>
                  </p>
                </div>
              </div>

              <!-- Reputation: a standing bar with its level word; open one for its quests. Academies at the bottom. -->
              <div v-else-if="tab === 'rep'" :key="'rep'" class="cpd-rep-wrap">
                <template v-for="grp in repGroups" :key="grp.id">
                  <h3 v-if="grp.title" class="cpd-sub">{{ L(grp.title, locale) }}</h3>
                  <ul class="cpd-rep">
                    <li v-for="r in grp.rows" :key="r.id">
                      <button
                        type="button"
                        class="cpd-rep-row"
                        :class="{ 'is-flash': flashRow === r.id, 'is-raid': r.id === 'uscgames' && coop }"
                        :aria-expanded="rep === r.id"
                        :disabled="!r.quests.length"
                        @click="onRep(r.id)"
                      >
                        <span class="cpd-rep-name">{{ L(r.name, locale) }}<span v-if="r.id === 'uscgames' && coop" class="cpd-raid-tag">RAID</span></span>
                        <span class="cpd-rep-bar" :style="{ '--fill': `${((r.level + 1) / panel.repLevels.length) * 100}%` }">
                          <span class="cpd-rep-fill"></span>
                          <span class="cpd-rep-word">{{ L(panel.repLevels[r.level], locale) }}</span>
                        </span>
                        <span class="cpd-rep-sub">{{ L(r.sub, locale) }} · {{ L(panel.standing[r.standing], locale) }}</span>
                      </button>
                      <div v-if="rep === r.id" class="cpd-quests">
                        <ul>
                          <li v-for="(q, i) in r.quests" :key="i"><span class="cpd-quest-mark" aria-hidden="true">!</span>{{ L(q, locale) }}</li>
                        </ul>
                        <p v-if="r.tags" class="cpd-tags"><span v-for="tg in r.tags" :key="tg">{{ tg }}</span></p>
                      </div>
                    </li>
                  </ul>
                </template>
                <p class="cpd-note">{{ L(panel.repNote, locale) }}</p>
              </div>

              <!-- Talents: cells joined by lines; the ones a level trained are lit. Languages underneath. -->
              <div v-else-if="tab === 'talent'" :key="'talent'" class="cpd-talent-wrap">
                <div class="cpd-talents">
                  <div class="cpd-tree">
                    <svg class="cpd-tree-lines" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M50 50H150H250M50 150H150H250M50 50V150M150 50V150M250 50V150" />
                    </svg>
                    <button
                      v-for="(tl, i) in panel.talents"
                      :key="tl.id"
                      type="button"
                      class="cpd-talent"
                      :class="{ 'is-on': talent === tl.id, 'is-lit': tl.from.length > 0 }"
                      :style="{ gridColumn: (i % 3) + 1, gridRow: Math.floor(i / 3) + 1 }"
                      @click="talent = tl.id"
                    >
                      <span class="cpd-talent-icon" aria-hidden="true">{{ tl.glyph }}</span>
                      <span>{{ L(tl.name, locale) }}</span>
                    </button>
                  </div>
                  <div class="cpd-talent-info">
                    <p class="cpd-tip-name">{{ L(currentTalent.name, locale) }}</p>
                    <p>{{ L(panel.talentNote, locale) }}:</p>
                    <ul v-if="currentTalent.from.length">
                      <li v-for="id in currentTalent.from" :key="id">
                        <router-link v-if="id !== 'engine'" :to="`/games/${id}`">{{ L(panel.levelNames[id], locale) }}</router-link>
                        <span v-else>{{ L(panel.levelNames[id], locale) }}</span>
                      </li>
                    </ul>
                    <p v-else class="cpd-fill">{{ L(panel.talentEmpty, locale) }}</p>
                  </div>
                </div>
                <h3 class="cpd-sub">{{ L(panel.langTitle, locale) }}</h3>
                <div class="cpd-langs">
                  <div>
                    <p class="cpd-tip-key">{{ L(panel.codeLangs, locale) }}</p>
                    <p class="cpd-tags"><span v-for="tg in panel.codeTags" :key="tg">{{ tg }}</span></p>
                  </div>
                  <div>
                    <p class="cpd-tip-key">{{ L(panel.spokenTitle, locale) }}</p>
                    <ul class="cpd-spoken">
                      <li v-for="sp in panel.spoken" :key="sp.id">
                        <span class="cpd-spoken-name">{{ L(sp.name, locale) }}</span>
                        <span class="cpd-spoken-bar"><span :style="{ width: `${sp.fill * 100}%` }"></span></span>
                        <span class="cpd-spoken-text">{{ L(sp.text, locale) }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- /played: interests first, then a pixel badge per game, a bar per playtime. -->
              <div v-else-if="tab === 'played'" :key="'played'" class="cpd-played-wrap">
                <h3 class="cpd-sub">{{ L(panel.interestsTitle, locale) }}</h3>
                <p class="cpd-interests">{{ L(panel.interests, locale) }}</p>
                <div class="cpd-played">
                  <p class="cpd-cmd">/played</p>
                  <ul>
                    <li v-for="(row, i) in panel.played" :key="row[0]" class="cpd-line">
                      <span class="cpd-game-icon" :style="{ '--g': gameColours[i % gameColours.length] }" aria-hidden="true">{{ initials(row[0]) }}</span>
                      <span class="cpd-game-name">{{ row[0] }}</span>
                      <span class="cpd-game-bar"><span :style="{ width: `${(parseInt(row[1]) / 1500) * 100}%` }"></span></span>
                      <span class="cpd-game-h">{{ row[1] }}</span>
                    </li>
                  </ul>
                  <p class="cpd-more">{{ L(panel.playedMore, locale) }}</p>
                </div>
              </div>

              <!-- Achievements: only things that happened, with when. -->
              <ul v-else :key="'ach'" class="cpd-ach">
                <li v-for="a in panel.achievements" :key="a.id">
                  <span class="cpd-ach-icon" aria-hidden="true"></span>
                  <span class="cpd-ach-text">
                    <b>{{ L(a.name, locale) }}</b>
                    <span>{{ L(a.text, locale) }}</span>
                  </span>
                  <span class="cpd-ach-date">{{ a.date }}</span>
                </li>
              </ul>
            </div>

            <!-- Tabs as bookmarks down the side. -->
            <nav class="cpd-tabs" role="tablist" :aria-label="L(panel.title, locale)">
              <button v-for="tb in panel.tabs" :key="tb.id" type="button" role="tab" :aria-selected="tab === tb.id" @click="setTab(tb.id)">{{ L(tb.label, locale) }}</button>
            </nav>
          </div>

          <footer class="cpd-foot">
            <a class="cpd-btn" :href="panel.resume" download>{{ L(panel.exportCard, locale) }}</a>
            <button type="button" class="cpd-btn cpd-btn--invite" :aria-expanded="invite" @click="invite = !invite">{{ L(panel.invite, locale) }}</button>
          </footer>

          <!-- Contact card: floats over the content, so the frame keeps its size. -->
          <div v-if="invite" class="cpd-contacts" role="group" :aria-label="L(panel.inviteTitle, locale)">
            <p class="cpd-contacts-head">{{ L(panel.inviteTitle, locale) }} <button type="button" class="cpd-x cpd-x--sm" :aria-label="locale === 'zh' ? '关闭' : 'Close'" @click="invite = false">×</button></p>
            <ul>
              <li v-for="c in panel.contacts" :key="c.id">
                <span class="cpd-c-label">{{ txt(c.label) }}</span>
                <a v-if="c.url" :href="c.url" target="_blank" rel="noopener">{{ txt(c.text) }}</a>
                <span v-else-if="txt(c.text)">{{ txt(c.text) }}</span>
                <span v-else class="cpd-fill">{{ L(panel.missing, locale) }}</span>
              </li>
            </ul>
          </div>
        </section>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { L, type Localized } from '@/data/v3/caseStudies'
import { playEvent } from '@/audio/sfx'
import { about, panel } from '@/data/v3/lobbyExtras'

/**
 * `hideCard`: opened from somewhere else (the lobby's player card), so no entry card of its own; closing emits `close`.
 * `hotkey`: whether C toggles it (the lobby handles C itself).
 * `startInvite`: open with the contact card showing (the lobby's "Contact").
 * `coop`: the hidden co-op raid is unlocked (the USC Games row unlocks it: emits `coop`).
 */
const props = withDefaults(defineProps<{ locale: 'en' | 'zh'; startTab?: string; startOpen?: boolean; still?: boolean; hideCard?: boolean; hotkey?: boolean; startInvite?: boolean; coop?: boolean }>(), {
  startTab: 'profile',
  startOpen: true,
  still: false,
  hideCard: false,
  hotkey: true,
  startInvite: false,
  coop: false
})
const emit = defineEmits<{ close: []; coop: [] }>()
const open = ref(props.startOpen)
const tab = ref(props.startTab)
const gear = ref('ue5')
const rep = ref(props.startTab === 'rep' ? '' : 'netease')
const talent = ref('combat')
const invite = ref(props.startInvite)
const facing = ref(0)
const flashRow = ref('')
const bodyEl = ref<HTMLElement | null>(null)
/** Review marks ("to check") show only while developing (P13b). */
const DEV = import.meta.env.DEV
/** Turning right walks through front → right → back → left. */
const facingFiles = ['/img/brand/seven/seven-front.png', '/img/brand/seven/seven-right.png', '/img/brand/seven/seven-back.png', '/img/brand/seven/seven-left.png']
const facings = [{ en: 'Front', zh: '正面' }, { en: 'Right', zh: '右侧' }, { en: 'Back', zh: '背面' }, { en: 'Left', zh: '左侧' }]
const turnLeft = { en: 'Turn left', zh: '向左转' }
const turnRight = { en: 'Turn right', zh: '向右转' }
const currentTalent = computed(() => panel.talents.find((t) => t.id === talent.value)!)
const gameColours = ['#3a63d8', '#e2bd72', '#c8452f', '#f39c32', '#9a8f6a', '#d4a74a', '#7c6cc4', '#b23a2a', '#4f8a3c']
const initials = (name: string) => name.split(/\s+/).filter((w) => /[A-Z0-9]/.test(w[0])).slice(0, 2).map((w) => w[0]).join('')
const txt = (v: string | Localized) => (typeof v === 'string' ? v : L(v, props.locale))
/** Work and research first, the academies in their own group at the bottom. */
const repGroups = computed(() => [
  { id: 'work', title: null as Localized | null, rows: panel.rep.filter((r) => r.group !== 'academy') },
  { id: 'academy', title: panel.academyTitle as Localized | null, rows: panel.rep.filter((r) => r.group === 'academy') }
])

/* ---------- Fit: 860 × 640, scaled down as a whole when the window is smaller ---------- */
const scale = ref(1)
function fit() {
  if (window.innerWidth < 768) scale.value = 1
  // P13 §2: designed for a 1920-wide screen, grows with wider ones (2560 → about 1150 × 850); shrinks only to fit.
  else scale.value = Math.min(Math.max(1, window.innerWidth / 1920), (window.innerWidth - 32) / 860, (window.innerHeight - 32) / 640)
}

const cardEl = ref<HTMLElement | null>(null)
const origin = ref('50% 0')
function toggle(value = !open.value) {
  const card = cardEl.value?.getBoundingClientRect()
  if (card) origin.value = `${card.width / 2}px -${card.height}px`
  open.value = value
  playEvent(value ? 'panelOpen' : 'panelClose')
  if (!value) emit('close')
}
function setTab(id: string) {
  if (id === tab.value) return
  tab.value = id
  playEvent('tab')
}
function turn(d: number) {
  facing.value = (facing.value + d + 4) % 4
}
/** A reputation row opens its quests. The USC Games row also unlocks the hidden raid (the lobby shows the prompt). */
function onRep(id: string) {
  rep.value = rep.value === id ? '' : id
  if (id === 'uscgames') {
    flashRow.value = ''
    requestAnimationFrame(() => { flashRow.value = 'uscgames' })
    window.setTimeout(() => { if (flashRow.value === 'uscgames') flashRow.value = '' }, 900)
    emit('coop')
  }
}
function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  if (invite.value) {
    invite.value = false
    event.stopPropagation()
    return
  }
  toggle(false)
}
/** C toggles the panel, as in an MMO (not while typing). */
function onGlobalKey(event: KeyboardEvent) {
  const el = event.target as HTMLElement
  if (!props.hotkey || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return
  if (event.key === 'c' || event.key === 'C') toggle()
}
// Each tab starts at the top of the content area.
watch(tab, () => nextTick(() => bodyEl.value?.scrollTo({ top: 0 })))
onMounted(() => {
  fit()
  window.addEventListener('resize', fit)
  window.addEventListener('keydown', onGlobalKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', fit)
  window.removeEventListener('keydown', onGlobalKey)
})
defineExpose({ setGear: (id: string) => { gear.value = id }, setTab })
</script>

<style scoped>
.cpd { color: #efe8d8; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
.cpd p { margin: 0; }
.cpd-card { min-height: 52px; padding: 6px 12px 6px 6px; display: inline-flex; align-items: center; gap: 10px; color: inherit; text-align: left; border: 2px solid #5a6080; background: #1a1f33; font: inherit; cursor: pointer; }
.cpd-card kbd { padding: 0 6px; border: 1px solid currentColor; border-bottom-width: 3px; font-size: 0.75rem; }
.cpd-card span span { display: block; color: #9ca2c2; font-size: 0.8rem; }
.cpd-avatar-sm { width: 40px; height: 40px; border: 2px solid #f4cb52; background: #2b2f44; image-rendering: pixelated; object-fit: cover; }

/* The window: 860 × 640 at 1920 wide (zoomed by --k), a carved double frame, gem in the title bar. */
.cpd-fit { width: calc(860px * var(--k)); height: calc(640px * var(--k)); }
.cpd-sheet {
  position: relative;
  width: 860px;
  height: 640px;
  display: grid;
  grid-template-rows: 52px minmax(0, 1fr) 68px;
  border: 4px solid #6b5a3a;
  background: #14161f;
  box-shadow: inset 0 0 0 2px #2b2418, inset 0 0 0 4px #8a7448, 8px 8px 0 rgba(0, 0, 0, 0.5);
  zoom: var(--k);
  overflow: hidden;
}
.cpd-win-enter-active { animation: cpd-grow 220ms cubic-bezier(0.2, 1.3, 0.4, 1); }
.cpd-win-leave-active { animation: cpd-grow 160ms ease-in reverse; }
@keyframes cpd-grow { from { transform: scale(0.12); opacity: 0; } to { transform: none; opacity: 1; } }
.cpd-bar { display: flex; align-items: center; gap: 10px; padding: 0 10px; background: linear-gradient(#4a3c26, #2b2418); border-bottom: 3px solid #8a7448; }
.cpd-bar-gem { width: 14px; height: 14px; background: #d8443a; transform: rotate(45deg); box-shadow: 0 0 0 2px #2b2418, 0 0 0 3px #e2bd72; }
.cpd-bar h2 { margin: 0; flex: 1; color: #f4cb52; font-size: 1.05rem; text-shadow: 1px 1px 0 #000; }
.cpd-x { width: 36px; height: 36px; color: #efe8d8; border: 2px solid #8a7448; background: #6a221c; font: inherit; font-size: 1.2rem; cursor: pointer; }
.cpd-x--sm { width: 30px; height: 30px; font-size: 1rem; }
.cpd-frame { min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 148px; }
.cpd-body { min-height: 0; padding: 16px 16px 20px; overflow-y: auto; overflow-x: hidden; perspective: 900px; scrollbar-width: thin; scrollbar-color: #e2bd72 #1a1d2a; }
/* Pixel scrollbar: a square gold thumb in a dark slot. */
.cpd-body::-webkit-scrollbar { width: 14px; }
.cpd-body::-webkit-scrollbar-track { background: #1a1d2a; border-left: 2px solid #2b2418; }
.cpd-body::-webkit-scrollbar-thumb { background: #e2bd72; border: 3px solid #1a1d2a; box-shadow: inset -2px -2px 0 #8a6a1c, inset 2px 2px 0 #fff3b0; }
.cpd-body::-webkit-scrollbar-button { display: none; }
/* Page turn: the new page swings in from its spine. */
.cpd-body.is-flip > * { animation: cpd-page 240ms ease-out; transform-origin: 0 50%; }
@keyframes cpd-page { from { transform: rotateY(-35deg); opacity: 0; } to { transform: none; opacity: 1; } }

/* Bookmark tabs. */
.cpd-tabs { display: flex; flex-direction: column; gap: 6px; padding: 18px 0; border-left: 2px solid #2b2418; }
.cpd-tabs button {
  min-height: 44px;
  margin-right: -2px;
  padding: 0 12px 0 14px;
  color: #c9c2ad;
  text-align: left;
  border: 2px solid #6b5a3a;
  border-left: 0;
  background: #2b2418;
  clip-path: polygon(0 0, 100% 0, 88% 50%, 100% 100%, 0 100%);
  font: inherit;
  cursor: pointer;
}
.cpd-tabs button[aria-selected="true"] { color: #1a1f33; background: #f4cb52; font-weight: 700; }

/* Quality colours. */
.q-mastered { color: #ff9a2e !important; border-color: #ff9a2e !important; }
.q-proficient { color: #b86bff !important; border-color: #b86bff !important; }
.q-familiar { color: #4f8dff !important; border-color: #4f8dff !important; }
.cpd-sub { margin: 18px 0 8px; color: #f4cb52; font-size: 0.95rem; font-weight: 700; }
.cpd-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.cpd-tags span { padding: 2px 9px; color: #efe8d8; border: 2px solid #4a4f66; background: #1a1d2a; font-size: 0.8rem; }

/* Profile */
.cpd-profile { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 22px; align-items: start; }
.cpd-me { position: sticky; top: 0; display: grid; justify-items: center; gap: 10px; text-align: center; }
/* The photo in a gold pixel ring (stepped, like the old site's round frame). */
.cpd-photo { position: relative; width: 176px; aspect-ratio: 1; padding: 8px; background: #f4cb52; clip-path: polygon(30% 0, 70% 0, 70% 3%, 82% 3%, 82% 7%, 90% 7%, 90% 14%, 95% 14%, 95% 22%, 98% 22%, 98% 30%, 100% 30%, 100% 70%, 98% 70%, 98% 78%, 95% 78%, 95% 86%, 90% 86%, 90% 93%, 82% 93%, 82% 97%, 70% 97%, 70% 100%, 30% 100%, 30% 97%, 18% 97%, 18% 93%, 10% 93%, 10% 86%, 5% 86%, 5% 78%, 2% 78%, 2% 70%, 0 70%, 0 30%, 2% 30%, 2% 22%, 5% 22%, 5% 14%, 10% 14%, 10% 7%, 18% 7%, 18% 3%, 30% 3%); box-shadow: inset 0 0 0 4px #8a6a1c; }
.cpd-photo img { width: 100%; height: 100%; display: block; object-fit: cover; object-position: 50% 30%; border-radius: 50%; border: 3px solid #14161f; }
.cpd-quest { display: flex; align-items: center; gap: 8px; color: #d9f5e3; font-size: 0.86rem; line-height: 1.35; text-align: left; }
.cpd-quest i { width: 9px; height: 9px; flex: none; background: #4cff8f; box-shadow: 0 0 8px #4cff8f; }
.cpd-where { color: #9ca2c2; font-size: 0.8rem; }
.cpd-eyebrow { color: #9ca2c2; font-size: 0.82rem; }
.cpd-path-title { margin: 2px 0 8px; color: #f4cb52; font-size: 1.6rem; line-height: 1.15; }
.cpd-lead { color: #c9c2ad; font-size: 0.9rem; line-height: 1.6; }
.cpd-text { margin-top: 10px !important; font-size: 0.95rem; line-height: 1.7; }
.cpd-motto { margin: 14px 0 0; padding: 4px 0 4px 14px; border-left: 4px solid #f4cb52; color: #fff3b0; font-size: 1rem; font-style: italic; }
.cpd-stats { margin: 16px 0 14px; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 10px; }
.cpd-stats li { min-width: 108px; padding: 8px 10px; display: grid; justify-items: center; border: 2px solid #8a7448; background: linear-gradient(#2b2418, #1a1d2a); box-shadow: inset 0 0 0 2px #14161f; clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px); }
.cpd-stats b { color: #f4cb52; font-size: 1.5rem; line-height: 1.1; }
.cpd-stats span { color: #c9c2ad; font-size: 0.78rem; }
.cpd-craft { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.cpd-craft li { padding: 8px 10px; display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 2px 10px; border: 1px solid #2f3448; background: #1a1d2a; font-size: 0.86rem; line-height: 1.5; }
.cpd-craft-glyph { grid-row: span 2; width: 28px; height: 28px; display: grid; place-items: center; color: #1a1f33; background: #e2bd72; font-weight: 900; }
.cpd-craft b { color: #f4cb52; }
.cpd-craft span:last-child { color: #c9c2ad; }

/* Character: name row, then three fixed columns (slots, figure, tooltip). */
.cpd-char { display: grid; grid-template-columns: 104px minmax(0, 1fr) 236px; grid-template-rows: 92px 372px; gap: 12px 16px; }
.cpd-who { grid-column: 1 / -1; }
.cpd-name { font-size: 1.4rem; font-weight: 700; line-height: 1.2; }
.cpd-name span { margin-left: 6px; color: #9ca2c2; font-size: 0.95rem; font-weight: 500; }
.cpd-cls { margin-top: 2px !important; color: #f4cb52; }
.cpd-intro { margin-top: 4px !important; color: #c9c2ad; font-size: 0.86rem; line-height: 1.45; }
.cpd-slots { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, 46px); grid-auto-rows: 46px; gap: 6px; align-content: start; }
.cpd-slot { width: 46px; height: 46px; border: 2px solid #6b5a3a; background: radial-gradient(#2b2f44, #0d0f16); box-shadow: inset 0 0 0 2px #000, inset 0 0 10px currentColor; font: 700 0.78rem "Chakra Petch", sans-serif; cursor: help; }
.cpd-slot:hover, .cpd-slot:focus-visible, .cpd-slot.is-on { outline: 2px solid #fff; outline-offset: 1px; }
.cpd-figure { margin: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto; justify-items: center; gap: 6px; }
.cpd-stage { position: relative; height: 300px; aspect-ratio: 261 / 412; display: grid; place-items: end center; }
.cpd-model { width: 100%; image-rendering: pixelated; transform-origin: 50% 100%; }
.cpd-model:not(.is-still) { animation: cpd-breathe 3.2s ease-in-out infinite alternate; }
@keyframes cpd-breathe { to { scale: 0.99 1.025; } }
.cpd-pedestal { position: absolute; bottom: -6px; width: 70%; height: 10px; background: radial-gradient(ellipse, rgba(244, 203, 82, 0.45), transparent 70%); }
.cpd-turn { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #9ca2c2; }
.cpd-turn button { width: 32px; height: 32px; color: #efe8d8; border: 2px solid #6b5a3a; background: #2b2418; font: inherit; cursor: pointer; }
.cpd-tipbox { display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 8px; }
.cpd-tip { padding: 10px 12px; display: grid; gap: 4px; align-content: start; border: 2px solid #5a6080; border-radius: 4px; background: rgba(6, 8, 16, 0.96); box-shadow: 0 0 0 1px #000; font-size: 0.88rem; line-height: 1.5; overflow: hidden; }
.cpd-tip-name { font-weight: 700; font-size: 1rem; }
.cpd-tip-key { margin-right: 8px; color: #9ca2c2; }
.cpd-tip a { color: #7fd17f; }
.cpd-flavor { color: #e8d48a; font-style: italic; font-size: 0.85rem; }
.cpd-check { margin-left: 8px; padding: 0 5px; color: #131a2e; background: #e8d48a; font-size: 0.7rem; font-weight: 700; }
.cpd-legend { display: flex; flex-wrap: wrap; gap: 2px 12px; font-size: 0.78rem; }
.cpd-fill { color: #e8d48a; font-style: italic; }

/* Reputation */
.cpd-rep-wrap > .cpd-sub:first-child { margin-top: 0; }
.cpd-rep { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
.cpd-rep-row { width: 100%; display: grid; gap: 4px; padding: 10px; color: inherit; text-align: left; border: 1px solid #2f3448; background: #1a1d2a; font: inherit; cursor: pointer; }
.cpd-rep-row:disabled { cursor: default; }
.cpd-rep-row.is-flash { animation: cpd-row-flash 900ms steps(6, end); }
@keyframes cpd-row-flash { 30%, 70% { background: rgba(169, 139, 255, 0.5); border-color: #e6dcff; } 50% { background: #1a1d2a; } }
.cpd-rep-row.is-raid { border-color: #8f6bd8; }
.cpd-rep-name { font-weight: 700; display: flex; align-items: center; gap: 8px; }
.cpd-raid-tag { padding: 0 5px; color: #1b1233; background: #a98bff; font-size: 0.68rem; font-weight: 800; }
.cpd-rep-bar { position: relative; height: 20px; border: 2px solid #000; background: #2b2f44; box-shadow: inset 0 0 0 1px #4a4f66; }
.cpd-rep-fill { position: absolute; inset: 0 auto 0 0; width: var(--fill); background: linear-gradient(#5fa34a, #3d7030); box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.25); }
.cpd-rep-word { position: relative; display: block; text-align: center; font-size: 0.8rem; font-weight: 700; line-height: 16px; text-shadow: 1px 1px 0 #000; }
.cpd-rep-sub { color: #9ca2c2; font-size: 0.85rem; }
.cpd-quests { margin: 6px 0 0; padding: 10px 12px; border-left: 3px solid #f4cb52; background: #12141c; display: grid; gap: 8px; }
.cpd-quests ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; font-size: 0.92rem; line-height: 1.5; }
.cpd-quest-mark { margin-right: 8px; padding: 0 5px; color: #1a1f33; background: #f4cb52; font-weight: 900; }
.cpd-note { margin-top: 12px !important; color: #6e7392; font-size: 0.8rem; }

/* Talents */
.cpd-talents { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 16px; min-height: 232px; }
.cpd-tree { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(2, auto); gap: 26px 10px; padding: 10px 0; }
.cpd-tree-lines { position: absolute; inset: 0; width: 100%; height: 100%; }
.cpd-tree-lines path { fill: none; stroke: #4a4f66; stroke-width: 3; }
.cpd-talent { position: relative; z-index: 1; display: grid; justify-items: center; gap: 6px; padding: 6px 2px; color: #9ca2c2; border: 0; background: none; font: inherit; font-size: 0.8rem; cursor: pointer; }
.cpd-talent-icon { width: 48px; height: 48px; display: grid; place-items: center; color: #6e7392; background: #1a1d2a; border: 3px solid #4a4f66; font-size: 1.2rem; font-weight: 900; }
.cpd-talent.is-lit { color: #efe8d8; }
.cpd-talent.is-lit .cpd-talent-icon { color: #1a1f33; background: #f4cb52; border-color: #fff3b0; box-shadow: 0 0 14px 2px rgba(244, 203, 82, 0.6); }
.cpd-talent.is-on .cpd-talent-icon { outline: 3px solid #fff; outline-offset: 2px; }
.cpd-talent-info { padding: 12px; border: 1px solid #5a6080; background: #12141c; display: grid; gap: 8px; align-content: start; }
.cpd-talent-info ul { margin: 0; padding-left: 1.2em; }
.cpd-talent-info a { color: #7fd17f; }
.cpd-draft { color: #6e7392; font-size: 0.78rem; }
.cpd-langs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 18px; }
.cpd-langs .cpd-tip-key { display: block; margin-bottom: 6px; }
.cpd-spoken { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
.cpd-spoken li { display: grid; grid-template-columns: 3.4rem minmax(0, 1fr); gap: 4px 10px; align-items: center; }
.cpd-spoken-name { font-weight: 700; }
.cpd-spoken-bar { height: 12px; border: 2px solid #000; background: #2b2f44; }
.cpd-spoken-bar span { display: block; height: 100%; background: linear-gradient(90deg, #3a63d8, #9db6ff); }
.cpd-spoken-text { grid-column: 2; color: #c9c2ad; font-size: 0.82rem; }

/* /played */
.cpd-played-wrap > .cpd-sub:first-child { margin-top: 0; }
.cpd-interests { margin-bottom: 14px !important; line-height: 1.7; }
.cpd-played { padding: 12px; background: #000; border: 1px solid #2f3448; }
.cpd-cmd { color: #9ca2c2; }
.cpd-played ul { margin: 8px 0 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.cpd-line { display: grid; grid-template-columns: 26px minmax(9rem, 12rem) minmax(0, 1fr) 4.5rem; gap: 10px; align-items: center; color: #ffd75e; font-size: 0.9rem; }
.cpd-game-icon { width: 24px; height: 24px; display: grid; place-items: center; color: #000; background: var(--g); box-shadow: inset -2px -2px 0 rgba(0, 0, 0, 0.35), inset 2px 2px 0 rgba(255, 255, 255, 0.3); font-size: 0.6rem; font-weight: 900; }
.cpd-game-bar { height: 10px; background: #1a1d2a; }
.cpd-game-bar span { display: block; height: 100%; background: linear-gradient(90deg, #b8862a, #ffd75e); }
.cpd-game-h { text-align: right; font-variant-numeric: tabular-nums; }
.cpd-more { margin-top: 8px !important; color: #9ca2c2; }

/* Achievements */
.cpd-ach { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
.cpd-ach li { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 8px 10px; border: 2px solid #6b5a3a; background: linear-gradient(90deg, #2b2418, #1a1d2a); }
.cpd-ach-icon { width: 36px; height: 36px; background: #f4cb52; clip-path: polygon(50% 0, 100% 20%, 100% 60%, 50% 100%, 0 60%, 0 20%); box-shadow: inset 0 0 0 4px #b8862a; }
.cpd-ach-text { display: grid; gap: 2px; font-size: 0.92rem; }
.cpd-ach-text b { color: #f4cb52; }
.cpd-ach-date { color: #9ca2c2; font-size: 0.8rem; font-variant-numeric: tabular-nums; }

.cpd-foot { display: flex; align-items: center; gap: 8px; padding: 0 12px; border-top: 2px solid #2b2418; }
.cpd-btn { min-height: 44px; padding: 0 16px; display: inline-flex; align-items: center; color: #efe8d8; text-decoration: none; border: 2px solid #f4cb52; background: #3a2f1f; font: inherit; font-weight: 700; cursor: pointer; }
.cpd-btn--invite { color: #1a1f33; background: #f4cb52; }
.cpd-path .cpd-btn--invite { margin-bottom: 4px; }
.cpd-contacts { position: absolute; left: 12px; bottom: 76px; z-index: 5; width: min(470px, calc(100% - 24px)); max-height: calc(100% - 140px); overflow: auto; padding: 10px 12px; display: grid; gap: 6px; border: 2px solid #f4cb52; background: #12141c; box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.55); }
.cpd-contacts-head { display: flex; align-items: center; justify-content: space-between; color: #f4cb52; font-weight: 700; }
.cpd-contacts ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.cpd-contacts li { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 10px; font-size: 0.9rem; }
.cpd-c-label { color: #9ca2c2; }
.cpd-contacts a { color: #9db6ff; overflow-wrap: anywhere; }

.cpd-sheet.is-still .cpd-body > *, .cpd-sheet.is-still .cpd-model, .cpd-sheet.is-still .cpd-rep-row { animation: none; }

/* Phones: the whole screen; tabs along the top. */
@media (max-width: 767px) {
  .cpd-fit { position: fixed; inset: 0; width: auto; height: auto; }
  .cpd-sheet { width: 100vw; height: 100svh; zoom: 1; grid-template-rows: 52px minmax(0, 1fr) 64px; border-width: 3px; }
  .cpd-frame { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .cpd-tabs { flex-direction: row; overflow-x: auto; padding: 8px 8px 0; border-left: 0; border-bottom: 2px solid #2b2418; order: -1; scrollbar-width: none; }
  .cpd-tabs button { flex: none; clip-path: none; border-left: 2px solid #6b5a3a; min-height: 40px; padding: 0 10px; }
  .cpd-body { padding: 12px; }
  .cpd-profile { grid-template-columns: minmax(0, 1fr); }
  .cpd-me { position: static; }
  .cpd-photo { width: 150px; }
  .cpd-char { grid-template-columns: 98px minmax(0, 1fr); grid-template-rows: auto 300px auto; }
  .cpd-tipbox { grid-column: 1 / -1; }
  .cpd-stage { height: 240px; }
  .cpd-talents, .cpd-langs { grid-template-columns: minmax(0, 1fr); }
  .cpd-line { grid-template-columns: 24px minmax(0, 1fr) 4rem; }
  .cpd-game-bar { grid-column: 2 / -1; }
  .cpd-foot { padding: 0 8px; }
  .cpd-btn { padding: 0 10px; font-size: 0.88rem; }
  .cpd-contacts { bottom: 70px; left: 8px; width: calc(100% - 16px); }
}
@media (prefers-reduced-motion: reduce) {
  .cpd-win-enter-active, .cpd-win-leave-active, .cpd-body.is-flip > *, .cpd-model, .cpd-rep-row.is-flash { animation: none; }
}
</style>
