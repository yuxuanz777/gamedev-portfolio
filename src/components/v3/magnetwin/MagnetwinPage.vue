<template>
  <div class="mw" :class="{ 'is-still': fast }">
    <!-- 1. Opening: a constructivist poster. Red holds the left edge, blue the right. -->
    <section class="mw-hero" data-debug="mwHero">
      <div class="mw-hero-copy">
        <p class="mw-world">{{ L(worldNames.magnetwin, locale) }}</p>
        <h1 class="mw-title" tabindex="-1">
          <span class="mw-title-zh" lang="zh-CN">{{ mw.titleZh }}</span>
          <span class="mw-title-en" lang="en">{{ mw.titleEn }}</span>
        </h1>
        <p class="mw-line">{{ L(mw.line, locale) }}</p>
        <p class="mw-sub">{{ L(mw.sub, locale) }}</p>
        <ul class="mw-tags">
          <li>{{ L(study.year, locale) }}</li>
          <li v-for="tag in study.tags" :key="tag">{{ tag }}</li>
          <li>{{ L(aiTag, locale) }}</li>
        </ul>
      </div>
      <div class="mw-hero-vii">
        <ViiStage world-id="magnetwin" :label="ui[locale].vii" :still="fast" />
      </div>
    </section>

    <!-- P14 §3: what I did comes right after the title. -->
    <MyRoleBox id="magnetwin" :locale="locale" />

    <div class="mw-seam" aria-hidden="true"></div>
    <figure class="mw-hero-clip">
      <LoopVideo :src="mw.heroClip.src" :poster="mw.heroClip.poster" :title="L(mw.heroClip.title, locale)" :caption="L(mw.heroClip.title, locale)" />
    </figure>

    <!-- 2. Try it. -->
    <section class="mw-section mw-play" aria-labelledby="mw-play-title">
      <h2 id="mw-play-title">{{ L(mw.labels.play, locale) }}</h2>
      <MagnetToy :params="toyParams" :what="L(study.toy!.what, locale)" :locale="locale" @played="emit('read', 'toy')" />
    </section>

    <!-- 3. The road so far: cards snap onto a red/blue rail, odd steps on the red (left) side, even on the blue (right). -->
    <section class="mw-section mw-journey" aria-labelledby="mw-journey-title" data-debug="mwJourney">
      <h2 id="mw-journey-title">
        <span>{{ L(mw.journeyTitle, locale) }}</span>
      </h2>
      <p class="mw-lead">{{ L(mw.journeyLead, locale) }}</p>
      <ol ref="railEl" class="mw-rail">
        <li
          v-for="(step, index) in mw.journey"
          :key="step.id"
          class="mw-step"
          :class="[index % 2 ? 'is-right' : 'is-left', { 'is-in': shown.has(step.id), 'is-now': step.num === 'NOW' }]"
          :data-step="step.id"
          :style="{ '--row': index + 1 }"
        >
          <article class="mw-card">
            <header class="mw-card-head">
              <span class="mw-num">{{ step.num }}</span>
              <h3>{{ L(step.title, locale) }}</h3>
              <span v-if="step.outcome" class="mw-outcome" :class="`is-${step.outcome}`">{{ L(mw.outcomeLabel[step.outcome], locale) }}</span>
              <span v-if="DEV && step.check" class="mw-check">{{ L(mw.labels.toCheck, locale) }}</span>
            </header>
            <dl class="mw-facts">
              <div v-if="step.problem">
                <dt>{{ L(mw.labels.problem, locale) }}</dt>
                <dd>{{ L(step.problem, locale) }}</dd>
              </div>
              <div>
                <dt>{{ L(step.problem ? mw.labels.tried : mw.labels.nowTried, locale) }}</dt>
                <dd>{{ L(step.tried, locale) }}</dd>
              </div>
              <div v-if="step.result || (DEV && step.fill)">
                <dt>{{ L(mw.labels.result, locale) }}</dt>
                <dd v-if="step.result">{{ L(step.result, locale) }}</dd>
                <dd v-else class="mw-fill">{{ L(mw.labels.toFill, locale) }}</dd>
              </div>
            </dl>
            <div v-if="step.clips.length > 1" class="mw-tabs" role="tablist" :aria-label="L(mw.labels.clips, locale)">
              <button
                v-for="(c, ci) in step.clips"
                :id="`mw-tab-${c.id}`"
                :key="c.id"
                type="button"
                role="tab"
                class="mw-tab"
                :aria-selected="activeClip(step) === ci"
                :aria-controls="`mw-panel-${step.id}`"
                :tabindex="activeClip(step) === ci ? 0 : -1"
                @click="pick(step.id, ci)"
                @keydown="onTabKey($event, step, ci)"
              >{{ L(c.label, locale) }}</button>
            </div>
            <div :id="`mw-panel-${step.id}`" class="mw-clip" :role="step.clips.length > 1 ? 'tabpanel' : undefined" :aria-labelledby="step.clips.length > 1 ? `mw-tab-${step.clips[activeClip(step)].id}` : undefined">
              <LoopVideo
                :key="step.clips[activeClip(step)].id"
                :src="step.clips[activeClip(step)].src"
                :poster="`${step.clips[activeClip(step)].src}.jpg`"
                :title="`${step.num} ${L(step.clips[activeClip(step)].label, locale)}`"
              />
            </div>
          </article>
        </li>
      </ol>
      <span class="lv3-sentinel" data-section="journey" aria-hidden="true"></span>
    </section>

    <!-- The world page, again: a full-width card, the whole of it a link. -->
    <router-link class="mw-worldcard" to="/games/magnetwin/world" data-debug="mwWorldCard">
      <span class="mw-worldcard-line">{{ L(mw.worldCard.line, locale) }} →</span>
      <span class="mw-worldcard-sub">{{ L(mw.worldCard.sub, locale) }}</span>
    </router-link>

    <div class="mw-seam" aria-hidden="true"></div>

    <!-- 4. The give-up wall: knocked askew like a like pole, straightened on hover / focus. -->
    <section class="mw-section mw-wall" aria-labelledby="mw-wall-title" data-debug="mwWall">
      <h2 id="mw-wall-title">
        <span>{{ L(mw.wallTitle, locale) }}</span>
      </h2>
      <p class="mw-lead">{{ L(mw.wallLead, locale) }}</p>
      <ul class="mw-wall-list">
        <li v-for="(item, index) in wall" :key="index" class="mw-brick" tabindex="0" :style="brickStyle(index)">
          <span>{{ L(item.text, locale) }}</span>
          <span v-if="DEV && item.check" class="mw-check">{{ L(mw.labels.toCheck, locale) }}</span>
        </li>
      </ul>
    </section>

    <!-- The current rules, drawn in code: bare hands ⇄ blades, the puppet, and how an attack is answered. -->
    <section class="mw-section mw-rules" aria-labelledby="mw-rules-title" data-debug="mwRules">
      <h2 id="mw-rules-title">{{ L(mw.rules.title, locale) }}</h2>
      <p class="mw-lead">{{ L(mw.rules.lead, locale) }}</p>
      <div class="mw-rules-grid">
        <template v-for="(col, ci) in mw.rules.columns" :key="col.id">
          <article class="mw-rule" :class="`is-${col.id}`">
            <h3>
              <span class="mw-rule-bars" aria-hidden="true">
                <span class="mw-bar-white" :class="{ 'is-hollow': col.id === 'bare' }"></span>
                <span class="mw-bar-red"></span><span class="mw-bar-blue"></span>
              </span>
              <span>{{ L(col.name, locale) }}</span>
            </h3>
            <ul>
              <li v-for="(line, li) in col.lines" :key="li">{{ L(line, locale) }}</li>
            </ul>
          </article>
          <div v-if="ci === 0" class="mw-rule-arrows" aria-hidden="false">
            <p class="mw-arrow mw-arrow--draw"><span>{{ L(mw.rules.drawArrow, locale) }}</span></p>
            <p class="mw-arrow mw-arrow--sheathe"><span>{{ L(mw.rules.sheatheArrow, locale) }}</span></p>
          </div>
        </template>
      </div>
      <div class="mw-answers">
        <h3>{{ L(mw.rules.answerTitle, locale) }}</h3>
        <div class="mw-answer-row">
          <p v-for="a in mw.rules.answers" :key="a.id" class="mw-answer" :class="`is-${a.id}`">
            <b>{{ L(a.name, locale) }}</b>
            <span>{{ L(a.text, locale) }}</span>
          </p>
        </div>
      </div>
    </section>

    <!-- 5. How it's made: method only, no efficiency numbers. -->
    <section class="mw-section mw-making" aria-labelledby="mw-making-title">
      <h2 id="mw-making-title">
        <span>{{ L(mw.makingTitle, locale) }}</span>
      </h2>
      <ul class="mw-making-list">
        <li v-for="item in mw.making" :key="item.icon">
          <svg class="mw-icon" viewBox="0 0 24 24" aria-hidden="true">
            <template v-if="item.icon === 'asset'"><rect x="3" y="4" width="18" height="16" /><path d="M3 9h18M8 9v11" /></template>
            <template v-else-if="item.icon === 'tree'"><rect x="9" y="2" width="6" height="5" /><rect x="2" y="17" width="6" height="5" /><rect x="16" y="17" width="6" height="5" /><path d="M12 7v5M5 17v-5h14v5" /></template>
            <template v-else-if="item.icon === 'mailbox'"><rect x="3" y="6" width="18" height="13" /><path d="M3 7l9 6 9-6" /></template>
            <template v-else><rect x="3" y="3" width="18" height="18" /><path d="M7 12l3 3 7-7" /></template>
          </svg>
          <div>
            <h3>{{ L(item.title, locale) }}</h3>
            <p>{{ L(item.text, locale) }}</p>
          </div>
        </li>
      </ul>
    </section>

    <!-- 6. Now and next. -->
    <section class="mw-section mw-now" aria-labelledby="mw-now-title">
      <h2 id="mw-now-title">
        <span>{{ L(mw.nowTitle, locale) }}</span>
      </h2>
      <p>
        <span>{{ L(mw.nowText, locale) }}</span>
        <span v-if="DEV && mw.nowCheck" class="mw-check">{{ L(mw.labels.toCheck, locale) }}</span>
      </p>
    </section>

    <!-- P14 §3: the world and its bestiary moved down here, under one heading. -->
    <section class="mw-section mw-more" aria-labelledby="mw-more-title">
      <h2 id="mw-more-title">{{ L(roleLabels.more, locale) }}</h2>
      <p class="mw-worldline">
        <span class="mw-worldline-label">{{ L(mw.labels.world, locale) }}</span>
        <span>{{ L(mw.world.text, locale) }}</span>
        <router-link class="mw-worldlink" to="/games/magnetwin/world">{{ L(mw.worldLink, locale) }} →</router-link>
    </p>

      <FieldButton class="mw-worldbtn" to="/games/magnetwin/world" :still="fast">{{ L(mw.worldCta, locale) }}</FieldButton>
    </section>

    <!-- 7. Dev logs: one card per episode, a button per platform it is on. -->
    <section v-if="mw.devlogs.length" class="mw-section mw-devlogs" aria-labelledby="mw-devlogs-title" data-debug="mwDevlogs">
      <h2 id="mw-devlogs-title">{{ L(mw.devlogTitle, locale) }}</h2>
      <p class="mw-lead">
        <span>{{ L(mw.devlogLead, locale) }}</span>
        <a :href="mw.channels.bilibili" target="_blank" rel="noopener">{{ L(mw.platform.bilibili, locale) }} {{ L(mw.channelLabel, locale) }}</a>
        <a :href="mw.channels.douyin" target="_blank" rel="noopener">{{ L(mw.platform.douyin, locale) }} {{ L(mw.channelLabel, locale) }}</a>
      </p>
      <ol class="mw-logs">
        <li v-for="log in mw.devlogs" :key="log.douyin || log.bilibili" class="mw-log">
          <!-- Cover (a local copy), with the running time and the platforms it is on. -->
          <a class="mw-log-cover" :href="log.bilibili ? `https://www.bilibili.com/video/${log.bilibili}/` : `https://www.douyin.com/video/${log.douyin}`" target="_blank" rel="noopener" :aria-label="log.title">
            <img :src="log.cover" alt="" loading="lazy" width="480" height="270" />
            <span class="mw-log-plats" aria-hidden="true">
              <span v-if="log.bilibili" class="mw-plat is-bili">B</span>
              <span v-if="log.douyin" class="mw-plat is-douyin">♪</span>
            </span>
            <span v-if="log.duration" class="mw-log-time">{{ log.duration }}</span>
            <span class="mw-log-play" aria-hidden="true">▶</span>
          </a>
          <p class="mw-log-title" lang="zh-CN">{{ log.title }}</p>
          <p v-if="locale === 'en' && log.en" class="mw-log-gloss">{{ log.en }}</p>
          <p class="mw-log-meta">
            <span v-if="log.duration" class="mw-log-dur">{{ log.duration }}</span>
            <a v-if="log.bilibili" class="mw-log-btn is-bili" :href="`https://www.bilibili.com/video/${log.bilibili}/`" target="_blank" rel="noopener">
              <span class="mw-plat" aria-hidden="true">B</span>{{ L(mw.platform.bilibili, locale) }}
            </a>
            <a v-if="log.douyin" class="mw-log-btn is-douyin" :href="`https://www.douyin.com/video/${log.douyin}`" target="_blank" rel="noopener">
              <span class="mw-plat" aria-hidden="true">♪</span>{{ L(mw.platform.douyin, locale) }}
            </a>
          </p>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { L, worldNames, type CaseStudy, type MagnetToyParams } from '@/data/v3/caseStudies'
import { magnetwin as mw, type JourneyStep } from '@/data/v3/magnetwin'
import { ui } from '@/data/v3/copy'
import LoopVideo from '@/components/v3/LoopVideo.vue'
import ViiStage from '@/components/v3/ViiStage.vue'
import FieldButton from './FieldButton.vue'
import MyRoleBox from '@/components/v3/MyRoleBox.vue'
import { roleLabels } from '@/data/v3/roles'
import MagnetToy from '@/v3/toys/MagnetToy.vue'

const props = defineProps<{ study: CaseStudy; locale: 'en' | 'zh'; fast: boolean }>()
const emit = defineEmits<{ read: [section: string] }>()

const toyParams = computed(() => props.study.toy!.params as MagnetToyParams)
const aiTag = { en: 'AI-assisted workflow', zh: 'AI 协作工作流' }
/** Review marks ("to check" / "to fill") only while developing; hidden wall items never (P13b). */
const DEV = import.meta.env.DEV
const wall = mw.wall.filter((item) => !item.hidden)

/* Clip tabs (04: two clips, 07: four). Arrow keys move between tabs, as a tablist should. */
const picked = reactive<Record<string, number>>({})
const activeClip = (step: JourneyStep) => picked[step.id] ?? 0
function pick(id: string, index: number) {
  picked[id] = index
}
function onTabKey(event: KeyboardEvent, step: JourneyStep, index: number) {
  const n = step.clips.length
  let next = -1
  if (event.key === 'ArrowRight') next = (index + 1) % n
  else if (event.key === 'ArrowLeft') next = (index - 1 + n) % n
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = n - 1
  if (next < 0) return
  event.preventDefault()
  pick(step.id, next)
  document.getElementById(`mw-tab-${step.clips[next].id}`)?.focus()
}

/* Rail cards snap on as they scroll in (instantly when motion is off). */
const railEl = ref<HTMLElement | null>(null)
const shown = reactive(new Set<string>())
let io: IntersectionObserver | null = null
onMounted(() => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const steps = railEl.value?.querySelectorAll<HTMLElement>('.mw-step') ?? []
  if (reduced || props.fast || !('IntersectionObserver' in window)) {
    steps.forEach((el) => shown.add(el.dataset.step!))
    return
  }
  io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      shown.add((entry.target as HTMLElement).dataset.step!)
      io?.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 })
  steps.forEach((el) => io!.observe(el))
})
onBeforeUnmount(() => io?.disconnect())

/* Give-up wall: a fixed scatter, so it looks the same on every visit. */
const tilts = [-3, 2.2, -1.4, 2.8, -2.4, 1.6, -2, 2.6, -1.1]
const shifts = [2, -4, 5, -2, 4, -5, 2, -3, 4]
const brickStyle = (index: number) => ({ '--tilt': `${tilts[index % tilts.length]}deg`, '--shift': `${shifts[index % shifts.length]}px` })
</script>

<style scoped>
.mw {
  --red: #d8443a;
  --blue: #3a6fd8;
  --ink: #f2f2f2;
  --steel: #9a9a9a;
  --plate: #171718;
  --poster: "Big Shoulders Display", "ZCOOL QingKe HuangYou", "Noto Sans SC", sans-serif;
  position: relative;
  z-index: 1;
  max-width: min(92vw, 75rem);
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 48px);
  color: var(--ink);
}
.mw p { margin: 0; }
.mw :focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
.mw h2 {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 14px;
  font-family: var(--poster);
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  line-height: 1.05;
}
.mw-draft { white-space: nowrap; color: var(--steel); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-size: 0.8rem; font-weight: 500; }
.mw-check {
  display: inline-block;
  margin-left: 8px;
  padding: 0 6px;
  color: #0e0e0f;
  background: #e8d48a;
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.6;
  vertical-align: 0.15em;
  white-space: nowrap;
}
.mw-lead { max-width: 44rem; margin-top: 10px !important; color: var(--steel); }

/* The seam of light between sections: red on the left half, blue on the right. */
.mw-seam {
  height: 2px;
  margin: 40px 0;
  background: linear-gradient(90deg, var(--red) 0 50%, var(--blue) 50% 100%);
  box-shadow: -40px 0 18px -6px rgba(216, 68, 58, 0.55), 40px 0 18px -6px rgba(58, 111, 216, 0.55);
}

/* ---------- Hero ---------- */
.mw-hero {
  position: relative;
  padding: clamp(20px, 3.5vh, 40px) 0 0;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(220px, 0.75fr);
  align-items: center;
  gap: 32px;
}
/* Constructivist blocks: a red bar along the left edge, a blue one along the right. */
.mw-hero::before,
.mw-hero::after { content: ""; position: absolute; top: clamp(20px, 3.5vh, 40px); width: 10px; height: 62%; }
.mw-hero::before { left: calc(-1 * clamp(16px, 4vw, 48px)); background: var(--red); }
.mw-hero::after { right: calc(-1 * clamp(16px, 4vw, 48px)); background: var(--blue); }
.mw-world { color: var(--steel); font-size: 0.92rem; }
.mw-title { margin: 8px 0 0; display: grid; line-height: 0.9; }
.mw .mw-title:focus,
.mw .mw-title:focus-visible { outline: none; }
.mw-title-zh {
  font-family: "ZCOOL QingKe HuangYou", "Noto Sans SC", sans-serif;
  /* P14b: capped by the screen height too, so My role still fits on the first screen of a 1440 × 900 laptop. */
  font-size: clamp(3.6rem, min(9vw, 11vh), 7.6rem);
  font-weight: 400;
  letter-spacing: 0.04em;
}
.mw-title-en {
  margin-top: 6px;
  padding-left: 0.08em;
  color: transparent;
  -webkit-text-stroke: 1.5px var(--ink);
  font-family: "Big Shoulders Display", sans-serif;
  font-size: clamp(2.6rem, min(6.4vw, 7.5vh), 5.4rem);
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.mw-line { max-width: 36rem; margin-top: 14px !important; font-size: clamp(1.15rem, 2vw, 1.45rem); font-weight: 600; line-height: 1.5; }
.mw-sub { max-width: 38rem; margin-top: 12px !important; color: #cfcfcf; }
.mw-tags { margin: 12px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
.mw-tags li { padding: 2px 10px; color: var(--steel); border: 1px solid rgba(242, 242, 242, 0.22); font-size: 0.88rem; }
.mw-hero-vii { width: 100%; max-width: 22rem; justify-self: end; margin-block: -2.5rem; }

.mw-hero-clip { margin: 0; }
.mw-hero-clip :deep(.lv-media) { --loop-border: 1px solid rgba(242, 242, 242, 0.2); }
.mw-worldline { margin-top: 18px !important; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; color: #cfcfcf; font-size: 0.98rem; }
.mw-worldline-label { color: var(--steel); font-family: "Big Shoulders Display", "Noto Sans SC", sans-serif; font-weight: 800; letter-spacing: 0.08em; }
.mw-worldline .mw-check { margin-left: 0; }

.mw-section { margin-top: 72px; }
.mw-play :deep(.toy) { border-color: rgba(242, 242, 242, 0.5); background: rgba(18, 18, 19, 0.92); }

/* ---------- Journey rail ---------- */
.mw-rail {
  position: relative;
  margin: 36px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  /* Staggered: every card spans two rows and starts one row after the previous, on the other side of the rail. */
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  column-gap: 68px;
  row-gap: 14px;
}
/* The rail: a red strip and a blue strip side by side, down the middle. */
.mw-rail::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(50% - 3px);
  width: 6px;
  background: linear-gradient(90deg, var(--red) 0 50%, var(--blue) 50% 100%);
  box-shadow: 0 0 16px rgba(242, 242, 242, 0.08);
}
.mw-step { position: relative; grid-row: var(--row) / span 2; align-self: start; }
.mw-step.is-left { grid-column: 1; }
.mw-step.is-right { grid-column: 2; }
/* Node where the card meets the rail. */
.mw-step::after {
  content: "";
  position: absolute;
  top: 26px;
  width: 22px;
  height: 2px;
}
.mw-step.is-left::after { right: -31px; background: var(--red); }
.mw-step.is-right::after { left: -31px; background: var(--blue); }
.mw-card {
  position: relative;
  padding: 18px 20px 20px;
  border: 1px solid rgba(242, 242, 242, 0.16);
  background: var(--plate);
}
.mw-step.is-left .mw-card { border-left: 4px solid var(--red); }
.mw-step.is-right .mw-card { border-right: 4px solid var(--blue); }
.mw-step.is-now .mw-card { border-top: 2px solid var(--ink); }
/* Snap onto the rail: pulled in from the outside with a small overshoot, like a magnet catching. */
.mw-step { transition: transform 520ms cubic-bezier(0.2, 1.6, 0.4, 1), opacity 260ms ease-out; }
.mw-step:not(.is-in) { opacity: 0.15; }
.mw-step.is-left:not(.is-in) { transform: translateX(-56px); }
.mw-step.is-right:not(.is-in) { transform: translateX(56px); }
.is-still .mw-step { transition: none; }

.mw-card-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
.mw-num { font-family: "Big Shoulders Display", sans-serif; font-size: 2.4rem; font-weight: 900; line-height: 1; }
/* Beats the level page's display-face heading rule: small Chinese titles need the plain sans. */
.mw article.mw-card h3 { flex: 1 1 12rem; margin: 0; font-family: "Noto Sans SC", "Chakra Petch", sans-serif; font-size: 1.3rem; font-weight: 700; line-height: 1.4; }
.mw-outcome { padding: 1px 8px; font-size: 0.8rem; font-weight: 700; border: 1px solid var(--ink); white-space: nowrap; }
.mw-outcome.is-kept { color: #0e0e0f; background: var(--ink); }
.mw-outcome.is-changed { color: var(--ink); }
.mw-outcome.is-dropped { color: var(--steel); border-color: var(--steel); text-decoration: line-through; }
.mw-outcome.is-testing { color: var(--ink); border-style: dashed; }
.mw-facts { margin: 14px 0 0; display: grid; gap: 10px; }
.mw-facts div { display: grid; grid-template-columns: 6.5em minmax(0, 1fr); gap: 12px; }
.mw-facts dt { color: var(--steel); font-size: 0.86rem; line-height: 1.7; }
.mw-facts dd { margin: 0; font-size: 0.98rem; line-height: 1.65; }
.mw-fill { color: #e8d48a; }
.mw-tabs { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 6px; }
.mw-tab {
  min-height: 36px;
  padding: 0 12px;
  color: var(--steel);
  border: 1px solid rgba(242, 242, 242, 0.25);
  background: transparent;
  font: inherit;
  font-size: 0.88rem;
  cursor: pointer;
}
.mw-tab:hover { color: var(--ink); }
.mw-tab[aria-selected="true"] { color: #0e0e0f; border-color: var(--ink); background: var(--ink); font-weight: 700; }
.mw-clip { margin-top: 12px; }

/* ---------- Give-up wall ---------- */
.mw-wall-list { margin: 30px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 26px 20px; }
.mw-brick {
  padding: 14px 16px;
  color: #a8a8a8;
  border: 1px solid rgba(242, 242, 242, 0.14);
  background: rgba(30, 30, 31, 0.92);
  font-size: 0.94rem;
  line-height: 1.6;
  transform: translateY(var(--shift)) rotate(var(--tilt));
  transition: transform 200ms ease-out, color 200ms, border-color 200ms;
  filter: grayscale(1);
}
.mw-brick:hover,
.mw-brick:focus-visible { color: var(--ink); border-color: rgba(242, 242, 242, 0.45); transform: none; }
.is-still .mw-brick { transition: none; }

/* ---------- Making ---------- */
.mw-making-list { margin: 28px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 36px; }
.mw-making-list li { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 14px; }
.mw-icon { width: 30px; height: 30px; fill: none; stroke: var(--ink); stroke-width: 1.6; }
.mw .mw-making-list li h3 { margin: 0; font-family: "Noto Sans SC", "Chakra Petch", sans-serif; font-size: 1.25rem; font-weight: 700; line-height: 1.4; }
.mw-making-list p { margin-top: 6px !important; color: #cfcfcf; font-size: 0.96rem; line-height: 1.7; }

.mw-worldbtn { margin-top: 20px; }
.mw-worldcard {
  position: relative;
  margin-top: 64px;
  min-height: 220px;
  padding: 32px clamp(20px, 4vw, 48px);
  display: grid;
  align-content: end;
  gap: 8px;
  color: var(--ink);
  text-decoration: none;
  border: 1px solid rgba(242, 242, 242, 0.25);
  background: linear-gradient(90deg, rgba(14, 14, 15, 0.92) 0%, rgba(14, 14, 15, 0.55) 60%, rgba(14, 14, 15, 0.8) 100%), url('/img/projects/magnetwin/world/w-01.webp') center 40% / cover;
  box-shadow: -5px 0 0 var(--red), 5px 0 0 var(--blue);
}
.mw-worldcard:hover,
.mw-worldcard:focus-visible { border-color: var(--ink); outline: none; }
.mw-worldcard-line { font-family: var(--poster); font-size: clamp(1.7rem, 3.4vw, 2.6rem); font-weight: 800; line-height: 1.15; }
.mw-worldcard-sub { color: #cfcfcf; font-size: 1rem; letter-spacing: 0.04em; }
.mw-worldlink { color: var(--ink); font-weight: 700; text-decoration: none; border-bottom: 1px solid var(--blue); }
.mw-worldlink:hover { border-bottom-color: var(--red); }

/* ---------- Rules card ---------- */
.mw-rules-grid { margin-top: 24px; display: grid; grid-template-columns: minmax(0, 1fr) 7.5rem minmax(0, 1fr) minmax(0, 0.8fr); gap: 14px; align-items: stretch; }
.mw-rule { padding: 16px 18px; border: 1px solid rgba(242, 242, 242, 0.18); background: var(--plate); }
.mw-rule.is-bare { border-left: 4px solid var(--red); }
.mw-rule.is-weapon { border-right: 4px solid var(--blue); }
.mw-rule.is-puppet { border-top: 2px dashed rgba(242, 242, 242, 0.4); }
.mw .mw-rule h3 { margin: 0; display: flex; align-items: center; gap: 10px; font-family: var(--poster); font-size: 1.5rem; font-weight: 800; }
.mw-rule ul { margin: 12px 0 0; padding-left: 1.1em; display: grid; gap: 8px; font-size: 0.95rem; line-height: 1.6; }
.mw-rule-bars { display: inline-grid; grid-template-columns: 1fr 1fr; gap: 2px; width: 44px; }
.mw-bar-white { grid-column: 1 / -1; height: 6px; background: var(--ink); }
.mw-bar-white.is-hollow { background: transparent; box-shadow: inset 0 0 0 1px var(--ink); }
.mw-bar-red { height: 5px; background: var(--red); }
.mw-bar-blue { height: 5px; background: var(--blue); }
.mw-rule-arrows { display: grid; align-content: center; gap: 18px; }
.mw-arrow { position: relative; padding: 6px 4px; color: var(--ink); font-size: 0.8rem; font-weight: 700; text-align: center; line-height: 1.3; }
.mw-arrow::after { content: ""; position: absolute; left: 6px; right: 6px; height: 2px; background: currentColor; }
.mw-arrow--draw::after { bottom: -2px; box-shadow: 0 0 8px rgba(242, 242, 242, 0.4); }
.mw-arrow--draw::before { content: "→"; position: absolute; right: -2px; bottom: -12px; font-size: 1rem; }
.mw-arrow--sheathe { color: var(--steel); }
.mw-arrow--sheathe::after { top: -2px; }
.mw-arrow--sheathe::before { content: "←"; position: absolute; left: -2px; top: -13px; font-size: 1rem; }
.mw-answers { margin-top: 18px; padding: 14px 18px; border: 1px solid rgba(242, 242, 242, 0.18); background: var(--plate); }
.mw .mw-answers h3 { margin: 0; font-family: "Noto Sans SC", "Chakra Petch", sans-serif; font-size: 1rem; font-weight: 700; }
.mw-answer-row { margin-top: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.mw-answer { padding: 10px 12px; display: grid; gap: 4px; font-size: 0.92rem; line-height: 1.55; }
.mw-answer.is-absorb { border-left: 3px solid var(--red); background: rgba(216, 68, 58, 0.08); }
.mw-answer.is-repel { border-right: 3px solid var(--blue); background: rgba(58, 111, 216, 0.1); }

/* ---------- Dev logs ---------- */
.mw-devlogs .mw-lead { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.mw-devlogs .mw-lead a { color: var(--ink); }
.mw-logs { margin: 20px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.mw-log { padding: 0 0 14px; display: grid; gap: 10px; align-content: start; border: 1px solid rgba(242, 242, 242, 0.16); background: var(--plate); }
.mw-log > p { padding: 0 16px; }
.mw-log-cover { position: relative; display: block; aspect-ratio: 16 / 9; overflow: hidden; background: #0e0e0f; }
.mw-log-cover img { width: 100%; height: 100%; display: block; object-fit: cover; transition: transform 300ms ease; }
.mw-log-cover:hover img { transform: scale(1.04); }
.mw-log-plats { position: absolute; left: 8px; top: 8px; display: flex; gap: 4px; }
.mw-plat.is-bili { background: #fb7299; color: #fff; }
.mw-plat.is-douyin { background: #111; color: #fff; box-shadow: -1px -1px 0 #25f4ee, 1px 1px 0 #fe2c55; }
.mw-log-time { position: absolute; right: 8px; bottom: 8px; padding: 1px 6px; color: #fff; background: rgba(0, 0, 0, 0.78); font: 600 0.8rem "Chakra Petch", sans-serif; font-variant-numeric: tabular-nums; }
.mw-log-play { position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; display: grid; place-items: center; transform: translate(-50%, -50%); color: #0e0e0f; background: rgba(242, 242, 242, 0.85); font-size: 1rem; opacity: 0; transition: opacity 160ms ease; }
.mw-log-cover:hover .mw-log-play, .mw-log-cover:focus-visible .mw-log-play { opacity: 1; }
.mw-log-title { font-family: "Noto Sans SC", sans-serif; font-size: 0.98rem; line-height: 1.5; }
.mw-log-gloss { margin-top: 2px !important; font-size: 0.88rem; line-height: 1.45; opacity: 0.78; }
.mw-log-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mw-log-dur { margin-right: auto; color: var(--steel); font-family: "Chakra Petch", sans-serif; font-variant-numeric: tabular-nums; }
.mw-log-btn { min-height: 36px; padding: 0 12px; display: inline-flex; align-items: center; gap: 6px; color: var(--ink); text-decoration: none; border: 1px solid rgba(242, 242, 242, 0.3); font-size: 0.85rem; }
.mw-log-btn:hover { border-color: var(--ink); }
.mw-plat { width: 18px; height: 18px; display: inline-grid; place-items: center; color: #0e0e0f; background: var(--ink); font-size: 0.8rem; font-weight: 900; }

.mw-now p { max-width: 44rem; margin-top: 16px !important; font-size: 1.1rem; line-height: 1.75; }
.mw-devlogs ul { margin: 16px 0 0; padding-left: 1.2em; }
.mw-devlogs a { color: var(--ink); }

@media (max-width: 900px) {
  .mw-hero { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  /* P14 §3: on narrow screens the VII would push “My role” off the first screen. */
  .mw-hero-vii { display: none; }
  .mw-wall-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-making-list { grid-template-columns: minmax(0, 1fr); }
  .mw-rules-grid { grid-template-columns: minmax(0, 1fr); }
  .mw-rule-arrows { grid-template-columns: 1fr 1fr; }
  .mw-logs { grid-template-columns: minmax(0, 1fr); }
  .mw-answer-row { grid-template-columns: minmax(0, 1fr); }
  /* One column: the rail runs down the left, every card to its right (red border still on the card's left, blue on its right). */
  .mw-rail { grid-template-columns: minmax(0, 1fr); row-gap: 24px; }
  .mw-rail::before { left: 0; }
  .mw-step { grid-row: auto; grid-column: 1 !important; margin-left: 26px; }
  .mw-step.is-left::after,
  .mw-step.is-right::after { left: -20px; right: auto; width: 14px; background: var(--ink); }
  .mw-step.is-right .mw-card { border-left: 1px solid rgba(242, 242, 242, 0.16); }
  .mw-step.is-left:not(.is-in),
  .mw-step.is-right:not(.is-in) { transform: translateX(36px); }
}
@media (max-width: 560px) {
  .mw-wall-list { grid-template-columns: minmax(0, 1fr); }
  .mw-facts div { grid-template-columns: minmax(0, 1fr); gap: 2px; }
  .mw-card { padding: 16px; }
  .mw-hero::before,
  .mw-hero::after { width: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .mw-step,
  .mw-brick { transition: none; }
  .mw-step:not(.is-in) { opacity: 1; transform: none !important; }
}
</style>
