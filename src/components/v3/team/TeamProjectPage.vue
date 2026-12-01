<template>
  <div class="tp" :class="`tp--${id}`">
    <!--
      P14 §4: a USC Games team project. Title and one line, then My role, then one block per piece of my work:
      problem → what I did → result on the left, the clip or still right beside it. Before / after pairs, iteration
      timelines and document galleries take the full width under their text.
    -->
    <section class="tp-hero">
      <div class="tp-hero-copy">
        <!-- P14b: both USC projects share the USC Games VII; the little Seven breathes and blinks like the others. -->
        <div v-if="vii" class="tp-vii" aria-hidden="true"><ViiIcon :art="vii" :still="fast" /></div>
        <p class="tp-world">{{ L(worldNames[id], locale) }} · {{ L(study.studio!, locale) }}</p>
        <h1 ref="titleEl" tabindex="-1">{{ L(study.hero.title, locale) }}</h1>
        <p class="tp-line">{{ L(page.tagline, locale) }}</p>
        <ul class="tp-tags">
          <li v-for="(tag, i) in card.tags" :key="i">{{ L(tag, locale) }}</li>
          <li class="tp-status" :class="`is-${card.status.kind}`">{{ L(card.status.label, locale) }}</li>
        </ul>
      </div>
      <figure class="tp-cover">
        <img :src="study.hero.media!.src" :alt="L(study.hero.media!.title, locale)" width="1600" height="900" fetchpriority="high" />
      </figure>
    </section>

    <MyRoleBox :id="id" :locale="locale" />
    <!-- Phones: the key art comes after "My role", so the role is on the first screen. -->
    <figure class="tp-cover tp-cover--after" aria-hidden="true">
      <img :src="study.hero.media!.src" alt="" width="1600" height="900" loading="lazy" />
    </figure>

    <h2 class="tp-sections-title">{{ L(teamUi.sectionsTitle, locale) }}</h2>
    <article
      v-for="(s, index) in page.sections"
      :key="s.id"
      class="tp-sec"
      :class="{ 'is-wide': isWide(s), 'is-flip': !isWide(s) && index % 2 === 1 }"
      :aria-labelledby="`tp-${s.id}`"
    >
      <div class="tp-copy">
        <h3 :id="`tp-${s.id}`">{{ L(s.title, locale) }}</h3>
        <dl class="tp-steps">
          <div v-if="s.problem"><dt>{{ L(teamUi.problem, locale) }}</dt><dd>{{ L(s.problem, locale) }}</dd></div>
          <div><dt>{{ L(teamUi.did, locale) }}</dt><dd>{{ L(s.did, locale) }}</dd></div>
          <div v-if="s.result" class="tp-result"><dt>{{ L(teamUi.result, locale) }}</dt><dd>{{ L(s.result, locale) }}</dd></div>
        </dl>
      </div>

      <div class="tp-media">
        <!-- Before / after: two clips of about the same length, labelled. -->
        <div v-if="s.compare" class="tp-compare">
          <figure class="tp-ba is-before">
            <span class="tp-ba-tag">{{ L(teamUi.before, locale) }}</span>
            <LoopVideo :src="s.compare.before.src" :poster="s.compare.before.poster" :title="L(s.compare.before.label, locale)" :caption="L(s.compare.before.label, locale)" :ratio="s.compare.before.ratio" mp4-only />
          </figure>
          <figure class="tp-ba is-after">
            <span class="tp-ba-tag">{{ L(teamUi.after, locale) }}</span>
            <LoopVideo :src="s.compare.after.src" :poster="s.compare.after.poster" :title="L(s.compare.after.label, locale)" :caption="L(s.compare.after.label, locale)" :ratio="s.compare.after.ratio" mp4-only />
          </figure>
        </div>

        <LoopVideo v-if="s.clip" :src="s.clip.src" :poster="s.clip.poster" :title="L(s.clip.label, locale)" :caption="L(s.clip.label, locale)" :ratio="s.clip.ratio" mp4-only />

        <!-- Iteration in order, left to right (a column on phones). -->
        <ol v-if="s.timeline && s.timeline.length > 1" class="tp-timeline">
          <li v-for="(c, i) in s.timeline" :key="c.src">
            <span class="tp-step">{{ i + 1 }}</span>
            <LoopVideo :src="c.src" :poster="c.poster" :title="L(c.label, locale)" :caption="L(c.label, locale)" :ratio="c.ratio" mp4-only />
          </li>
        </ol>
        <LoopVideo v-else-if="s.timeline" :src="s.timeline[0].src" :poster="s.timeline[0].poster" :title="L(s.timeline[0].label, locale)" :caption="L(s.timeline[0].label, locale)" :ratio="s.timeline[0].ratio" mp4-only />

        <button v-if="s.shot" type="button" class="tp-shot" :class="{ 'is-portrait': s.shot.h > s.shot.w * 0.95 }" :aria-label="`${L(s.shot.alt, locale)} · ${L(teamUi.open, locale)}`" @click="openBox([s.shot], 0)">
          <img :src="s.shot.src" :alt="L(s.shot.alt, locale)" :width="s.shot.w" :height="s.shot.h" loading="lazy" />
        </button>
        <div v-if="s.shots" class="tp-shots" :class="{ 'is-one': s.shots.length === 1 }">
          <button v-for="(pic, i) in s.shots" :key="pic.src" type="button" class="tp-shot" :class="{ 'is-portrait': pic.h > pic.w * 0.95 }" :aria-label="`${L(pic.alt, locale)} · ${L(teamUi.open, locale)}`" @click="openBox(s.shots, i)">
            <img :src="pic.src" :alt="L(pic.alt, locale)" :width="pic.w" :height="pic.h" loading="lazy" />
          </button>
        </div>
        <div v-if="s.gallery" class="tp-gallery">
          <button v-for="(pic, i) in s.gallery" :key="pic.src" type="button" class="tp-shot tp-page" :aria-label="`${L(pic.alt, locale)} · ${L(teamUi.open, locale)}`" @click="openBox(s.gallery, i)">
            <img :src="pic.src" :alt="L(pic.alt, locale)" :width="pic.w" :height="pic.h" loading="lazy" />
          </button>
        </div>
        <p v-if="s.note" class="tp-note">{{ L(s.note, locale) }}</p>
      </div>
    </article>

    <section v-if="page.also" class="tp-also">
      <h3>{{ L(teamUi.also, locale) }}</h3>
      <ul>
        <li v-for="(line, i) in page.also" :key="i">{{ L(line, locale) }}</li>
      </ul>
    </section>

    <Teleport to="body">
      <div v-if="box" class="tp-box" role="dialog" aria-modal="true" :aria-label="L(box.list[box.at].alt, locale)" @click.self="closeBox">
        <img :src="box.list[box.at].src" :alt="L(box.list[box.at].alt, locale)" />
        <button ref="closeEl" type="button" class="tp-box-btn tp-box-x" :aria-label="L(teamUi.close, locale)" @click="closeBox">✕</button>
        <template v-if="box.list.length > 1">
          <button type="button" class="tp-box-btn tp-box-prev" aria-label="←" @click="stepBox(-1)">‹</button>
          <button type="button" class="tp-box-btn tp-box-next" aria-label="→" @click="stepBox(1)">›</button>
          <p class="tp-box-count">{{ box.at + 1 }} / {{ box.list.length }}</p>
        </template>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { caseOf, L, worldNames } from '@/data/v3/caseStudies'
import { projects } from '@/data/v3/roles'
import { teamPages, teamUi, type Shot, type TeamSection } from '@/data/v3/teamProjects'
import LoopVideo from '@/components/v3/LoopVideo.vue'
import MyRoleBox from '@/components/v3/MyRoleBox.vue'
import ViiIcon from '@/components/v3/ViiIcon.vue'
import { themes } from '@/data/v3/themes'

const props = defineProps<{ id: 'dreamcatcher' | 'zero'; locale: 'en' | 'zh'; fast: boolean }>()
const study = computed(() => caseOf(props.id)!)
const page = computed(() => teamPages[props.id])
const card = computed(() => projects[props.id])
const vii = computed(() => themes[props.id].vii)
const titleEl = ref<HTMLElement | null>(null)

/** Pairs, timelines and galleries need the full width; a single clip or still sits beside its text. */
const isWide = (s: TeamSection) => Boolean(s.compare || (s.timeline && s.timeline.length > 1) || s.gallery)

/* ---------- Big view for stills ---------- */
const box = ref<{ list: Shot[]; at: number } | null>(null)
const closeEl = ref<HTMLButtonElement | null>(null)
let opener: HTMLElement | null = null
async function openBox(list: Shot[], at: number) {
  opener = document.activeElement as HTMLElement | null
  box.value = { list, at }
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKey, true)
  await nextTick()
  closeEl.value?.focus()
}
function closeBox() {
  box.value = null
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey, true)
  opener?.focus()
}
function stepBox(by: number) {
  if (!box.value) return
  const n = box.value.list.length
  box.value.at = (box.value.at + by + n) % n
}
/** Capture phase: Esc closes the picture instead of leaving the level. */
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') closeBox()
  else if (event.key === 'ArrowLeft') stepBox(-1)
  else if (event.key === 'ArrowRight') stepBox(1)
  else return
  event.preventDefault()
  event.stopPropagation()
}
onBeforeUnmount(() => { if (box.value) closeBox() })
defineExpose({ titleEl })
</script>

<style scoped>
.tp {
  position: relative;
  z-index: 1;
  width: min(92vw, 75rem);
  margin: 0 auto;
  padding: 1.5rem 0 1rem;
  color: var(--text);
  font-family: var(--body-font);
}
.tp :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

/* Hero: name and line on the left, the key art on the right. */
.tp-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 2rem; align-items: center; }
.tp-world { margin: 0 0 0.4rem; color: var(--muted); font-size: 0.9rem; }
.tp-hero h1 { margin: 0; font: var(--head-weight) clamp(2.4rem, 4vw, 3.2rem)/1.05 var(--head-font); color: var(--text); letter-spacing: 0.01em; }
.tp-hero h1:focus { outline: none; }
.tp-line { margin: 0.8rem 0 1rem; max-width: 30em; font-size: 1.1rem; line-height: 1.55; }
.tp-tags { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 0.4rem; }
.tp-tags li { padding: 0.15rem 0.6rem; border: 1px solid var(--line); border-radius: var(--radius); color: var(--muted); font-size: 0.85rem; }
.tp-tags .tp-status { color: var(--on-accent); border-color: var(--accent); background: var(--accent); font-weight: 700; }
.tp-tags .tp-status.is-dev { color: var(--accent); background: transparent; }
/* The VII shown by its letters (x 102–1102, y 140–990 of the 1254 canvas), small, above the studio line. */
.tp-vii { position: relative; width: 7.5rem; aspect-ratio: 1000 / 850; margin: 0 0 0.9rem; overflow: hidden; }
.tp-vii :deep(.vi) { position: absolute; left: -10.2%; top: 0; width: 125.4%; margin-top: -14%; }
.tp-cover { margin: 0; }
.tp-cover--after { display: none; }
.tp-cover img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--radius); box-shadow: 0 18px 40px -18px rgba(0, 0, 0, 0.8); }

.tp-sections-title { margin: 2.6rem 0 0.4rem; font: var(--head-weight) 2rem/1.15 var(--head-font); }

/* One block per piece of work. */
.tp-sec { display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: 1.2rem 2.2rem; align-items: start; padding: 2rem 0; border-top: 1px solid var(--line); }
.tp-sec.is-flip .tp-copy { order: 2; }
.tp-sec.is-wide { grid-template-columns: minmax(0, 1fr); }
.tp-sec.is-wide .tp-copy { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 2fr); gap: 0 2.2rem; }
.tp-copy h3 { margin: 0 0 0.7rem; font: var(--head-weight) 1.4rem/1.2 var(--head-font); color: var(--text); }
.tp-steps { margin: 0; display: grid; gap: 0.65rem; }
.tp-steps dt { color: var(--accent); font-size: 0.8rem; font-weight: 700; letter-spacing: 0.04em; }
.tp-steps dd { margin: 0.1rem 0 0; max-width: 42em; line-height: 1.55; }
.tp-result dd { font-weight: 600; }
.tp-sec.is-wide .tp-steps { grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.65rem 1.6rem; }

.tp-media { display: grid; gap: 0.9rem; min-width: 0; --loop-border: 1px solid var(--line); --loop-radius: var(--radius); --loop-caption: var(--muted); }

.tp-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: start; }
.tp-ba { position: relative; margin: 0; }
.tp-ba-tag { position: absolute; left: 8px; top: 8px; z-index: 2; padding: 0.15rem 0.6rem; font-size: 0.85rem; font-weight: 800; letter-spacing: 0.05em; color: #fff; background: #8a2a22; border-radius: 2px; }
.tp-ba.is-after .tp-ba-tag { color: #10251b; background: #7fe0a0; }

.tp-timeline { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.8rem; align-items: start; counter-reset: step; }
.tp-timeline li { position: relative; }
.tp-timeline li + li::before { content: ""; position: absolute; left: -0.62rem; top: 2.2rem; width: 0.45rem; height: 0.45rem; border-top: 2px solid var(--accent); border-right: 2px solid var(--accent); transform: rotate(45deg); }
.tp-step { position: absolute; left: 6px; top: 6px; z-index: 2; width: 1.6rem; height: 1.6rem; display: grid; place-items: center; color: var(--on-accent); background: var(--accent); font-size: 0.85rem; font-weight: 800; border-radius: 50%; }

.tp-shot { display: block; width: 100%; padding: 0; border: 1px solid var(--line); border-radius: var(--radius); background: none; cursor: zoom-in; overflow: hidden; }
.tp-shot img { display: block; width: 100%; height: auto; transition: transform 200ms ease-out; }
.tp-shot:hover img { transform: scale(1.02); }
.tp-shots { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.8rem; }
.tp-shots.is-one { grid-template-columns: minmax(0, 14rem); }
/* Tall stills (the landing mark, the data asset) stay small beside the clips. */
.tp-shot.is-portrait { justify-self: start; width: min(100%, 15rem); }
.tp-gallery { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.8rem; }
.tp-page img { aspect-ratio: 3 / 4; object-fit: cover; object-position: top; background: #fff; }
.tp-note { margin: 0; color: var(--muted); font-size: 0.85rem; }

.tp-also { padding: 1.6rem 0 0.5rem; border-top: 1px solid var(--line); }
.tp-also h3 { margin: 0 0 0.5rem; font: var(--head-weight) 1.3rem/1.2 var(--head-font); }
.tp-also ul { margin: 0; padding-left: 1.2em; }
.tp-also li { max-width: 42em; line-height: 1.55; }

.tp-box { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 56px 72px; background: rgba(6, 7, 12, 0.94); }
.tp-box img { max-width: 100%; max-height: calc(100vh - 112px); width: auto; height: auto; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8); background: #fff; }
.tp-box-btn { position: absolute; width: 48px; height: 48px; display: grid; place-items: center; color: #fff; border: 1px solid rgba(255, 255, 255, 0.4); border-radius: 50%; background: rgba(0, 0, 0, 0.55); font-size: 1.4rem; cursor: pointer; }
.tp-box-btn:hover { background: rgba(255, 255, 255, 0.15); }
.tp-box-x { top: 14px; right: 14px; font-size: 1.1rem; }
.tp-box-prev { left: 14px; top: 50%; margin-top: -24px; }
.tp-box-next { right: 14px; top: 50%; margin-top: -24px; }
.tp-box-count { position: absolute; bottom: 16px; left: 0; right: 0; margin: 0; text-align: center; color: #ccc; font-size: 0.9rem; }

@media (max-width: 900px) {
  .tp-hero, .tp-sec, .tp-sec.is-wide .tp-copy { grid-template-columns: minmax(0, 1fr); }
  .tp-sec.is-flip .tp-copy { order: 0; }
  .tp-timeline { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tp-timeline li + li::before { display: none; }
  .tp-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .tp-compare { grid-template-columns: minmax(0, 1fr); }
  .tp-hero .tp-cover { display: none; }
  .tp-vii { display: none; }
  .tp-cover--after { display: block; margin-top: 1rem; }
  .tp-box { padding: 56px 12px 72px; }
  .tp-box-prev, .tp-box-next { top: auto; bottom: 10px; margin-top: 0; }
}
</style>
