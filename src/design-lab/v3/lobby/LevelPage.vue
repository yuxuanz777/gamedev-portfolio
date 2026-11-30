<template>
  <div class="lp" :class="`lp--${project.id}`" :style="themeVars">
    <header class="lp-bar">
      <button type="button" class="lp-back" @click="emit('back')">
        <kbd>Esc</kbd> {{ t.back }}
      </button>
      <p class="lp-bar-title"><span class="lp-code">{{ project.level }}</span> {{ L(project.title, locale) }}</p>
      <p v-if="isDemo" class="lp-progress" :aria-label="t.progress(readCount, sections.length)">
        <span
          v-for="section in sections"
          :key="section.id"
          class="lp-pip"
          :class="{ 'is-read': read.has(section.id) }"
        ></span>
        <span class="lp-progress-text">{{ t.progress(readCount, sections.length) }}</span>
      </p>
    </header>

    <section class="lp-hero" :class="{ 'is-scaffold': project.status === 'in-development' && !project.vii }">
      <img v-if="project.image" :src="project.image" alt="" class="lp-hero-img" />
      <div class="lp-hero-copy">
        <h1 ref="titleEl" tabindex="-1">{{ L(project.title, locale) }}</h1>
        <p class="lp-kind">{{ L(project.kind, locale) }}</p>
        <p class="lp-meta">{{ L(project.year, locale) }}<span aria-hidden="true">／</span>{{ project.engine }}</p>
      </div>
    </section>

    <div class="lp-body">
      <main class="lp-main">
        <template v-if="isDemo">
          <section v-for="section in sections" :key="section.id" class="lp-section" :data-section="section.id">
            <h2>{{ L(section.title, locale) }}</h2>
            <p>{{ L(section.body, locale) }}</p>
            <span class="lp-sentinel" :data-section="section.id" aria-hidden="true"></span>
          </section>

          <section class="lp-section">
            <h2>{{ t.video }}</h2>
            <div class="lp-video">
              <iframe
                v-if="videoOn"
                :src="`https://www.youtube-nocookie.com/embed/${rtaResult.video}?autoplay=1`"
                :title="t.video"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowfullscreen
              ></iframe>
              <button v-else type="button" class="lp-video-play" @click="videoOn = true">
                <img :src="project.image" alt="" />
                <span>▶ {{ t.playVideo }}</span>
              </button>
            </div>
          </section>

          <section ref="resultEl" class="lp-result" data-debug="result" aria-labelledby="lp-result-title">
            <h2 id="lp-result-title">{{ t.result }}</h2>
            <h3>{{ t.resultBadges }}</h3>
            <ul class="lp-badges">
              <li v-for="badge in levelBadges" :key="badge.id" :class="{ 'is-earned': earned.includes(badge.id) }">
                <span class="lp-glyph">{{ earned.includes(badge.id) ? badge.glyph : '?' }}</span>
                <span>{{ L(badge.name, locale) }}</span>
              </li>
            </ul>
            <dl class="lp-facts">
              <div><dt>{{ t.period }}</dt><dd>{{ L(rtaResult.period, locale) }}</dd></div>
              <div><dt>{{ t.role }}</dt><dd>{{ L(rtaResult.role, locale) }}</dd></div>
              <div><dt>{{ t.engine }}</dt><dd>{{ rtaResult.engine }}</dd></div>
            </dl>
            <div class="lp-actions">
              <button v-if="nextId" type="button" class="lp-btn lp-btn--primary" @click="emit('next', nextId)">{{ t.next }}</button>
              <button type="button" class="lp-btn" @click="emit('back')">{{ t.back }}</button>
            </div>
          </section>
        </template>

        <template v-else>
          <section class="lp-section" :data-debug="project.vii ? '' : 'construction'">
            <p>{{ L(project.blurb, locale) }}</p>
            <p class="lp-placeholder">{{ project.vii ? t.placeholder : t.construction }}</p>
            <h2>{{ t.willDrop }}</h2>
            <ul class="lp-badges">
              <li v-for="badge in levelBadges" :key="badge.id" :class="{ 'is-earned': earned.includes(badge.id) }">
                <span class="lp-glyph">{{ earned.includes(badge.id) ? badge.glyph : '?' }}</span>
                <span>{{ L(badge.name, locale) }}</span>
              </li>
            </ul>
            <div class="lp-actions">
              <button v-if="nextId" type="button" class="lp-btn lp-btn--primary" @click="emit('next', nextId)">{{ t.next }}</button>
              <button type="button" class="lp-btn" @click="emit('back')">{{ t.back }}</button>
            </div>
          </section>
        </template>
      </main>

      <aside v-if="isDemo" class="lp-pickups" data-debug="pickups" :aria-label="t.pickups">
        <p class="lp-pickups-title">{{ t.pickups }} {{ levelEarned }}/{{ levelBadges.length }}</p>
        <ol>
          <li
            v-for="badge in levelBadges"
            :key="badge.id"
            :class="{ 'is-earned': earned.includes(badge.id), 'is-fresh': fresh === badge.id && !fast }"
          >
            <span class="lp-glyph">{{ earned.includes(badge.id) ? badge.glyph : '?' }}</span>
            <span class="lp-pickup-name">{{ L(badge.name, locale) }}</span>
          </li>
        </ol>
      </aside>
    </div>

    <p class="lp-toast" role="status" :class="{ 'is-on': Boolean(toast) }">
      <template v-if="toast"><span class="lp-glyph">{{ toast.glyph }}</span> {{ t.pickupNew }}：{{ L(toast.name, locale) }}</template>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useSound } from '@/audio/sfx'
import { v3Projects, type WorldId } from '../content'
import { badges, badgesOf, L, lobbyText, rtaResult, rtaSections, stageThemes, type Badge, type Loc } from './data'

const props = defineProps<{ levelId: WorldId; locale: Loc; earned: string[]; fast: boolean }>()
const emit = defineEmits<{ back: []; next: [id: WorldId]; award: [id: string]; clear: [] }>()
const { playSfx } = useSound()

const t = computed(() => lobbyText[props.locale])
const project = computed(() => v3Projects.find((p) => p.id === props.levelId)!)
const isDemo = computed(() => props.levelId === 'rta')
const sections = rtaSections
const levelBadges = computed(() => badgesOf(props.levelId))
const levelEarned = computed(() => levelBadges.value.filter((b) => props.earned.includes(b.id)).length)
const order: WorldId[] = ['rta', 'shimmer', 'steam', 'magnetwin']
const nextId = computed(() => order[order.indexOf(props.levelId) + 1] ?? null)
const themeVars = computed(() => {
  const theme = stageThemes[props.levelId]
  return { '--lp-top': theme.top, '--lp-bottom': theme.bottom, '--lp-light': theme.light, '--lp-accent': theme.accent }
})

const titleEl = ref<HTMLElement | null>(null)
const resultEl = ref<HTMLElement | null>(null)
const videoOn = ref(false)
const read = reactive(new Set<string>())
const readCount = computed(() => read.size)
const fresh = ref<string | null>(null)
const toast = ref<Badge | null>(null)
let toastTimer = 0
let freshTimer = 0
const dwell = new Map<string, number>()
let observer: IntersectionObserver | null = null

/** One badge per section at most. They queue in the pickup bar; nothing blocks the text. */
function markRead(sectionId: string) {
  if (read.has(sectionId)) return
  read.add(sectionId)
  const badgeId = sections.find((s) => s.id === sectionId)?.badge
  if (!badgeId || props.earned.includes(badgeId)) return
  emit('award', badgeId)
  playSfx('enable')
  const badge = badges.find((b) => b.id === badgeId) ?? null
  fresh.value = badgeId
  toast.value = badge
  window.clearTimeout(toastTimer)
  window.clearTimeout(freshTimer)
  toastTimer = window.setTimeout(() => { toast.value = null }, 3800)
  freshTimer = window.setTimeout(() => { fresh.value = null }, 1200)
}

onMounted(async () => {
  window.scrollTo({ top: 0 })
  await nextTick()
  titleEl.value?.focus({ preventScroll: true })
  if (!isDemo.value) return
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const target = entry.target as HTMLElement
      if (target === resultEl.value) {
        if (entry.isIntersecting) emit('clear')
        continue
      }
      const id = target.dataset.section!
      if (entry.isIntersecting) {
        // "Read" = the end of the section stayed on screen for a moment…
        dwell.set(id, window.setTimeout(() => markRead(id), props.fast ? 0 : 900))
      } else {
        window.clearTimeout(dwell.get(id))
        // …or the reader scrolled past it.
        if (entry.boundingClientRect.top < 0) markRead(id)
      }
    }
  }, { rootMargin: '0px 0px -12% 0px' })
  document.querySelectorAll('.lp-sentinel').forEach((el) => observer!.observe(el))
  if (resultEl.value) observer.observe(resultEl.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  dwell.forEach((timer) => window.clearTimeout(timer))
  window.clearTimeout(toastTimer)
  window.clearTimeout(freshTimer)
})
</script>

<style scoped>
.lp {
  min-height: calc(100svh - 66px);
  color: var(--moon);
  background: linear-gradient(var(--lp-top), var(--dusk) 70vh);
}

.lp-bar {
  position: sticky;
  top: 66px;
  z-index: 5;
  padding: 10px clamp(16px, 4vw, 48px);
  display: flex;
  align-items: center;
  gap: 18px;
  border-bottom: 2px solid rgba(156, 162, 194, 0.2);
  background: color-mix(in srgb, var(--lp-top) 88%, transparent);
  backdrop-filter: blur(8px);
}
.lp-bar p { margin: 0; }
.lp-back {
  min-height: 44px;
  padding: 0 14px 0 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: transparent;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.lp-back:hover { border-color: var(--cursor); }
kbd {
  padding: 1px 6px;
  border: 1px solid var(--haze);
  border-bottom-width: 3px;
  border-radius: 3px;
  font-family: "Pixelify Sans", "Chakra Petch", monospace;
  font-size: 0.78rem;
}
.lp-bar-title { font-weight: 700; }
.lp-code { color: var(--cursor); font-family: "Pixelify Sans", "Chakra Petch", monospace; }
.lp-progress { margin-left: auto !important; display: flex; align-items: center; gap: 6px; }
.lp-pip { width: 12px; height: 12px; border: 2px solid var(--haze); }
.lp-pip.is-read { border-color: var(--lp-light); background: var(--lp-light); }
.lp-progress-text { margin-left: 6px; color: var(--haze); font-size: 0.85rem; }

.lp-hero { position: relative; max-width: 1240px; margin: 0 auto; padding: 28px clamp(16px, 4vw, 48px) 0; }
.lp-hero-img { display: block; width: 100%; max-height: 46svh; object-fit: cover; border: 2px solid rgba(156, 162, 194, 0.25); }
.lp-hero-copy { padding-top: 20px; }
.lp-hero h1 { margin: 0; font-size: clamp(2rem, 4vw, 3.2rem); font-weight: 700; line-height: 1.1; }
.lp-hero h1:focus { outline: none; }
.lp-kind { margin: 6px 0 0; color: var(--haze); font-size: 1.05rem; }
.lp-meta { margin: 4px 0 0; color: var(--lp-light); font-size: 0.95rem; }
.lp-meta span { margin: 0 6px; color: var(--haze); }
.lp-hero.is-scaffold .lp-hero-copy {
  padding: 28px;
  border: 2px dashed rgba(232, 232, 232, 0.45);
  background:
    repeating-linear-gradient(-45deg, rgba(216, 68, 58, 0.5) 0 12px, transparent 12px 24px) top / 100% 10px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 28px 28px,
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 28px 28px;
}

.lp-body {
  max-width: 1240px;
  margin: 0 auto;
  padding: 12px clamp(16px, 4vw, 48px) 96px;
  display: grid;
  grid-template-columns: minmax(0, 44rem) minmax(200px, 240px);
  justify-content: space-between;
  gap: 48px;
}
.lp-section { position: relative; padding: 36px 0 8px; }
.lp-section h2 { margin: 0 0 10px; font-size: 1.6rem; font-weight: 700; line-height: 1.2; }
.lp-section p { margin: 0; font-size: 1.08rem; line-height: 1.7; }
.lp-sentinel { position: absolute; left: 0; bottom: 0; width: 1px; height: 1px; }
.lp-placeholder { margin-top: 16px !important; padding: 12px 14px; color: var(--haze); border-left: 3px solid var(--lp-light); background: rgba(35, 41, 70, 0.6); }

.lp-video { aspect-ratio: 16 / 9; border: 2px solid rgba(156, 162, 194, 0.25); background: #000; }
.lp-video iframe { width: 100%; height: 100%; border: 0; display: block; }
.lp-video-play { position: relative; width: 100%; height: 100%; padding: 0; border: 0; background: #000; cursor: pointer; }
.lp-video-play img { width: 100%; height: 100%; object-fit: cover; opacity: 0.6; }
.lp-video-play span {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 10px 18px;
  color: var(--dusk);
  background: var(--cursor);
  font: inherit;
  font-weight: 700;
}

.lp-badges { margin: 10px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.lp-badges li { display: flex; align-items: center; gap: 10px; color: var(--haze); }
.lp-badges li.is-earned { color: var(--moon); }
.lp-glyph {
  flex: none;
  width: 44px;
  height: 44px;
  display: inline-grid;
  place-items: center;
  color: var(--haze);
  border: 2px solid var(--lock);
  background: rgba(23, 27, 48, 0.8);
  font-family: "Pixelify Sans", "Chakra Petch", monospace;
  font-size: 0.82rem;
  font-weight: 600;
  clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px);
}
.is-earned .lp-glyph { color: var(--dusk); border-color: var(--lp-light); background: var(--lp-light); }

.lp-result {
  margin-top: 56px;
  padding: 28px;
  border: 2px solid var(--lp-light);
  background: rgba(23, 27, 48, 0.85);
  box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.35);
}
.lp-result h2 { margin: 0; font-size: 1.9rem; font-weight: 700; }
.lp-result h3 { margin: 18px 0 0; color: var(--haze); font-size: 0.95rem; font-weight: 500; }
.lp-facts { margin: 22px 0 0; display: grid; gap: 8px; }
.lp-facts div { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 12px; }
.lp-facts dt { color: var(--haze); }
.lp-facts dd { margin: 0; }
.lp-actions { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px; }
.lp-btn {
  min-height: 46px;
  padding: 0 22px;
  color: var(--moon);
  border: 2px solid var(--lock);
  background: transparent;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.lp-btn:hover { border-color: var(--haze); }
.lp-btn--primary { color: var(--dusk); border-color: var(--cursor); background: var(--cursor); }
.lp-btn--primary:hover { background: #ffdb6e; }

/* Pickup bar: outside the reading column, sticky beside it. */
.lp-pickups { position: sticky; top: 150px; align-self: start; margin-top: 36px; }
.lp-pickups-title { margin: 0 0 10px; color: var(--haze); font-size: 0.9rem; }
.lp-pickups ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
.lp-pickups li { display: flex; align-items: center; gap: 10px; color: var(--haze); font-size: 0.9rem; line-height: 1.3; }
.lp-pickups li.is-earned { color: var(--moon); }
.lp-pickups li.is-fresh .lp-glyph { animation: lp-drop 480ms steps(6, end) both; }
@keyframes lp-drop {
  0% { transform: translateX(40px); opacity: 0; }
  50% { transform: translateX(0) scale(1.25); opacity: 1; }
  100% { transform: none; }
}

.lp-toast {
  position: fixed;
  left: 50%;
  bottom: 18px;
  z-index: 40;
  margin: 0;
  padding: 8px 14px 8px 8px;
  display: none;
  align-items: center;
  gap: 10px;
  transform: translateX(-50%);
  color: var(--moon);
  border: 2px solid var(--lp-light);
  background: var(--slab);
}
.lp-toast .lp-glyph { width: 32px; height: 32px; color: var(--dusk); border-color: var(--lp-light); background: var(--lp-light); }

@media (max-width: 900px) {
  .lp-body { grid-template-columns: minmax(0, 1fr); }
  .lp-pickups { display: none; }
  .lp-toast.is-on { display: inline-flex; }
  .lp-progress-text { display: none; }
}
@media (max-width: 520px) {
  .lp-bar { gap: 10px; }
  .lp-bar-title { display: none; }
  .lp-result { padding: 20px; }
  .lp-facts div { grid-template-columns: 1fr; gap: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .lp-pickups li.is-fresh .lp-glyph { animation: none; }
}
</style>
