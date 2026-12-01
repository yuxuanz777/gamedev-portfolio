<template>
  <!-- Trading as a Mage: quill-and-wash skin (parchment, ink, wood). The result panel and pickups stay shared. -->
  <div class="mg">
    <section class="mg-hero">
      <div class="mg-hero-copy">
        <p class="mg-world">{{ L(worldNames.mage, locale) }}</p>
        <h1 class="mg-title" tabindex="-1">
          <img class="mg-logo" :src="mage.logo" :alt="mage.titleZh" width="900" height="394" />
          <span class="mg-title-en" lang="en">{{ mage.titleEn }}</span>
        </h1>
        <p class="mg-line">{{ L(mage.line, locale) }}</p>
        <ul class="mg-tags">
          <li v-for="tag in mage.tags" :key="tag">{{ tag }}</li>
          <li>{{ L(mage.soloTag, locale) }}</li>
        </ul>
        <a class="mg-demo-btn mg-demo-btn--small" :href="mage.demoUrl" target="_blank" rel="noopener">{{ L(mage.demoButton, locale) }} ↗</a>
      </div>
      <div class="mg-hero-vii">
        <ViiStage world-id="mage" :label="ui[locale].vii" :still="fast" />
      </div>
    </section>

    <!-- P14 §3: what I did comes right after the title. -->
    <MyRoleBox id="mage" :locale="locale" />

    <!-- 1. The signature mini-game. -->
    <section class="mg-section" aria-labelledby="mg-play">
      <h2 id="mg-play">{{ L(mage.playTitle, locale) }}</h2>
      <p class="mg-lead">{{ L(mage.playLead, locale) }}</p>
      <OmenMarketToy :locale="locale" :still="fast" @played="emit('read', 'omen')" />
    </section>

    <!-- 2. One trading day, as a schedule bar. -->
    <section class="mg-section" aria-labelledby="mg-loop">
      <h2 id="mg-loop">{{ L(mage.loopTitle, locale) }}</h2>
      <ol class="mg-day">
        <li v-for="(step, i) in mage.loop" :key="step.id" class="mg-day-step" :class="`is-${step.id}`">
          <img class="mg-day-thumb" :src="step.thumb" alt="" loading="lazy" />
          <span class="mg-day-num">{{ i + 1 }}</span>
          <h3>{{ L(step.name, locale) }}</h3>
          <p>{{ L(step.text, locale) }}</p>
        </li>
      </ol>
      <p class="mg-goal">{{ L(mage.loopGoal, locale) }}</p>
    </section>

    <!-- 3. Systems: picture and text side by side, alternating. -->
    <section class="mg-section" aria-labelledby="mg-systems">
      <h2 id="mg-systems">{{ L(mage.systemsTitle, locale) }}</h2>
      <div class="mg-systems">
        <article v-for="(sys, i) in mage.systems" :key="sys.id" class="mg-sys" :class="{ 'is-flip': i % 2 === 1, 'is-pending': isPending(sys) }">
          <figure class="mg-sys-media">
            <div v-if="sys.media.set" class="mg-sys-set">
              <img v-for="pic in sys.media.set" :key="pic.src" :src="pic.src" :alt="L(pic.alt, locale)" loading="lazy" />
            </div>
            <template v-else-if="sys.media.main">
              <a class="mg-sys-main" :href="mainSrc(sys.media.main)" target="_blank" rel="noopener">
                <img :src="mainSrc(sys.media.main)" :alt="L(sys.media.main.alt, locale)" loading="lazy" />
              </a>
              <a v-if="sys.media.inset" class="mg-sys-inset" :href="sys.media.inset.src" target="_blank" rel="noopener">
                <img :src="sys.media.inset.src" :alt="L(sys.media.inset.alt, locale)" loading="lazy" />
              </a>
            </template>
            <span v-if="isPending(sys)" class="mg-stamp">{{ L(sys.status, locale) }}</span>
          </figure>
          <div class="mg-card mg-sys-text">
            <p class="mg-sys-num">{{ i + 1 }}</p>
            <h3>{{ L(sys.name, locale) }}</h3>
            <dl>
              <div><dt>{{ L(mage.labels.what, locale) }}</dt><dd>{{ L(sys.what, locale) }}</dd></div>
              <div><dt>{{ L(mage.labels.why, locale) }}</dt><dd>{{ L(sys.why, locale) }}</dd></div>
              <div><dt>{{ L(mage.labels.status, locale) }}</dt><dd class="mg-status">{{ L(sys.status, locale) }}</dd></div>
            </dl>
          </div>
        </article>
      </div>
    </section>

    <!-- 4. How it was made: problem → what I did → result. -->
    <section class="mg-section" aria-labelledby="mg-process">
      <h2 id="mg-process">{{ L(mage.processTitle, locale) }}</h2>
      <ol class="mg-process">
        <li v-for="step in mage.process" :key="step.num" class="mg-step">
          <header>
            <span class="mg-num">{{ step.num }}</span>
            <h3>{{ L(step.title, locale) }}</h3>
            <span class="mg-outcome" :class="`is-${step.outcome}`">{{ L(mage.outcomeLabel[step.outcome as keyof typeof mage.outcomeLabel], locale) }}</span>
          </header>
          <figure v-if="step.img" class="mg-step-img">
            <img :src="step.img" :alt="step.imgAlt ? L(step.imgAlt, locale) : ''" loading="lazy" />
          </figure>
          <dl>
            <div><dt>{{ L(mage.labels.problem, locale) }}</dt><dd>{{ L(step.problem, locale) }}</dd></div>
            <div><dt>{{ L(mage.labels.tried, locale) }}</dt><dd>{{ L(step.tried, locale) }}</dd></div>
            <div><dt>{{ L(mage.labels.result, locale) }}</dt><dd>{{ L(step.result, locale) }}</dd></div>
          </dl>
        </li>
      </ol>
      <span class="lv3-sentinel" data-section="process" aria-hidden="true"></span>
    </section>

    <!-- 5. The give-up wall: crossed-out ledger lines. -->
    <section class="mg-section" aria-labelledby="mg-wall">
      <h2 id="mg-wall">{{ L(mage.wallTitle, locale) }}</h2>
      <ul class="mg-wall">
        <li v-for="(row, i) in mage.wall" :key="i" class="mg-wall-row" :class="{ 'has-img': row.img }">
          <p class="mg-wall-what"><s>{{ L(row.what, locale) }}</s></p>
          <p class="mg-wall-why"><span>{{ L(mage.labels.reason, locale) }}</span> {{ L(row.why, locale) }}</p>
          <p class="mg-wall-now"><span>{{ L(mage.labels.instead, locale) }}</span> {{ L(row.now, locale) }}</p>
          <a v-if="row.img" class="mg-wall-img" :href="row.img" target="_blank" rel="noopener"><img :src="row.img" :alt="L(row.what, locale)" loading="lazy" /></a>
        </li>
      </ul>
    </section>

    <!-- 7. Playable demo: a new window, never an iframe. -->
    <section class="mg-section mg-demo" aria-labelledby="mg-demo">
      <h2 id="mg-demo">{{ L(mage.demoTitle, locale) }}</h2>
      <p>{{ L(mage.demoText, locale) }}</p>
      <a class="mg-demo-btn" :href="mage.demoUrl" target="_blank" rel="noopener">{{ L(mage.demoButton, locale) }} ↗</a>
      <p class="mg-demo-note">{{ L(mage.demoNote, locale) }}</p>
    </section>

    <!-- 8. Screens: last, and only the ones not already beside the text above. -->
    <section class="mg-section" aria-labelledby="mg-gallery">
      <h2 id="mg-gallery">{{ L(mage.galleryTitle, locale) }}</h2>
      <ul class="mg-gallery">
        <li v-for="img in mage.gallery" :key="img.src" :class="{ 'is-wide': img.src.includes('news-curve') }">
          <a :href="img.src" target="_blank" rel="noopener"><img :src="img.src" :alt="L(img.alt, locale)" loading="lazy" /></a>
          <p>{{ L(img.alt, locale) }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { L, worldNames } from '@/data/v3/caseStudies'
import { mage } from '@/data/v3/mage'
import MyRoleBox from '@/components/v3/MyRoleBox.vue'
/** A system can carry `pending: true` ("designed, not built" stamp); none does since P13b. */
const isPending = (sys: object) => (sys as { pending?: boolean }).pending === true
import { ui } from '@/data/v3/copy'
import ViiStage from '@/components/v3/ViiStage.vue'
import OmenMarketToy from '@/v3/toys/OmenMarketToy.vue'

const props = defineProps<{ locale: 'en' | 'zh'; fast: boolean }>()
/** The English page shows the English build's screen where there is one. */
const mainSrc = (m: { src: string; srcEn?: string }) => (props.locale === 'en' && m.srcEn ? m.srcEn : m.src)
const emit = defineEmits<{ read: [section: string] }>()
</script>

<style scoped>
.mg {
  --ink: #3b2a1e;
  --paper: #e8d9b5;
  --sheet: #f2e6c8;
  --wood: #8a5a3b;
  --rise: #c8423a;
  --fall: #3f8f5a;
  --orb: #6b5fc7;
  --gold: #e0b24a;
  --hand: "ZCOOL KuaiLe", "Noto Sans SC", sans-serif;
  max-width: min(92vw, 75rem);
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 48px);
  color: var(--ink);
}
.mg p { margin: 0; }
.mg h2 { margin: 0; font-family: var(--hand); font-size: clamp(1.9rem, 3.6vw, 2.6rem); font-weight: 400; line-height: 1.15; }
.mg h3 { margin: 0; }
.mg-lead { max-width: 46rem; margin: 8px 0 16px !important; color: #5a4636; }
.mg-section { margin-top: 64px; }

.mg-hero { padding-top: clamp(20px, 3vh, 40px); display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(240px, 0.9fr); gap: 32px; align-items: center; }
.mg-world { color: #7a6450; font-size: 0.92rem; }
.mg-title { margin: 6px 0 0; display: grid; gap: 4px; }
.mg-title:focus { outline: none; }
.mg-logo { display: block; width: min(560px, 100%, 18vh * 900 / 394); height: auto; aspect-ratio: 900 / 394; filter: drop-shadow(2px 3px 0 rgba(59, 42, 30, 0.18)); }
.mg-title-en { font-family: var(--hand); font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 400; color: var(--wood); }
.mg-line { max-width: 36rem; margin-top: 14px !important; font-size: 1.15rem; line-height: 1.6; }
.mg-tags { margin: 16px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
.mg-tags li { padding: 2px 10px; border: 1px solid rgba(59, 42, 30, 0.35); border-radius: 999px; background: rgba(242, 230, 200, 0.7); font-size: 0.88rem; }
.mg-hero-vii { width: 100%; max-width: 22rem; justify-self: end; margin-block: -2.5rem; }

.mg-demo-btn {
  min-height: 48px;
  padding: 0 20px;
  display: inline-flex;
  align-items: center;
  color: #fffaf0;
  text-decoration: none;
  border: 2px solid var(--ink);
  border-radius: 6px;
  background: var(--wood);
  box-shadow: 3px 3px 0 var(--ink);
  font-weight: 800;
}
.mg-demo-btn:hover { background: #a06a45; }
.mg-demo-btn:focus-visible { outline: 3px solid var(--orb); outline-offset: 3px; }
.mg-demo-btn--small { margin-top: 14px; min-height: 42px; }

/* One trading day as a schedule bar: dawn to night. */
.mg-day { margin: 18px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 2px solid var(--ink); border-radius: 6px; overflow: hidden; }
.mg-day-step { position: relative; padding: 14px 16px 16px; display: grid; gap: 6px; align-content: start; }
.mg-day-step + .mg-day-step { border-left: 2px dashed rgba(59, 42, 30, 0.4); }
.mg-day-step.is-morning { background: linear-gradient(180deg, #f6e3b0, #f2e6c8); }
.mg-day-step.is-open { background: linear-gradient(180deg, #fbe9c4, #f2e6c8); }
.mg-day-step.is-close { background: linear-gradient(180deg, #e9cfa2, #e8d9b5); }
.mg-day-step.is-night { color: #f2e6c8; background: linear-gradient(180deg, #3a2f52, #2b2140); }
.mg-day-num { width: 26px; height: 26px; display: grid; place-items: center; color: #fffaf0; background: var(--wood); border-radius: 50%; font-weight: 800; font-size: 0.85rem; }
.mg-day-step.is-night .mg-day-num { background: var(--orb); }
.mg-day-step h3 { font-family: var(--hand); font-size: 1.4rem; font-weight: 400; }
.mg-day-step p { font-size: 0.95rem; line-height: 1.55; }
.mg-goal { margin-top: 12px !important; color: #5a4636; }

.mg-systems { margin-top: 18px; display: grid; gap: 28px; }
.mg-sys { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 22px; align-items: center; }
.mg-sys.is-flip .mg-sys-media { order: 2; }
.mg-sys-media { position: relative; margin: 0; }
.mg-sys-main img, .mg-sys-set img { display: block; width: 100%; height: auto; border: 2px solid var(--ink); border-radius: 4px; box-shadow: 4px 4px 0 rgba(59, 42, 30, 0.25); background: var(--sheet); }
.mg-sys-main img { transform: rotate(-0.6deg); }
.mg-sys.is-flip .mg-sys-main img { transform: rotate(0.6deg); }
/* The day-1 news curve, pinned over the corner of the market screen. */
.mg-sys-inset { position: absolute; right: -10px; bottom: -18px; width: 42%; transform: rotate(2deg); }
.mg-sys-inset img { display: block; width: 100%; border: 2px solid var(--ink); border-radius: 3px; background: #fffaf0; box-shadow: 3px 3px 0 rgba(59, 42, 30, 0.3); }
.mg-sys-set { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; align-items: end; }
.mg-sys-set img { aspect-ratio: 1; object-fit: contain; padding: 6px; }
.mg-sys-num { width: 30px; height: 30px; display: grid; place-items: center; color: #fffaf0; background: var(--wood); border-radius: 50%; font-weight: 800; }
.mg-sys.is-pending .mg-sys-media img { filter: sepia(0.6) saturate(0.6); opacity: 0.85; }
.mg-stamp { position: absolute; left: 50%; top: 50%; padding: 6px 14px; transform: translate(-50%, -50%) rotate(-8deg); color: #b2342d; border: 3px solid #b2342d; background: rgba(242, 230, 200, 0.85); font-family: var(--hand); font-size: 1.4rem; letter-spacing: 0.04em; white-space: nowrap; }
.mg-day-thumb { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; margin: -2px 0 6px; border: 2px solid var(--ink); border-radius: 3px; }
.mg-step-img { margin: 0; }
.mg-step-img img { display: block; width: 100%; max-height: 180px; object-fit: cover; border: 2px solid var(--ink); border-radius: 3px; }
.mg-card { padding: 16px 18px; border: 2px solid var(--ink); border-radius: 6px; background: var(--sheet); box-shadow: 4px 4px 0 rgba(59, 42, 30, 0.18); }
.mg-card.is-pending { border-style: dashed; background: rgba(242, 230, 200, 0.55); }
.mg-card h3 { font-family: var(--hand); font-size: 1.45rem; font-weight: 400; }
.mg-card dl, .mg-step dl { margin: 10px 0 0; display: grid; gap: 8px; }
.mg-card dt, .mg-step dt { color: var(--wood); font-size: 0.8rem; font-weight: 800; }
.mg-card dd, .mg-step dd { margin: 2px 0 0; line-height: 1.6; font-size: 0.96rem; }
.mg-status { color: var(--orb); font-weight: 700; }

.mg-process { margin: 18px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.mg-step { padding: 16px 18px; border: 1px solid rgba(59, 42, 30, 0.3); border-left: 4px solid var(--wood); border-radius: 4px; background: rgba(255, 250, 240, 0.6); }
.mg-step header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
.mg-num { font-family: "Chakra Petch", sans-serif; font-size: 1.6rem; font-weight: 800; color: var(--wood); }
.mg-step h3 { flex: 1 1 12rem; font-size: 1.25rem; line-height: 1.4; }
.mg-outcome { padding: 0 8px; border: 1px solid var(--ink); border-radius: 999px; font-size: 0.8rem; font-weight: 700; white-space: nowrap; }
.mg-outcome.is-kept { color: #fffaf0; background: var(--ink); }
.mg-outcome.is-testing, .mg-outcome.is-ongoing { border-style: dashed; }
.mg-outcome.is-pending { color: var(--orb); border-color: var(--orb); }

.mg-wall { margin: 18px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px; }
.mg-wall-row { padding: 12px 14px; display: grid; gap: 4px; border: 1px solid rgba(59, 42, 30, 0.25); background: rgba(242, 230, 200, 0.55); font-size: 0.94rem; line-height: 1.5; }
.mg-wall-row.has-img { grid-column: 1 / -1; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 18px; }
.mg-wall-row.has-img > p { grid-column: 1; }
.mg-wall-img { grid-column: 2; grid-row: 1 / span 3; }
.mg-wall-img img { display: block; width: 100%; border: 1px solid var(--ink); filter: sepia(0.25); }
.mg-wall-what { font-weight: 800; }
.mg-wall-what s { text-decoration-color: var(--rise); text-decoration-thickness: 2px; }
.mg-wall-why span, .mg-wall-now span { margin-right: 6px; color: var(--wood); font-size: 0.8rem; font-weight: 800; }

.mg-gallery { margin: 18px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.mg-gallery li.is-wide { grid-column: 1 / -1; }
.mg-gallery img { display: block; width: 100%; height: auto; border: 2px solid var(--ink); border-radius: 4px; }
.mg-gallery p { margin-top: 4px !important; color: #5a4636; font-size: 0.85rem; }

.mg-demo { padding: 22px 24px; border: 2px solid var(--ink); border-radius: 8px; background: linear-gradient(135deg, #f6e3b0, #e8d9b5); display: grid; gap: 12px; justify-items: start; }
.mg-demo-note { color: #5a4636; font-size: 0.85rem; }

@media (max-width: 900px) {
  .mg-hero { grid-template-columns: minmax(0, 1fr); }
  /* P14 §3: on narrow screens the VII would push “My role” off the first screen. */
  .mg-hero-vii { display: none; }
  .mg-day { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .mg-day-step:nth-child(3) { border-left: 0; }
  .mg-process, .mg-wall { grid-template-columns: minmax(0, 1fr); }
  .mg-sys { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .mg-sys.is-flip .mg-sys-media { order: 0; }
  .mg-sys-inset { right: -4px; bottom: -12px; width: 46%; }
  .mg-wall-row.has-img { grid-template-columns: minmax(0, 1fr); }
  .mg-wall-img { grid-column: 1; grid-row: auto; }
  .mg-gallery { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (max-width: 520px) {
  .mg-day { grid-template-columns: minmax(0, 1fr); }
  .mg-day-step + .mg-day-step { border-left: 0; border-top: 2px dashed rgba(59, 42, 30, 0.4); }
  .mg-gallery { grid-template-columns: minmax(0, 1fr); }
}
</style>
