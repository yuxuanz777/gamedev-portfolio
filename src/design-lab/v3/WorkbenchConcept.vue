<template>
  <div class="wb" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <header class="wb-top">
      <router-link class="wb-brand" to="/">
        <strong>{{ copy.name }}</strong>
        <span>{{ copy.altName }}</span>
      </router-link>
      <nav class="wb-nav" :aria-label="copy.games">
        <a href="#wb-games">{{ copy.games }}</a>
        <router-link to="/resume">{{ copy.resume }}</router-link>
        <router-link to="/contact">{{ copy.contact }}</router-link>
        <button type="button" :aria-label="copy.languageLabel" @click="toggleLocale">{{ copy.language }}</button>
      </nav>
    </header>

    <div class="wb-desk">
      <div class="wb-main">
        <section class="wb-hero" aria-labelledby="wb-title">
          <p class="wb-role">{{ copy.role }}</p>
          <h1 id="wb-title">{{ copy.headline }}</h1>
          <p class="wb-mark">{{ copy.draft }}</p>
          <p class="wb-lead">{{ copy.lead }}</p>

          <div class="wb-industry">
            <p class="wb-industry-label">{{ copy.industryLabel }}</p>
            <p class="wb-industry-head"><strong>{{ copy.industryStudio }}</strong> {{ copy.industryRole }}</p>
            <p class="wb-industry-meta">{{ copy.industryProject }}{{ locale === 'zh' ? '，' : ', ' }}{{ copy.industryDate }}</p>
            <p class="wb-industry-body">{{ copy.industryBody }}</p>
          </div>

          <div class="wb-actions">
            <a class="wb-btn wb-btn--primary" href="#wb-games">{{ copy.seeGames }}</a>
            <router-link class="wb-btn" to="/resume">{{ copy.resume }}</router-link>
          </div>
        </section>

        <section id="wb-games" class="wb-games" aria-labelledby="wb-games-title">
          <header class="wb-games-head">
            <h2 id="wb-games-title">{{ copy.games }}</h2>
            <p>{{ hint }}</p>
          </header>
          <ol class="wb-rows" @mouseleave="endPreview">
            <li v-for="project in v3Projects" :key="project.id">
              <button
                type="button"
                class="wb-row"
                :class="{ 'is-active': activeId === project.id }"
                :aria-pressed="pinned === project.id"
                @mouseenter="preview(project.id)"
                @focus="preview(project.id)"
                @blur="endPreview"
                @click="toggle(project.id)"
              >
                <span class="wb-row-year">{{ pick(project.year, locale) }}</span>
                <span class="wb-row-name">
                  <strong>{{ pick(project.title, locale) }}</strong>
                  <span>{{ pick(project.kind, locale) }}</span>
                </span>
                <span class="wb-row-spec">
                  <span>{{ project.engine }}</span>
                  <span>{{ pick(project.focus, locale) }}</span>
                </span>
                <span class="wb-row-thumb" aria-hidden="true">
                  <img v-if="project.image" :src="project.image" alt="" loading="lazy" />
                </span>
              </button>
            </li>
          </ol>
        </section>
      </div>

      <aside class="wb-sheet" :aria-label="copy.viiFrameAlt">
        <div class="wb-board" :style="{ '--world': active?.world ?? 'transparent' }">
          <ViiPortal variant="a" :active-id="activeId" :label="viiLabel" />
        </div>
        <dl class="wb-notes" aria-live="polite">
          <template v-if="active">
            <div><dt>{{ pick(active.title, locale) }}</dt><dd>{{ pick(active.year, locale) }}</dd></div>
            <div><dt>{{ locale === 'zh' ? '引擎' : 'Engine' }}</dt><dd>{{ active.engine }}</dd></div>
            <div><dt>{{ locale === 'zh' ? '重点' : 'Focus' }}</dt><dd>{{ pick(active.focus, locale) }}</dd></div>
            <div v-if="!active.vii"><dt>VII</dt><dd>{{ copy.noVii }}</dd></div>
          </template>
          <template v-else>
            <div><dt>VII</dt><dd>{{ idleNote }}</dd></div>
          </template>
        </dl>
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
useLabFonts('a')

const { pinned, activeId, active, preview, endPreview, toggle } = useWorldSelection()
const copy = computed(() => v3Copy[props.locale])
const hint = computed(() => props.locale === 'zh'
  ? '指向、Tab 到或点按一个游戏，图纸上会盖起它的建筑。'
  : 'Point at, tab to or tap a game and its building rises on the drawing.')
const idleNote = computed(() => props.locale === 'zh'
  ? '同一个标志，每个世界盖一座不同的建筑。'
  : 'One emblem, a different building for every world.')
const viiLabel = computed(() => active.value?.vii
  ? copy.value.viiAlt(pick(active.value.title, props.locale))
  : copy.value.viiFrameAlt)
</script>

<style scoped>
.wb {
  --graphite: #1d1f22;
  --sheet: #25282c;
  --chalk: #e8e4da;
  --pencil: #8d9097;
  --markup: #5ec2be;
  --gilt: #c9a86a;
  --ease-out: cubic-bezier(0.2, 0.8, 0.3, 1);

  min-height: 100%;
  color: var(--chalk);
  background: var(--graphite);
  font-family: Archivo, "Noto Sans SC", "Microsoft YaHei", sans-serif;
  font-size: 1rem;
  line-height: 1.55;
}
/* The site-wide h1–h3 rule sets Cinzel; headings here follow the direction's own type. */
.wb :is(h1, h2, h3) { font-family: inherit; color: inherit; letter-spacing: inherit; }
.wb :focus-visible { outline: 2px solid var(--markup); outline-offset: 3px; }
.wb a { color: inherit; }

.wb-top {
  max-width: 1360px;
  margin: 0 auto;
  padding: 20px clamp(16px, 4vw, 48px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.wb-brand { display: flex; align-items: baseline; gap: 10px; text-decoration: none; }
.wb-brand strong { font-size: 1.05rem; font-weight: 700; font-variation-settings: "wdth" 112; }
.wb-brand span { color: var(--pencil); font-size: 0.85rem; }
.wb-nav { display: flex; align-items: center; gap: 4px; }
.wb-nav a,
.wb-nav button {
  min-height: 44px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  color: var(--chalk);
  border: 0;
  background: transparent;
  font: inherit;
  font-size: 0.92rem;
  text-decoration: none;
  cursor: pointer;
}
.wb-nav a:hover { color: var(--gilt); }
.wb-nav button { margin-left: 6px; border: 1px solid rgba(141, 144, 151, 0.45); border-radius: 2px; }
.wb-nav button:hover { border-color: var(--markup); }

.wb-desk {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 48px) 96px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(380px, 0.9fr);
  gap: clamp(32px, 5vw, 80px);
}

.wb-hero { padding: clamp(32px, 7vh, 88px) 0 64px; }
.wb-role { margin: 0 0 18px; color: var(--pencil); font-size: 1rem; }
.wb-hero h1 {
  max-width: 15ch;
  margin: 0;
  font-size: clamp(2.45rem, 4.6vw, 3.8rem);
  font-weight: 700;
  font-variation-settings: "wdth" 112;
  line-height: 1.04;
  letter-spacing: -0.015em;
}
.wb[lang="zh-CN"] .wb-hero h1 { max-width: 13em; font-size: clamp(2.1rem, 3.8vw, 3.2rem); line-height: 1.2; letter-spacing: 0; }

/* Annotation: a leader line plus mono text, the only place mono appears outside the sheet. */
.wb-mark {
  margin: 14px 0 0;
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--markup);
  font-family: "IBM Plex Mono", ui-monospace, monospace;
  font-size: 0.78rem;
}
.wb-mark::before { content: ""; width: 28px; height: 1px; background: currentColor; }

.wb-lead { max-width: 34rem; margin: 28px 0 0; color: #cfcbc1; font-size: 1.12rem; }

.wb-industry {
  max-width: 34rem;
  margin-top: 36px;
  padding: 18px 20px;
  border: 1px solid rgba(141, 144, 151, 0.32);
  border-left: 3px solid var(--gilt);
  background: var(--sheet);
}
.wb-industry p { margin: 0; }
.wb-industry-label { color: var(--pencil); font-size: 0.85rem; }
.wb-industry-head { margin-top: 4px !important; font-size: 1.15rem; }
.wb-industry-head strong { font-weight: 700; font-variation-settings: "wdth" 112; }
.wb-industry-meta { color: var(--pencil); font-size: 0.92rem; }
.wb-industry-body { margin-top: 10px !important; color: #cfcbc1; font-size: 0.95rem; }

.wb-actions { margin-top: 32px; display: flex; flex-wrap: wrap; gap: 12px; }
.wb-btn {
  min-height: 48px;
  padding: 0 22px;
  display: inline-flex;
  align-items: center;
  border: 1px solid rgba(232, 228, 218, 0.4);
  border-radius: 2px;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 120ms ease-out, background-color 120ms ease-out;
}
.wb-btn:hover { border-color: var(--chalk); }
.wb-btn--primary { color: var(--graphite) !important; border-color: var(--gilt); background: var(--gilt); }
.wb-btn--primary:hover { background: #dbbd84; }

.wb-games { padding-top: 24px; scroll-margin-top: 80px; }
.wb-games-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 24px; margin-bottom: 18px; }
.wb-games-head h2 { margin: 0; font-size: 1.95rem; font-weight: 700; font-variation-settings: "wdth" 112; }
.wb-games-head p { max-width: 28rem; margin: 0; color: var(--pencil); font-size: 0.92rem; }

.wb-rows { margin: 0; padding: 0; list-style: none; border-bottom: 1px solid rgba(141, 144, 151, 0.28); }
.wb-row {
  width: 100%;
  min-height: 72px;
  padding: 16px 12px 16px 16px;
  display: grid;
  grid-template-columns: 6.5rem minmax(0, 1.3fr) minmax(0, 1fr) 72px;
  align-items: center;
  gap: 20px;
  color: inherit;
  border: 0;
  border-top: 1px solid rgba(141, 144, 151, 0.28);
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease-out, box-shadow 120ms ease-out;
}
.wb-row:hover,
.wb-row.is-active { background: var(--sheet); }
.wb-row.is-active { box-shadow: inset 3px 0 0 var(--gilt); }
.wb-row[aria-pressed="true"] .wb-row-name strong { color: var(--gilt); }
.wb-row-year { color: var(--pencil); font-size: 0.9rem; font-variant-numeric: tabular-nums; }
.wb-row-name { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.wb-row-name strong { font-size: 1.25rem; font-weight: 700; font-variation-settings: "wdth" 108; line-height: 1.2; }
.wb-row-name span { color: var(--pencil); font-size: 0.88rem; }
.wb-row-spec { display: flex; flex-direction: column; gap: 2px; font-size: 0.88rem; }
.wb-row-spec span:first-child { color: var(--chalk); }
.wb-row-spec span:last-child { color: var(--pencil); }
.wb-row-thumb { width: 72px; aspect-ratio: 4 / 3; overflow: hidden; background: rgba(141, 144, 151, 0.12); }
.wb-row-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* The drawing sheet: rulers on two edges, a 24px grid, the VII in the middle. */
.wb-sheet {
  position: sticky;
  top: 82px;
  align-self: start;
  margin-top: clamp(32px, 7vh, 88px);
}
.wb-board {
  --ruler: 16px;
  position: relative;
  padding: calc(var(--ruler) + 28px) 28px 28px calc(var(--ruler) + 28px);
  border: 1px solid rgba(141, 144, 151, 0.3);
  --tick: rgba(141, 144, 151, 0.6);
  background:
    linear-gradient(rgba(141, 144, 151, 0.08) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, rgba(141, 144, 151, 0.08) 1px, transparent 1px) 0 0 / 24px 24px,
    var(--sheet);
  --vii-line: var(--gilt);
  --vii-guide: rgba(94, 194, 190, 0.35);
}
.wb-board::before,
.wb-board::after {
  content: "";
  position: absolute;
  pointer-events: none;
}
.wb-board::before {
  inset: 0 0 auto var(--ruler);
  height: var(--ruler);
  border-bottom: 1px solid rgba(141, 144, 151, 0.4);
  background:
    repeating-linear-gradient(90deg, var(--tick) 0 1px, transparent 1px 12px) left bottom / 100% 35% no-repeat,
    repeating-linear-gradient(90deg, var(--tick) 0 1px, transparent 1px 60px) left bottom / 100% 75% no-repeat;
}
.wb-board::after {
  inset: var(--ruler) auto 0 0;
  width: var(--ruler);
  border-right: 1px solid rgba(141, 144, 151, 0.4);
  background:
    repeating-linear-gradient(180deg, var(--tick) 0 1px, transparent 1px 12px) right top / 35% 100% no-repeat,
    repeating-linear-gradient(180deg, var(--tick) 0 1px, transparent 1px 60px) right top / 75% 100% no-repeat;
}

.wb-notes {
  margin: 0;
  padding: 14px 4px 0;
  display: grid;
  gap: 8px;
  font-family: "IBM Plex Mono", ui-monospace, monospace;
  font-size: 0.8rem;
}
.wb-notes div { display: grid; grid-template-columns: 9.5rem minmax(0, 1fr); gap: 12px; align-items: baseline; }
.wb-notes dt { color: var(--markup); display: flex; align-items: center; gap: 8px; }
.wb-notes dt::before { content: ""; width: 16px; height: 1px; background: currentColor; flex: none; }
.wb-notes dd { margin: 0; color: #cfcbc1; }

@media (max-width: 1040px) {
  .wb-desk { grid-template-columns: minmax(0, 1fr) minmax(300px, 0.8fr); }
  .wb-row { grid-template-columns: 5rem minmax(0, 1fr) 64px; }
  .wb-row-spec { display: none; }
  .wb-row-thumb { width: 64px; }
}

@media (max-width: 760px) {
  .wb-top { padding-top: 14px; padding-bottom: 14px; }
  .wb-brand span { display: none; }
  .wb-nav a:first-child { display: none; }
  .wb-nav a, .wb-nav button { padding: 0 10px; }
  .wb-desk { display: flex; flex-direction: column; gap: 0; padding-bottom: 64px; }
  .wb-main { display: contents; }
  .wb-hero { order: 1; padding: 20px 0 32px; }
  .wb-lead { font-size: 1.02rem; }
  /* On phones the sheet sticks under the lab toolbar so tapping rows below still shows the change. */
  .wb-sheet { order: 2; align-self: stretch; top: 66px; z-index: 2; margin: 0 -16px; padding: 10px 16px; background: var(--graphite); }
  .wb-board { --ruler: 10px; padding: calc(var(--ruler) + 10px) 12px 10px calc(var(--ruler) + 12px); }
  .wb-board :deep(.vii) { max-width: 300px; margin: 0 auto; }
  .wb-notes { padding-top: 8px; font-size: 0.74rem; }
  .wb-notes div { grid-template-columns: 6.5rem minmax(0, 1fr); }
  .wb-notes div:nth-child(n + 3) { display: none; }
  .wb-games { order: 3; padding-top: 28px; }
  .wb-row { grid-template-columns: minmax(0, 1fr) 64px; gap: 14px; padding-left: 12px; }
  .wb-row-year { grid-column: 1 / -1; font-size: 0.82rem; margin-bottom: -10px; }
}

@media (prefers-reduced-motion: reduce) {
  .wb-row, .wb-btn { transition: none; }
}
</style>
