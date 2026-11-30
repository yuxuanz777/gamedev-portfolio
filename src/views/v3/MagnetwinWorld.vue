<template>
  <div class="mww" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <MagnetField :still="fast" />
    <header class="mww-bar">
      <router-link class="mww-back" to="/games/magnetwin"><kbd>Esc</kbd> <span>{{ L(world.back, locale) }}</span></router-link>
      <p class="mww-bar-title">{{ L(world.kicker, locale) }}</p>
    </header>

    <main class="mww-main">
      <!-- 1. Opening: two stars, closer every second. -->
      <section class="mww-intro">
        <p class="mww-kicker">{{ L(world.kicker, locale) }}</p>
        <h1 ref="titleEl" tabindex="-1">{{ L(world.title, locale) }}</h1>
        <div class="mww-stars" :class="{ 'is-still': fast }" aria-hidden="true">
          <span class="mww-star is-red"></span>
          <span class="mww-gap"></span>
          <span class="mww-star is-blue"></span>
        </div>
        <p class="mww-lead">{{ L(world.opening, locale) }}</p>
        <figure class="mww-figure mww-figure--wide">
          <img :src="world.heroImg.src" :alt="L(world.heroImg.alt, locale)" />
        </figure>
      </section>

      <div class="mww-seam" aria-hidden="true"></div>

      <!-- 2. This world. -->
      <section class="mww-section mww-split">
        <div>
          <h2>{{ L(world.worldTitle, locale) }}</h2>
          <ul class="mww-points">
            <li v-for="(p, i) in world.worldPoints" :key="i">{{ L(p, locale) }}</li>
          </ul>
        </div>
        <div class="mww-stack">
          <figure v-for="img in world.worldImgs" :key="img.src" class="mww-figure"><img :src="img.src" :alt="L(img.alt, locale)" loading="lazy" /></figure>
        </div>
      </section>

      <!-- 3. The stars and the Dipoles. -->
      <section class="mww-section mww-split is-flip">
        <figure class="mww-figure"><img :src="world.starsImg.src" :alt="L(world.starsImg.alt, locale)" loading="lazy" /></figure>
        <div>
          <h2>{{ L(world.starsTitle, locale) }}</h2>
          <ul class="mww-points">
            <li v-for="(p, i) in world.starsPoints" :key="i">{{ L(p, locale) }}</li>
          </ul>
        </div>
      </section>

      <!-- 4. The protagonist: red half left, blue half right. -->
      <section class="mww-section">
        <h2>{{ L(world.heroTitle, locale) }}</h2>
        <ul class="mww-points mww-points--wide">
          <li v-for="(p, i) in world.heroPoints" :key="i">{{ L(p, locale) }}</li>
        </ul>
        <div class="mww-halves">
          <article v-for="h in world.halves" :key="h.id" class="mww-half" :class="`is-${h.id}`">
            <h3>{{ L(h.name, locale) }}</h3>
            <p>{{ L(h.text, locale) }}</p>
          </article>
        </div>
        <p class="mww-blades">{{ L(world.blades, locale) }}</p>
        <figure class="mww-figure mww-figure--hero">
          <button type="button" class="mww-open mww-open--hero" :aria-label="`${L(world.heroImg2.alt, locale)}: ${L(world.labels.open, locale)}`" @click="openBig(world.heroImg2.big)">
            <img :src="world.heroImg2.src" :alt="L(world.heroImg2.alt, locale)" loading="lazy" />
            <span class="mww-open-hint">{{ L(world.labels.open, locale) }}</span>
          </button>
          <img class="mww-face" :src="world.heroFace.src" :alt="L(world.heroFace.alt, locale)" loading="lazy" />
        </figure>
      </section>

      <!-- 5. Three factions. -->
      <section class="mww-section">
        <h2>{{ L(world.factionsTitle, locale) }}</h2>
        <p class="mww-sub">{{ L(world.factionsLead, locale) }}</p>
        <div class="mww-factions">
          <article v-for="f in world.factions" :key="f.id" class="mww-faction">
            <h3>{{ L(f.name, locale) }}</h3>
            <p>{{ L(f.answer, locale) }}</p>
            <p class="mww-faction-enemies"><span>{{ L(world.enemiesLabel, locale) }}</span> <b>{{ L(f.enemies, locale) }}</b></p>
          </article>
        </div>
      </section>

      <!-- 6. Castes, top to bottom. -->
      <section class="mww-section mww-split">
        <div>
          <h2>{{ L(world.castesTitle, locale) }}</h2>
          <ol class="mww-castes">
            <li v-for="c in world.castes" :key="c.id">
              <h3>{{ L(c.name, locale) }}</h3>
              <p>{{ L(c.text, locale) }}</p>
            </li>
          </ol>
        </div>
        <figure class="mww-figure"><img :src="world.castesImg.src" :alt="L(world.castesImg.alt, locale)" loading="lazy" /></figure>
      </section>

      <!-- 7. Bestiary. -->
      <section class="mww-section">
        <h2>{{ L(world.bestiaryTitle, locale) }}</h2>
        <p class="mww-sub">{{ L(world.bestiaryLead, locale) }}</p>
        <ul class="mww-bestiary">
          <li v-for="m in world.monsters" :key="m.id" class="mww-card" :class="{ 'is-planned': !m.done }">
            <div class="mww-card-art">
              <span v-if="m.ingame" class="mww-ingame">{{ L(world.labels.ingame, locale) }}</span>
              <span v-else-if="m.candidate" class="mww-ingame is-candidate">{{ L(world.labels.candidate, locale) }}</span>
              <span v-else-if="m.img" class="mww-ingame is-design">{{ L(world.labels.design, locale) }}</span>
              <button v-if="m.img && m.big" type="button" class="mww-open" :aria-label="`${L(m.name, locale)}: ${L(world.labels.open, locale)}`" @click="openBig(m.big)">
                <img :src="m.img" :alt="L(m.name, locale)" loading="lazy" :class="{ 'is-mirror': m.mirror, 'is-cover': m.ingame }" />
                <span class="mww-open-hint">{{ L(world.labels.open, locale) }}</span>
              </button>
              <img v-else-if="m.img" :src="m.img" :alt="L(m.name, locale)" loading="lazy" :class="{ 'is-mirror': m.mirror }" />
              <!-- No art yet: one shared silhouette style (red left, blue right). -->
              <svg v-else viewBox="0 0 60 80" class="mww-silhouette" :class="{ 'is-runaway': m.id === 'runaway' }" role="img" :aria-label="L(world.labels.noArt, locale)">
                <path d="M30 6a7 7 0 1 1 0 14a7 7 0 1 1 0-14zM20 22h20l5 24-6 2-3-14v40h-7V54h-1v20h-7V34l-3 14-6-2z" />
                <path v-if="m.id === 'runaway'" class="mww-sil-lines" d="M18 30q-14 6-12 22M42 30q14 6 12 22M24 50q-12 8-6 22M36 50q12 8 6 22" />
              </svg>
            </div>
            <div class="mww-card-body">
              <p class="mww-card-top">
                <span class="mww-tag" :class="m.done ? 'is-done' : 'is-planned'">{{ m.done ? L(world.labels.done, locale) : L(world.labels.planned, locale) }}</span>
                <span class="mww-family">{{ L(m.family, locale) }}</span>
              </p>
              <h3>{{ L(m.name, locale) }}</h3>
              <p class="mww-role">{{ L(m.role, locale) }}</p>
              <p>{{ L(m.play, locale) }}</p>
              <p v-if="DEV && m.check" class="mww-check-line"><span class="mww-check">{{ L(world.labels.toCheck, locale) }}</span> {{ L(m.check, locale) }}</p>
            </div>
          </li>
        </ul>
      </section>

      <!-- Larger art, opened from a card. -->
      <div v-if="bigImgs.length" class="mww-lightbox" role="dialog" aria-modal="true" @click.self="bigImgs = []">
        <div class="mww-lightbox-box">
          <button ref="closeEl" type="button" class="mww-lightbox-close" @click="bigImgs = []">{{ L(world.labels.close, locale) }}</button>
          <figure v-for="b in bigImgs" :key="b.src + String(b.mirror)">
            <img :src="b.src" alt="" :class="{ 'is-mirror': b.mirror }" />
            <figcaption v-if="b.caption">{{ L(b.caption, locale) }}</figcaption>
          </figure>
        </div>
      </div>

      <footer class="mww-foot">
        <router-link class="mww-back mww-back--big" to="/games/magnetwin">← {{ L(world.back, locale) }}</router-link>
      </footer>
    </main>
    <component :is="DebugOverlay" v-if="DebugOverlay && debugOn" :locale="locale" :show-clear-all="false" />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { L } from '@/data/v3/caseStudies'
import { world, type BigImg } from '@/data/v3/magnetwinWorld'
import { useProgress } from '@/v3/progress'
import { useV3Fonts } from '@/v3/input'
import MagnetField from '@/components/v3/magnetwin/MagnetField.vue'

/** Magnetwin's world page: the same near-black, red-left / blue-right skin as the level page. */
const { locale: siteLocale } = useI18n()
const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const { fast, debugOn } = useProgress()
/**
 * The debug view exists only while developing (dev server and editor mode). In a build this is `null` and the
 * component, its notes and its import are dropped from the bundle (P13b).
 */
const DebugOverlay = import.meta.env.DEV ? defineAsyncComponent(() => import('@/components/v3/DebugOverlay.vue')) : null
const DEV = import.meta.env.DEV
const router = useRouter()
useV3Fonts()
const titleEl = ref<HTMLElement | null>(null)
/** The pictures a card opens: the same subject, whole body; an in-game frame may follow. */
const bigImgs = ref<BigImg[]>([])
const openBig = (list?: BigImg[]) => { bigImgs.value = list ?? [] }
const closeEl = ref<HTMLElement | null>(null)
watch(bigImgs, async (v) => { if (v.length) { await nextTick(); closeEl.value?.focus() } })
function onKey(event: KeyboardEvent) {
  if (import.meta.env.DEV && event.key === '`') {
    debugOn.value = !debugOn.value
    return
  }
  if (event.key !== 'Escape') return
  if (bigImgs.value.length) bigImgs.value = []
  else void router.push('/games/magnetwin')
}
onMounted(async () => {
  window.addEventListener('keydown', onKey)
  window.scrollTo({ top: 0 })
  await nextTick()
  titleEl.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.mww {
  --red: #d8443a;
  --blue: #3a6fd8;
  --ink: #f2f2f2;
  --steel: #9a9a9a;
  --plate: #171718;
  --poster: "Big Shoulders Display", "ZCOOL QingKe HuangYou", "Noto Sans SC", sans-serif;
  min-height: 100vh;
  color: var(--ink);
  background: radial-gradient(ellipse at 50% 0%, #19191a 0%, #0e0e0f 70%);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-size: 1.0625rem;
  line-height: 1.6;
}
.mww p { margin: 0; }
.mww :focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
.mww h1:focus { outline: none; }
.mww-bar { position: sticky; top: 0; z-index: 20; padding: 10px clamp(16px, 4vw, 48px); display: flex; align-items: center; gap: 18px; border-bottom: 1px solid rgba(242, 242, 242, 0.16); background: rgba(14, 14, 15, 0.88); backdrop-filter: blur(8px); }
.mww-back { min-height: 44px; padding: 0 14px 0 8px; display: inline-flex; align-items: center; gap: 8px; color: var(--ink); text-decoration: none; border: 1px solid rgba(242, 242, 242, 0.22); font-weight: 600; }
.mww-back:hover { border-color: var(--ink); }
.mww-back kbd { padding: 0 6px; border: 1px solid currentColor; border-bottom-width: 3px; font-size: 0.8rem; }
.mww-bar-title { color: var(--steel); font-size: 0.9rem; }
.mww-main { position: relative; z-index: 1; max-width: min(92vw, 75rem); margin: 0 auto; padding: 0 clamp(16px, 4vw, 48px) 96px; }

.mww-intro { padding-top: clamp(28px, 6vh, 64px); }
.mww-kicker { color: var(--steel); font-size: 0.92rem; }
.mww-intro h1 { margin: 8px 0 0; font-family: var(--poster); font-size: clamp(2.4rem, 6vw, 4.8rem); font-weight: 800; line-height: 1.05; }
/* Two stars drawing together across the page: red on the left, blue on the right. */
.mww-stars { margin: 26px 0 0; display: flex; align-items: center; height: 40px; }
.mww-star { width: 28px; height: 28px; border-radius: 50%; flex: none; }
.mww-star.is-red { background: radial-gradient(circle, #fff 0 18%, var(--red) 40%, rgba(216, 68, 58, 0) 72%); box-shadow: 0 0 24px 6px rgba(216, 68, 58, 0.5); }
.mww-star.is-blue { background: radial-gradient(circle, #fff 0 18%, var(--blue) 40%, rgba(58, 111, 216, 0) 72%); box-shadow: 0 0 24px 6px rgba(58, 111, 216, 0.5); }
.mww-gap { height: 2px; flex: 1 1 auto; max-width: 70%; background: linear-gradient(90deg, var(--red), #9a3cff, var(--blue)); animation: mww-close 24s ease-in-out infinite alternate; }
@keyframes mww-close { from { max-width: 70%; } to { max-width: 30%; } }
.mww-stars.is-still .mww-gap { animation: none; }
.mww-lead { max-width: 42rem; margin-top: 18px !important; font-size: clamp(1.1rem, 2vw, 1.35rem); line-height: 1.65; }
.mww-figure { margin: 0; border: 1px solid rgba(242, 242, 242, 0.18); background: #000; }
.mww-figure img { display: block; width: 100%; height: auto; }
.mww-figure--wide { margin-top: 28px; }
.mww-seam { height: 2px; margin: 48px 0 0; background: linear-gradient(90deg, var(--red) 0 50%, var(--blue) 50% 100%); }

.mww-section { margin-top: 64px; }
.mww h2 { margin: 0; font-family: var(--poster); font-size: clamp(1.9rem, 3.6vw, 2.8rem); font-weight: 800; line-height: 1.1; }
.mww-sub { margin-top: 8px !important; color: var(--steel); }
.mww-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: center; }
.mww-stack { display: grid; gap: 12px; }
.mww-points { margin: 16px 0 0; padding-left: 1.1em; display: grid; gap: 12px; line-height: 1.7; }
.mww-points--wide { max-width: 46rem; }
.mww-halves { margin-top: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.mww-half { padding: 14px 16px; background: var(--plate); border: 1px solid rgba(242, 242, 242, 0.16); }
.mww-half.is-pos { border-left: 4px solid var(--red); }
.mww-half.is-neg { border-right: 4px solid var(--blue); text-align: right; }
.mww-half h3 { margin: 0; font-family: "Noto Sans SC", sans-serif; font-size: 1.3rem; font-weight: 700; }
.mww-half.is-pos h3 { color: #ff8a80; }
.mww-half.is-neg h3 { color: #8fb0ff; }
.mww-half p { margin-top: 4px !important; }
.mww-blades { margin-top: 14px !important; font-weight: 700; }
.mww-factions { margin-top: 20px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.mww-faction { padding: 16px 18px; display: grid; gap: 10px; align-content: start; background: var(--plate); border: 1px solid rgba(242, 242, 242, 0.16); border-top: 3px solid var(--ink); }
.mww-faction h3 { margin: 0; font-family: var(--poster); font-size: 1.45rem; font-weight: 800; }
.mww-faction-enemies { color: var(--steel); font-size: 0.9rem; }
.mww-faction-enemies b { color: var(--ink); }
.mww-castes { margin: 16px 0 0; padding: 0; list-style: none; display: grid; gap: 0; counter-reset: caste; }
.mww-castes li { position: relative; padding: 12px 0 12px 44px; border-left: 2px solid rgba(242, 242, 242, 0.25); }
.mww-castes li::before { counter-increment: caste; content: counter(caste); position: absolute; left: -15px; top: 12px; width: 28px; height: 28px; display: grid; place-items: center; color: #0e0e0f; background: var(--ink); font-weight: 800; font-size: 0.85rem; }
.mww-castes h3 { margin: 0; font-family: "Noto Sans SC", sans-serif; font-size: 1.3rem; font-weight: 700; }
.mww-castes p { color: #cfcfcf; font-size: 0.96rem; }

.mww-bestiary { margin: 22px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.mww-card { display: grid; grid-template-rows: auto 1fr; background: var(--plate); border: 1px solid rgba(242, 242, 242, 0.16); }
.mww-card.is-planned { border-style: dashed; }
.mww-card-art { aspect-ratio: 4 / 3; display: grid; place-items: center; overflow: hidden; background: radial-gradient(ellipse at 50% 60%, #1c1c1f, #0b0b0c 75%); border-bottom: 1px solid rgba(242, 242, 242, 0.12); }
/* Design art shows whole; in-game frames fill the box. */
.mww-card-art img { width: 100%; height: 100%; object-fit: contain; }
.mww-card-art img.is-cover { object-fit: cover; }
.mww-card-art img.is-mirror { transform: scaleX(-1); }
.mww-silhouette { height: 80%; fill: #2a2a2e; stroke: none; }
.mww-silhouette.is-runaway path:first-child { fill: #1a1a1d; filter: drop-shadow(-3px 0 3px rgba(216, 68, 58, 0.9)) drop-shadow(3px 0 3px rgba(58, 111, 216, 0.9)); }
.mww-sil-lines { fill: none; stroke: #b04cff; stroke-width: 1.2; opacity: 0.8; }
.mww-card-body { padding: 12px 14px 16px; display: grid; gap: 6px; align-content: start; font-size: 0.94rem; line-height: 1.55; }
.mww-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.mww-tag { padding: 0 8px; font-size: 0.8rem; font-weight: 700; border: 1px solid var(--ink); }
.mww-tag.is-done { color: #0e0e0f; background: var(--ink); }
.mww-tag.is-planned { color: var(--ink); border-style: dashed; }
.mww-family { color: var(--steel); font-size: 0.8rem; }
.mww-card h3 { margin: 0; font-family: "Noto Sans SC", sans-serif; font-size: 1.3rem; font-weight: 700; }
.mww-role { color: var(--steel); font-size: 0.85rem; }
.mww-card-art { position: relative; }
.mww-ingame { position: absolute; right: 6px; top: 6px; z-index: 1; padding: 0 6px; color: #0e0e0f; background: rgba(242, 242, 242, 0.9); font-size: 0.8rem; font-weight: 700; }
.mww-open { position: relative; width: 100%; height: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; }
.mww-open img { width: 100%; height: 100%; object-fit: contain; }
.mww-open img.is-cover { object-fit: cover; }
.mww-ingame.is-design { background: rgba(154, 154, 154, 0.9); }
.mww-ingame.is-candidate { color: #fff; background: rgba(216, 68, 58, 0.9); }
.mww-open-hint { position: absolute; left: 6px; bottom: 6px; padding: 0 6px; color: var(--ink); background: rgba(0, 0, 0, 0.7); font-size: 0.8rem; }
.mww-check-line { color: #e8d48a; font-size: 0.82rem; }
.mww-check { padding: 0 5px; color: #0e0e0f; background: #e8d48a; font-size: 0.8rem; font-weight: 700; }
.mww-figure--hero { position: relative; margin-top: 28px; max-width: 420px; background: radial-gradient(ellipse at 50% 55%, #222226, #0b0b0c 75%); }
.mww-open--hero { display: block; height: auto; aspect-ratio: 600 / 876; }
.mww-figure .mww-face { position: absolute; height: auto; right: -14px; top: 18px; width: 120px; aspect-ratio: 1; object-fit: cover; border: 2px solid var(--ink); box-shadow: -3px 0 0 var(--red), 3px 0 0 var(--blue); }
.mww-lightbox { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 24px; background: rgba(0, 0, 0, 0.85); }
.mww-lightbox { overflow: auto; }
.mww-lightbox-box { position: relative; max-width: min(1200px, 100%); display: grid; gap: 16px; justify-items: center; }
.mww-lightbox figure { position: relative; margin: 0; max-width: 100%; }
.mww-lightbox img { display: block; max-width: 100%; max-height: 80vh; border: 1px solid rgba(242, 242, 242, 0.3); background: #0b0b0c; }
.mww-lightbox img.is-mirror { transform: scaleX(-1); }
.mww-lightbox figcaption { margin-top: 6px; color: var(--steel); font-size: 0.9rem; text-align: center; }
.mww-lightbox-close { position: sticky; z-index: 1; justify-self: end; top: 0; min-height: 40px; padding: 0 14px; color: var(--ink); border: 1px solid var(--ink); background: rgba(0, 0, 0, 0.7); font: inherit; cursor: pointer; }
.mww-foot { margin-top: 64px; }
.mww-back--big { min-height: 48px; padding: 0 18px; }

@media (max-width: 900px) {
  .mww-split { grid-template-columns: minmax(0, 1fr); }
  .mww-split.is-flip > :first-child { order: 2; }
  .mww-factions { grid-template-columns: minmax(0, 1fr); }
  .mww-bestiary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .mww-bestiary { grid-template-columns: minmax(0, 1fr); }
  .mww-halves { grid-template-columns: minmax(0, 1fr); }
  .mww-bar-title { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .mww-gap { animation: none; }
}
</style>
