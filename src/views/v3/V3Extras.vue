<template>
  <div class="ex" :class="`is-${kind}`" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <!-- Side quests (board + one page per quest) and the co-op raid: off the main route, in the lobby's own skin. -->
    <header class="ex-bar">
      <button type="button" class="ex-back" @click="back"><kbd>Esc</kbd> <span>{{ kind === 'quest' ? L(sq.back, locale) : t.back }}</span></button>
      <p class="ex-bar-title">
        <span v-if="kind === 'coop'" class="ex-hidden-tag">{{ L(lc.coopWorld, locale) }}</span>
        {{ kind === 'coop' ? L(lc.coopName, locale) : L(sq.board, locale) }}
      </p>
    </header>

    <main class="ex-main">
      <!-- One quest. -->
      <article v-if="kind === 'quest'" class="ex-quest">
        <template v-if="quest">
          <p class="ex-meta">{{ L(quest.date, locale) }} · {{ quest.tags.join(' / ') }}</p>
          <h1 ref="titleEl" tabindex="-1">{{ L(quest.name, locale) }}</h1>
          <figure class="ex-photo ex-photo--hero" :class="{ 'is-icon': !quest.pin.src }" :style="{ '--tilt': '-1.2deg' }">
            <span class="ex-tape" aria-hidden="true"></span>
            <img v-if="quest.pin.src" :src="quest.pin.src" :alt="L(quest.pin.alt, locale)" />
            <span v-else class="ex-ph" :style="{ '--ph': quest.colour }" role="img" :aria-label="L(quest.pin.alt, locale)">
                <svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                  <template v-if="quest.pin.icon === 'medal'">
                    <path d="M4 1h3v6H4z" fill="#c8452f" /><path d="M9 1h3v6H9z" fill="#2f5fa8" />
                    <path d="M5 7h6v1h1v5h-1v1H5v-1H4V8h1z" fill="#7a5418" /><path d="M5 8h6v5H5z" fill="#f4cb52" />
                    <path d="M7 9h2v1h1v1H9v1H7v-1H6v-1h1z" fill="#b8862a" /><path d="M5 8h2v1H5z" fill="#fff1b8" />
                  </template>
                  <template v-else>
                    <path d="M3 1h8l3 3v11H3z" fill="#4a3a22" /><path d="M4 2h6v3h3v9H4z" fill="#f6f1e4" /><path d="M11 2l2 2h-2z" fill="#c9bd9c" />
                    <path d="M5 6h7v1H5zM5 8h7v1H5zM5 10h7v1H5zM5 12h4v1H5z" fill="#6b5233" />
                  </template>
                </svg>
              </span>
          </figure>
          <template v-for="(b, i) in quest.blocks" :key="i">
            <p v-if="b.kind === 'text'" class="ex-p"><strong v-if="b.lead">{{ L(b.lead, locale) }}</strong>{{ locale === 'en' && b.lead ? ' ' : '' }}{{ L(b.text, locale) }}</p>
            <section v-else-if="b.kind === 'list'" class="ex-list">
              <h2>{{ L(b.title, locale) }}</h2>
              <ul><li v-for="(it, k) in b.items" :key="k">{{ L(it, locale) }}</li></ul>
            </section>
            <section v-else-if="b.kind === 'youtube'" class="ex-media">
              <p v-if="b.before" class="ex-p">{{ L(b.before, locale) }}{{ locale === 'en' ? ' ' : '' }}<a :href="b.link!.url" target="_blank" rel="noopener">{{ L(b.link!.label, locale) }} ↗</a>{{ locale === 'zh' ? '。' : '.' }}</p>
              <!-- The poster is a local picture, so the box never shows empty; YouTube loads only on click. -->
              <div class="ex-yt">
                <iframe
                  v-if="playing === b.id"
                  :src="`https://www.youtube-nocookie.com/embed/${b.id}?autoplay=1&rel=0`"
                  :title="L(b.title, locale)"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowfullscreen
                ></iframe>
                <button v-else type="button" class="ex-yt-poster" :aria-label="`${L(sq.play, locale)}: ${L(b.title, locale)}`" @click="playing = b.id">
                  <img :src="b.poster" alt="" />
                  <span class="ex-play" aria-hidden="true">▶</span>
                  <span class="ex-yt-cap">{{ L(b.title, locale) }} · YouTube</span>
                </button>
              </div>
            </section>
            <figure v-else-if="b.kind === 'video'" class="ex-media ex-video">
              <video controls preload="metadata" :poster="b.poster" :src="b.src" :aria-label="L(b.alt, locale)"></video>
            </figure>
            <div v-else-if="b.kind === 'images'" class="ex-shots">
              <figure v-for="img in b.items" :key="img.src" class="ex-photo">
                <img :src="img.src" :alt="L(img.alt, locale)" :width="img.w" :height="img.h" loading="lazy" />
                <figcaption>{{ L(img.alt, locale) }}</figcaption>
              </figure>
            </div>
            <aside v-else-if="b.kind === 'notice'" class="ex-notice">
              <p v-if="L(b.text, locale)">{{ L(b.text, locale) }}</p>
              <p v-if="b.links" class="ex-links"><a v-for="l in b.links" :key="l.url" :href="l.url" target="_blank" rel="noopener">{{ L(l.label, locale) }} ↗</a></p>
            </aside>
          </template>
        </template>
        <p v-else class="ex-lead">{{ L(sq.notFound, locale) }}</p>
      </article>

      <template v-else>
        <h1 ref="titleEl" tabindex="-1">
          <svg v-if="kind === 'side'" class="ex-icon" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 3h16v10H2z" fill="#8a5a2b" /><path d="M3 4h14v8H3z" fill="#e9dcb8" /><path d="M5 6h6v1H5zM5 8h8v1H5zM5 10h5v1H5z" fill="#6b4520" /><path d="M5 13h2v7H5zM13 13h2v7h-2z" fill="#6b4520" /></svg>
          <svg v-else class="ex-icon" viewBox="0 0 22 12" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h3v3H3zM9.5 0h3v3h-3zM16 0h3v3h-3zM2 4h5v8H2zM8.5 4h5v8h-5zM15 4h5v8h-5z" fill="#a98bff" /></svg>
          <span>{{ kind === 'side' ? L(sq.board, locale) : L(lc.coopName, locale) }}</span>
        </h1>
        <p class="ex-lead">{{ kind === 'side' ? L(sq.boardLead, locale) : L(lc.coopText, locale) }}</p>

        <!-- Side quests: a photo pinned above each note; the note opens the quest. -->
        <ul v-if="kind === 'side'" class="ex-board">
          <li v-for="(q, i) in sideQuests" :key="q.id" class="ex-pinned" :style="{ '--tilt': ['-1.5deg', '1deg', '-0.6deg', '1.3deg'][i % 4] }">
            <router-link class="ex-note-link" :to="`/side-quests/${q.id}`" :aria-label="`${L(q.name, locale)} · ${L(sq.open, locale)}`">
              <figure class="ex-photo">
                <span class="ex-pin" aria-hidden="true"></span>
                <img v-if="q.pin.src" :src="q.pin.src" :alt="L(q.pin.alt, locale)" loading="lazy" />
                <span v-else class="ex-ph" :style="{ '--ph': q.colour }" role="img" :aria-label="L(q.pin.alt, locale)">
                  <svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                    <template v-if="q.pin.icon === 'medal'">
                      <path d="M4 1h3v6H4z" fill="#c8452f" /><path d="M9 1h3v6H9z" fill="#2f5fa8" />
                      <path d="M5 7h6v1h1v5h-1v1H5v-1H4V8h1z" fill="#7a5418" /><path d="M5 8h6v5H5z" fill="#f4cb52" />
                      <path d="M7 9h2v1h1v1H9v1H7v-1H6v-1h1z" fill="#b8862a" /><path d="M5 8h2v1H5z" fill="#fff1b8" />
                    </template>
                    <template v-else>
                      <path d="M3 1h8l3 3v11H3z" fill="#4a3a22" /><path d="M4 2h6v3h3v9H4z" fill="#f6f1e4" /><path d="M11 2l2 2h-2z" fill="#c9bd9c" />
                      <path d="M5 6h7v1H5zM5 8h7v1H5zM5 10h7v1H5zM5 12h4v1H5z" fill="#6b5233" />
                    </template>
                  </svg>
                </span>
              </figure>
              <div class="ex-note">
                <h2>{{ L(q.name, locale) }}</h2>
                <p class="ex-meta">{{ L(q.date, locale) }} · {{ q.tags.join(' / ') }}</p>
                <p>{{ L(q.blurb, locale) }}</p>
                <span class="ex-open">{{ L(sq.open, locale) }} →</span>
              </div>
            </router-link>
          </li>
        </ul>

        <!-- Co-op raids: team projects, the public facts only. -->
        <ul v-else class="ex-raids">
          <li v-for="r in raids" :key="r.id" class="ex-raid">
            <h2>{{ L(r.name, locale) }}</h2>
            <p class="ex-meta">{{ L(r.tag, locale) }} · {{ L(r.date, locale) }}</p>
            <dl>
              <div><dt>{{ L(ui.party, locale) }}</dt><dd>{{ L(r.party, locale) }}</dd></div>
              <div><dt>{{ L(ui.role, locale) }}</dt><dd>{{ L(r.role, locale) }}</dd></div>
            </dl>
            <p class="ex-sealed">{{ L(r.text, locale) }}</p>
          </li>
        </ul>
      </template>
    </main>
    <component :is="DebugOverlay" v-if="DebugOverlay && debugOn" :locale="locale" :show-clear-all="false" />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { L } from '@/data/v3/caseStudies'
import { ui as lobbyUi } from '@/data/v3/copy'
import { raids, ui } from '@/data/v3/lobbyExtras'
import { lc } from '@/data/v3/lobbyCopy'
import { questOf, sideQuests, sq } from '@/data/v3/sideQuests'
import { useV3Fonts } from '@/v3/input'
import { endSeq, revealIfPending } from '@/v3/wipe'
import { useProgress } from '@/v3/progress'

const route = useRoute()
const router = useRouter()
const { locale: siteLocale } = useI18n()
useV3Fonts()
const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const t = computed(() => lobbyUi[locale.value])
const kind = computed(() => (route.meta.extras === 'coop' ? 'coop' : route.meta.extras === 'quest' ? 'quest' : 'side'))
const quest = computed(() => (kind.value === 'quest' ? questOf(String(route.params.qid)) : undefined))
const playing = ref('')
const titleEl = ref<HTMLElement | null>(null)

function back() {
  if (kind.value === 'quest') void router.push('/side-quests')
  else void router.push({ path: '/', query: { world: kind.value === 'coop' ? 'coop' : 'board' } })
}
const { debugOn } = useProgress()
/**
 * The debug view exists only while developing (dev server and editor mode). In a build this is `null` and the
 * component, its notes and its import are dropped from the bundle (P13b).
 */
const DebugOverlay = import.meta.env.DEV ? defineAsyncComponent(() => import('@/components/v3/DebugOverlay.vue')) : null
function onKey(event: KeyboardEvent) {
  if (import.meta.env.DEV && event.key === '`') debugOn.value = !debugOn.value
  else if (event.key === 'Escape') back()
}
async function focusTitle() {
  window.scrollTo({ top: 0 })
  playing.value = ''
  await nextTick()
  titleEl.value?.focus({ preventScroll: true })
}
watch(() => route.fullPath, () => { void focusTitle() })
onMounted(async () => {
  window.addEventListener('keydown', onKey)
  await focusTitle()
  await revealIfPending()
  endSeq()
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.ex {
  --dusk: #171b30;
  --slab: #232946;
  --moon: #f1eee4;
  --haze: #9ca2c2;
  --cursor: #f4cb52;
  --lock: #4b5276;
  --raid: #a98bff;
  min-height: 100vh;
  color: var(--moon);
  background:
    linear-gradient(rgba(156, 162, 194, 0.05) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, rgba(156, 162, 194, 0.05) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(#141830, #1d2240);
  font-family: "Chakra Petch", "Noto Sans SC", "Microsoft YaHei", sans-serif;
}
.ex :is(h1, h2, h3) { font-family: inherit; color: inherit; letter-spacing: normal; font-variant: normal; text-transform: none; }
.ex.is-coop { background: radial-gradient(ellipse 70% 50% at 50% 0, rgba(143, 107, 216, 0.25), transparent 70%), linear-gradient(#150f28, #1d1540); }
.ex p { margin: 0; }
.ex :focus-visible { outline: 2px solid var(--cursor); outline-offset: 3px; }
.ex-bar { position: sticky; top: 0; z-index: 5; padding: 10px clamp(16px, 4vw, 48px); display: flex; align-items: center; gap: 16px; border-bottom: 1px solid var(--lock); background: rgba(23, 27, 48, 0.92); }
.ex-back { min-height: 44px; padding: 0 14px 0 8px; display: inline-flex; align-items: center; gap: 8px; color: var(--moon); border: 2px solid var(--lock); background: transparent; font: inherit; font-weight: 600; cursor: pointer; }
.ex-back:hover { border-color: var(--haze); }
.ex-back kbd { padding: 0 5px; border: 1px solid currentColor; border-bottom-width: 3px; font-size: 0.8rem; }
.ex-bar-title { display: flex; align-items: center; gap: 10px; color: var(--haze); }
.ex-hidden-tag { padding: 1px 8px; color: #1b1233; background: var(--raid); font-size: 0.8rem; font-weight: 800; }
.ex-main { max-width: min(92vw, 75rem); margin: 0 auto; padding: 40px clamp(16px, 4vw, 48px) 96px; }
.ex h1 { margin: 0; display: flex; align-items: center; gap: 14px; font-size: clamp(1.9rem, 4vw, 2.8rem); line-height: 1.15; }
.ex h1:focus { outline: none; }
.ex-icon { width: 48px; height: 48px; image-rendering: pixelated; }
.ex.is-coop .ex-icon { width: 64px; height: 36px; }
.ex-lead { max-width: 44rem; margin-top: 10px !important; color: var(--haze); line-height: 1.6; }
.ex-meta { color: var(--haze); font-size: 0.85rem; }

/* The board: photos pinned above paper notes on brown wood. */
.ex-board { margin: 32px 0 0; padding: 34px 24px 28px; list-style: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 26px 22px; background: repeating-linear-gradient(0deg, #5a3d22 0 22px, #4f351d 22px 24px); box-shadow: inset 0 0 0 6px #3d2914, inset 0 0 0 9px #8a5a2b, 6px 6px 0 rgba(0, 0, 0, 0.35); }
.ex-pinned { transform: rotate(var(--tilt)); transition: transform 160ms steps(3, end); }
.ex-pinned:hover, .ex-pinned:focus-within { transform: rotate(0) translateY(-3px); }
.ex-note-link { display: grid; color: inherit; text-decoration: none; }
.ex-photo { position: relative; margin: 0; padding: 8px 8px 10px; background: #f6f1e4; box-shadow: 3px 4px 0 rgba(0, 0, 0, 0.4); }
.ex-photo img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; display: block; background: #222; }
/* P15: a note with no photo shows a pixel icon on its own colour instead. */
.ex-ph { width: 100%; aspect-ratio: 16 / 10; display: grid; place-items: center; background: repeating-linear-gradient(135deg, var(--ph) 0 10px, color-mix(in srgb, var(--ph) 86%, #000) 10px 20px); }
.ex-ph svg { width: 34%; height: auto; image-rendering: pixelated; filter: drop-shadow(3px 3px 0 rgba(0, 0, 0, 0.35)); }
.ex-pin { position: absolute; left: 50%; top: -7px; z-index: 1; width: 14px; height: 14px; transform: translateX(-50%); background: #c8452f; box-shadow: inset -3px -3px 0 rgba(0, 0, 0, 0.3), 2px 2px 0 rgba(0, 0, 0, 0.3); }
.ex-note { position: relative; margin: -4px 10px 0; padding: 14px 14px 12px; display: grid; gap: 6px; color: #2b1d0e; background: #e9dcb8; box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.35); }
.ex-note h2 { margin: 0; font-size: 1.3rem; line-height: 1.25; }
.ex-note .ex-meta { color: #6b5233; }
.ex-note > p:not(.ex-meta) { line-height: 1.55; font-size: 0.92rem; }
.ex-open { justify-self: start; margin-top: 2px; padding: 2px 8px; color: #e9dcb8; background: #6b2a10; font-size: 0.85rem; font-weight: 700; }

/* One quest. */
.ex-quest { max-width: 46rem; margin: 0 auto; display: grid; gap: 18px; }
.ex-quest .ex-meta { order: -1; }
.ex-photo--hero { justify-self: start; width: min(560px, 100%); transform: rotate(var(--tilt)); }
.ex-photo--hero.is-icon { width: min(340px, 100%); }
.ex-tape { position: absolute; left: 50%; top: -10px; width: 90px; height: 20px; transform: translateX(-50%) rotate(2deg); background: rgba(233, 220, 184, 0.75); }
.ex-p { line-height: 1.75; font-size: 1.02rem; }
.ex-p strong { color: var(--cursor); }
.ex-p a, .ex-links a { color: var(--cursor); font-weight: 700; }
.ex-list h2 { margin: 0 0 8px; color: var(--cursor); font-size: 1.25rem; }
.ex-list ul { margin: 0; padding-left: 1.3em; display: grid; gap: 6px; line-height: 1.6; }
.ex-list li::marker { color: var(--cursor); }
.ex-media { margin: 0; display: grid; gap: 10px; }
.ex-yt { position: relative; aspect-ratio: 16 / 9; border: 3px solid var(--lock); background: #000; }
.ex-yt iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.ex-yt-poster { position: absolute; inset: 0; padding: 0; border: 0; background: #000; cursor: pointer; }
.ex-yt-poster img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0.8; }
.ex-play { position: absolute; left: 50%; top: 50%; width: 76px; height: 54px; display: grid; place-items: center; transform: translate(-50%, -50%); color: #fff; background: #c8302a; font-size: 1.4rem; clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px); }
.ex-yt-poster:hover .ex-play { background: #ff3b30; }
.ex-yt-cap { position: absolute; left: 0; bottom: 0; padding: 6px 10px; color: #fff; background: rgba(0, 0, 0, 0.7); font-size: 0.85rem; }
.ex-video video { width: 100%; display: block; border: 3px solid var(--lock); background: #000; }
.ex-shots { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }
.ex-shots img { aspect-ratio: auto; height: auto; object-fit: contain; }
.ex-shots figcaption { margin-top: 6px; color: #4a3a22; font-size: 0.82rem; }
.ex-notice { padding: 12px 16px; display: grid; gap: 8px; border: 2px dashed var(--lock); background: rgba(35, 41, 70, 0.6); line-height: 1.6; }
.ex-links { display: flex; flex-wrap: wrap; gap: 8px 18px; }

/* Co-op raids. */
.ex-raids { margin: 28px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.ex-raid { padding: 20px; display: grid; gap: 10px; align-content: start; border: 2px solid #5b3fa8; background: rgba(27, 18, 51, 0.85); box-shadow: inset 0 0 0 2px rgba(169, 139, 255, 0.25), 0 0 24px rgba(169, 139, 255, 0.18); }
.ex-raid h2 { margin: 0; font-size: 1.35rem; }
.ex-raid dl { margin: 0; display: flex; flex-wrap: wrap; gap: 4px 24px; }
.ex-raid dt { color: var(--raid); font-size: 0.8rem; }
.ex-raid dd { margin: 0; }
.ex-sealed { padding: 8px 12px; color: var(--haze); border: 1px dashed #5b3fa8; }

@media (max-width: 1280px) {
  .ex-board { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .ex-board { grid-template-columns: minmax(0, 1fr); padding: 26px 16px 20px; }
  .ex-raids { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .ex-pinned { transition: none; }
}
</style>
