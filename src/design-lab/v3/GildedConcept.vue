<template>
  <div class="gd" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <header class="gd-top">
      <router-link class="gd-brand" to="/">{{ copy.name }}</router-link>
      <nav class="gd-nav" :aria-label="copy.games">
        <a href="#gd-games">{{ copy.games }}</a>
        <router-link to="/resume">{{ copy.resume }}</router-link>
        <router-link to="/contact">{{ copy.contact }}</router-link>
        <button type="button" :aria-label="copy.languageLabel" @click="toggleLocale">{{ copy.language }}</button>
      </nav>
    </header>

    <div class="gd-book">
      <div class="gd-main">
        <section class="gd-hero" aria-labelledby="gd-title">
          <p class="gd-name">{{ copy.name }} <span>{{ copy.altName }}</span></p>
          <h1 id="gd-title">{{ copy.headline }}</h1>
          <p class="gd-draft">{{ copy.draft }}</p>
          <p class="gd-lead">{{ copy.lead }}</p>

          <div class="gd-industry">
            <p class="gd-industry-label">{{ copy.industryLabel }}</p>
            <p class="gd-industry-head">{{ copy.industryStudio }}{{ locale === 'zh' ? '，' : ', ' }}{{ copy.industryRole }}</p>
            <p class="gd-industry-meta">{{ copy.industryProject }}{{ locale === 'zh' ? '，' : ', ' }}{{ copy.industryDate }}</p>
            <p class="gd-industry-body">{{ copy.industryBody }}</p>
          </div>

          <div class="gd-actions">
            <a class="gd-btn gd-btn--primary" href="#gd-games">{{ copy.seeGames }}</a>
            <router-link class="gd-btn" to="/resume">{{ copy.resume }}</router-link>
          </div>
        </section>

        <section id="gd-games" class="gd-games" aria-labelledby="gd-games-title">
          <h2 id="gd-games-title">{{ text.chronicle }}</h2>
          <p class="gd-games-hint">{{ text.hint }}</p>
          <ol class="gd-entries" @mouseleave="endPreview">
            <li v-for="project in v3Projects" :key="project.id">
              <button
                type="button"
                class="gd-entry"
                :class="{ 'is-active': activeId === project.id }"
                :aria-pressed="pinned === project.id"
                @mouseenter="preview(project.id)"
                @focus="preview(project.id)"
                @blur="endPreview"
                @click="toggle(project.id)"
              >
                <span class="gd-entry-year">{{ pick(project.year, locale) }}</span>
                <span class="gd-entry-body">
                  <strong>{{ pick(project.title, locale) }}</strong>
                  <span class="gd-entry-kind">{{ pick(project.kind, locale) }}</span>
                  <span class="gd-entry-blurb">{{ pick(project.blurb, locale) }}</span>
                  <span class="gd-entry-engine">{{ project.engine }}</span>
                </span>
              </button>
            </li>
          </ol>
        </section>
      </div>

      <aside class="gd-plate-wrap">
        <ViiPortal class="gd-plate" variant="c" :active-id="activeId" :label="viiLabel">
          <figcaption class="gd-caption" aria-live="polite">
            <template v-if="active">
              <strong>{{ pick(active.title, locale) }}</strong>
              <span>{{ active.vii ? pick(active.kind, locale) : copy.noVii }}</span>
            </template>
            <span v-else>{{ text.idle }}</span>
          </figcaption>
        </ViiPortal>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/i18n'
import ViiPortal from './ViiPortal.vue'
import { pick, useLabFonts, useWorldSelection, v3Copy, v3Projects, type V3Locale } from './content'

const props = defineProps<{ locale: V3Locale }>()
const { toggleLocale } = useI18n()
useLabFonts('c')

const { pinned, activeId, active, preview, endPreview, toggle } = useWorldSelection()
const copy = computed(() => v3Copy[props.locale])
const text = computed(() => props.locale === 'zh'
  ? { chronicle: '作品编年', hint: '指向、Tab 到或点按一条，插图里会显出这个世界的 VII。', idle: '每个世界都有自己的 VII。选一条来看。' }
  : { chronicle: 'Chronicle of games', hint: 'Point at, tab to or tap an entry and its world appears in the plate.', idle: 'Every world has its own VII. Choose an entry to see it.' })
const viiLabel = computed(() => active.value?.vii
  ? copy.value.viiAlt(pick(active.value.title, props.locale))
  : copy.value.viiFrameAlt)
</script>

<style scoped>
.gd {
  --inkwell: #1b1813;
  --leather: #2a241b;
  --vellum: #eee5d1;
  --faded: #a99b82;
  --gilt: #cda65e;
  --verdigris: #6fa596;

  min-height: 100%;
  color: var(--vellum);
  background: var(--inkwell);
  font-family: "Alegreya Sans", "Noto Serif SC", serif;
  font-size: 1.0625rem;
  line-height: 1.6;
}
/* The site-wide h1–h3 rule sets Cinzel; headings here follow the direction's own type. */
.gd :is(h1, h2, h3) { font-family: inherit; color: inherit; letter-spacing: inherit; }
.gd :focus-visible { outline: 2px solid var(--verdigris); outline-offset: 3px; }
.gd a { color: inherit; }
.gd h1, .gd h2, .gd-name, .gd-entry strong, .gd-caption strong { font-family: Alegreya, "Noto Serif SC", serif; }
.gd[lang="zh-CN"] { font-family: "Noto Serif SC", "Alegreya Sans", serif; }

.gd-top {
  max-width: 1320px;
  margin: 0 auto;
  padding: 20px clamp(16px, 4vw, 48px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid rgba(169, 155, 130, 0.22);
}
.gd-brand { font-family: Alegreya, "Noto Serif SC", serif; font-size: 1.2rem; font-weight: 700; text-decoration: none; }
.gd-nav { display: flex; align-items: center; gap: 4px; }
.gd-nav a,
.gd-nav button {
  min-height: 44px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  color: var(--vellum);
  border: 0;
  background: transparent;
  font: inherit;
  font-size: 0.98rem;
  text-decoration: none;
  cursor: pointer;
}
.gd-nav a:hover { color: var(--verdigris); }
.gd-nav button { margin-left: 6px; border: 1px solid rgba(205, 166, 94, 0.45); border-radius: 3px; }
.gd-nav button:hover { border-color: var(--gilt); }

.gd-book {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 48px) 96px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(360px, 0.85fr);
  gap: clamp(32px, 6vw, 96px);
}

.gd-hero { padding: clamp(40px, 8vh, 96px) 0 64px; }
.gd-name { margin: 0 0 16px; color: var(--faded); font-size: 1.15rem; }
.gd-name span { margin-left: 8px; font-size: 1rem; }
.gd-hero h1 {
  max-width: 16ch;
  margin: 0;
  font-size: clamp(2.4rem, 4.4vw, 3.75rem);
  font-weight: 700;
  line-height: 1.08;
}
.gd[lang="zh-CN"] .gd-hero h1 { max-width: 13em; font-size: clamp(2.1rem, 3.8vw, 3.2rem); line-height: 1.3; }
.gd-draft { margin: 10px 0 0; color: var(--faded); font-size: 0.88rem; font-style: italic; }
.gd-lead { max-width: 34rem; margin: 26px 0 0; font-size: 1.18rem; line-height: 1.65; }

.gd-industry { max-width: 34rem; margin-top: 36px; padding-left: 20px; border-left: 2px solid var(--gilt); }
.gd-industry p { margin: 0; }
.gd-industry-label { color: var(--gilt); font-size: 0.92rem; }
.gd-industry-head { margin-top: 2px !important; font-family: Alegreya, "Noto Serif SC", serif; font-size: 1.3rem; font-weight: 600; }
.gd-industry-meta { color: var(--faded); font-size: 0.95rem; }
.gd-industry-body { margin-top: 8px !important; font-size: 1rem; }

.gd-actions { margin-top: 34px; display: flex; flex-wrap: wrap; gap: 12px; }
.gd-btn {
  min-height: 48px;
  padding: 0 24px;
  display: inline-flex;
  align-items: center;
  border: 1px solid rgba(238, 229, 209, 0.38);
  border-radius: 3px;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 160ms ease-out, background-color 160ms ease-out;
}
.gd-btn:hover { border-color: var(--vellum); }
.gd-btn--primary { color: var(--inkwell) !important; border-color: var(--gilt); background: var(--gilt); font-weight: 700; }
.gd-btn--primary:hover { background: #dcb874; }

.gd-games { padding-top: 24px; scroll-margin-top: 80px; }
.gd-games h2 { margin: 0; font-size: 2.1rem; font-weight: 700; line-height: 1.2; }
.gd-games-hint { margin: 6px 0 22px; color: var(--faded); font-size: 0.98rem; }
.gd-entries { margin: 0; padding: 0; list-style: none; }
.gd-entry {
  width: 100%;
  padding: 22px 8px 24px 0;
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr);
  gap: 20px;
  color: inherit;
  border: 0;
  border-top: 1px solid rgba(169, 155, 130, 0.25);
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.gd-entry-year { padding-top: 6px; padding-left: 16px; color: var(--faded); border-left: 2px solid transparent; font-variant-numeric: oldstyle-nums; transition: border-color 200ms ease-out, color 200ms ease-out; }
.gd-entry.is-active .gd-entry-year { color: var(--gilt); border-left-color: var(--gilt); }
.gd-entry-body { display: flex; flex-direction: column; gap: 2px; }
.gd-entry strong { font-size: 1.6rem; font-weight: 600; line-height: 1.2; }
.gd-entry:hover strong { color: #fff6e2; }
.gd-entry-kind { color: var(--faded); font-size: 0.98rem; }
.gd-entry-blurb { max-width: 36rem; margin-top: 8px; line-height: 1.65; }
.gd-entry-engine { margin-top: 6px; color: var(--verdigris); font-size: 0.92rem; }

/* The plate: a leather panel with a single gilt hairline; the VII develops inside it. */
.gd-plate-wrap { position: sticky; top: 82px; align-self: start; margin-top: clamp(40px, 8vh, 96px); }
.gd-plate {
  padding: 28px 26px 20px;
  border: 1px solid rgba(205, 166, 94, 0.5);
  outline: 1px solid rgba(205, 166, 94, 0.18);
  outline-offset: 6px;
  background: radial-gradient(ellipse at 50% 40%, #332b20, var(--leather) 70%);
  --vii-line: var(--gilt);
  --vii-stroke: 4;
  --vii-draw: 500ms;
}
.gd-caption { margin-top: 16px; padding-top: 12px; display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center; border-top: 1px solid rgba(205, 166, 94, 0.25); }
.gd-caption strong { font-size: 1.3rem; font-weight: 600; }
.gd-caption span { color: var(--faded); font-size: 0.95rem; }

@media (max-width: 1040px) {
  .gd-book { grid-template-columns: minmax(0, 1fr) minmax(300px, 0.8fr); }
  .gd-entry { grid-template-columns: 5.5rem minmax(0, 1fr); }
}

@media (max-width: 760px) {
  .gd-top { padding-top: 14px; padding-bottom: 14px; }
  .gd-nav a:first-child { display: none; }
  .gd-nav a, .gd-nav button { padding: 0 10px; }
  .gd-book { display: flex; flex-direction: column; gap: 0; padding-bottom: 64px; }
  .gd-main { display: contents; }
  .gd-hero { order: 1; padding: 28px 0 36px; }
  .gd-lead { font-size: 1.08rem; }
  .gd-plate-wrap { order: 2; align-self: stretch; top: 66px; z-index: 2; margin: 0 -16px; padding: 10px 16px; background: var(--inkwell); }
  .gd-plate { padding: 14px 16px 10px; outline-offset: 4px; }
  .gd-plate :deep(.vii-canvas) { max-width: 300px; margin: 0 auto; }
  .gd-caption { margin-top: 8px; padding-top: 6px; }
  .gd-caption strong { font-size: 1.1rem; }
  .gd-games { order: 3; padding-top: 28px; }
  .gd-entry { grid-template-columns: minmax(0, 1fr); gap: 4px; padding: 18px 0 20px; }
  .gd-entry-year { padding: 0 0 0 12px; }
  .gd-entry strong { font-size: 1.35rem; }
  .gd-entry-blurb { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .gd-btn, .gd-entry-year { transition: none; }
}
</style>
