<template>
  <header ref="barEl" class="sb" :class="{ 'is-menu': menuOpen }" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <!--
      P14 §1: the portfolio's own top bar, on every page. Name and title on the left, plain-word navigation, then the
      résumé, email and language. The game names (lobby, side quests, character panel) only appear as tooltips. Narrow
      screens fold the navigation into a menu; the name and the résumé button stay visible.
    -->
    <router-link class="sb-id" to="/" :aria-label="`${L(c.name, locale)} · ${L(c.title, locale)}`">
      <span class="sb-name">{{ L(c.name, locale) }}</span>
      <span class="sb-title">{{ L(c.title, locale) }}</span>
    </router-link>

    <nav id="sb-nav" class="sb-nav" :class="{ 'is-open': menuOpen }" :aria-label="L(c.navLabel, locale)">
      <a
        v-for="item in nav"
        :key="item.id"
        class="sb-link"
        :class="{ 'is-here': item.here }"
        :href="item.href"
        :title="L(item.tip, locale)"
        :aria-current="item.here ? 'page' : undefined"
        @click.prevent="go(item.to)"
      >
        <span>{{ L(item.label, locale) }}</span>
        <small class="sb-tip">{{ L(item.tip, locale) }}</small>
      </a>
      <a class="sb-link sb-menu-only" :href="`mailto:${email}`">{{ L(c.email, locale) }}</a>
      <button type="button" class="sb-link sb-menu-only" :aria-label="L(c.langLabel, locale)" @click="toggleLocale">{{ L(c.lang, locale) }}</button>
    </nav>

    <div class="sb-actions">
      <a class="sb-resume" :href="resumeUrl" target="_blank" rel="noopener">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.5h5.5L13 5v9.5H4z" /><path d="M9.5 1.5V5H13M6.5 8.5h4M6.5 11h4" /></svg>
        <span>{{ L(c.resume, locale) }}<span class="sb-pdf">{{ L(c.pdf, locale) }}</span></span>
      </a>
      <a class="sb-icon sb-wide-only" :href="`mailto:${email}`" :aria-label="`${L(c.email, locale)}: ${email}`" :title="email">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 3.5h13v9h-13z" /><path d="M1.5 3.5L8 9l6.5-5.5" /></svg>
      </a>
      <button type="button" class="sb-lang sb-wide-only" :aria-label="L(c.langLabel, locale)" @click="toggleLocale">{{ L(c.lang, locale) }}</button>
      <button type="button" class="sb-burger" :aria-expanded="menuOpen" aria-controls="sb-nav" @click="menuOpen = !menuOpen">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path v-if="!menuOpen" d="M2 4h12M2 8h12M2 12h12" /><path v-else d="M3 3l10 10M13 3L3 13" /></svg>
        <span class="sb-sr">{{ L(c.menu, locale) }}</span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { useI18n } from '@/i18n'
import { L, type Localized } from '@/data/v3/caseStudies'
import { panel } from '@/data/v3/lobbyExtras'

const route = useRoute()
const router = useRouter()
const { locale: siteLocale, toggleLocale } = useI18n()
const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const menuOpen = ref(false)
/** Pages that stick their own bar under this one read its height from --sb-h. */
const barEl = ref<HTMLElement | null>(null)
let sizeObserver: ResizeObserver | null = null
onMounted(() => {
  if (!barEl.value) return
  sizeObserver = new ResizeObserver(([entry]) => document.documentElement.style.setProperty('--sb-h', `${Math.round(entry.target.getBoundingClientRect().height)}px`))
  sizeObserver.observe(barEl.value)
})
onBeforeUnmount(() => {
  sizeObserver?.disconnect()
  document.documentElement.style.removeProperty('--sb-h')
})
watch(() => route.fullPath, () => { menuOpen.value = false })

/** Every résumé link on the site points at this one file (P14 §1). */
const resumeUrl = panel.resume
const email = 'yuxuanz7@usc.edu'

const c = {
  name: { en: 'Seven (Yuxuan) Zhang', zh: '张宇瑄 Seven Zhang' },
  title: { en: 'Game Designer & Gameplay Engineer', zh: '游戏策划 & 玩法工程师' },
  navLabel: { en: 'Site', zh: '网站导航' },
  resume: { en: 'Resume', zh: '简历' },
  pdf: { en: ' (PDF)', zh: '（PDF）' },
  email: { en: 'Email', zh: '邮箱' },
  lang: { en: '中文', zh: 'EN' },
  langLabel: { en: 'Switch to Chinese', zh: '切换到英文' },
  menu: { en: 'Menu', zh: '菜单' }
} satisfies Record<string, Localized>

interface NavItem { id: string; label: Localized; tip: Localized; to: RouteLocationRaw; href: string; here: boolean }
const nav = computed<NavItem[]>(() => {
  const path = route.path
  const openTab = route.query.open === 'character' ? String(route.query.tab ?? 'profile') : ''
  return [
    { id: 'exp', label: { en: 'Experience', zh: '经历' }, tip: { en: 'Character panel · Reputation', zh: '角色面板 · 声望' }, to: { path: '/', query: { open: 'character', tab: 'rep' } }, href: '/?open=character&tab=rep', here: path === '/' && openTab === 'rep' },
    { id: 'projects', label: { en: 'Projects', zh: '项目' }, tip: { en: 'The lobby: every level', zh: '大厅：全部关卡' }, to: { path: '/' }, href: '/', here: (path === '/' && !openTab) || path.startsWith('/games/') },
    { id: 'side', label: { en: 'Side Projects', zh: '其他项目' }, tip: { en: 'Side-quest board', zh: '支线任务板' }, to: { path: '/side-quests' }, href: '/side-quests', here: path.startsWith('/side-quests') },
    { id: 'about', label: { en: 'About', zh: '关于' }, tip: { en: 'Character panel', zh: '角色面板' }, to: { path: '/', query: { open: 'character', tab: 'profile' } }, href: '/?open=character&tab=profile', here: path === '/' && openTab === 'profile' }
  ]
})
function go(to: RouteLocationRaw) {
  menuOpen.value = false
  void router.push(to)
}
</script>

<style scoped>
.sb {
  --sb-ink: #f3f0e8;
  --sb-muted: #a9aecb;
  --sb-gold: #f4cb52;
  position: sticky;
  top: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 1.2em;
  min-height: 3.7em;
  padding: 0.45em clamp(16px, 3vw, 44px);
  color: var(--sb-ink);
  background: rgba(13, 15, 28, 0.94);
  border-bottom: 1px solid rgba(169, 174, 203, 0.18);
  backdrop-filter: blur(6px);
  font-family: Barlow, "Noto Sans SC", sans-serif;
  /* Its own size, not the page's rem: the lobby zooms its rem, the other pages scale it with the screen. */
  font-size: clamp(15px, calc(0.32vw + 10.5px), 19px);
  line-height: 1.25;
}
.sb :focus-visible { outline: 2px solid var(--sb-gold); outline-offset: 3px; }
.sb a { color: inherit; text-decoration: none; }

.sb-id { display: grid; gap: 0.1em; flex: none; }
.sb-name { font-size: 1.22em; font-weight: 700; letter-spacing: 0.01em; white-space: nowrap; }
.sb-title { color: var(--sb-gold); font-size: 0.86em; font-weight: 500; white-space: nowrap; }

.sb-nav { display: flex; align-items: center; gap: 0.2em; margin-left: auto; }
.sb-link { position: relative; display: inline-flex; align-items: center; min-height: 2.6em; padding: 0 0.8em; color: var(--sb-ink); border: 0; background: none; font: inherit; font-weight: 600; cursor: pointer; white-space: nowrap; }
.sb-link::after { content: ""; position: absolute; left: 0.8em; right: 0.8em; bottom: 0.35em; height: 2px; background: var(--sb-gold); transform: scaleX(0); transition: transform 160ms ease-out; }
.sb-link:hover::after, .sb-link.is-here::after { transform: scaleX(1); }
.sb-link.is-here { color: var(--sb-gold); }
.sb-tip { display: none; }
.sb-menu-only { display: none; }

.sb-actions { display: flex; align-items: center; gap: 0.5em; flex: none; }
.sb-resume { display: inline-flex; align-items: center; gap: 0.45em; min-height: 2.5em; padding: 0 0.95em; color: #161a2c !important; background: var(--sb-gold); border-radius: 3px; font-weight: 700; white-space: nowrap; }
.sb-resume:hover { background: #ffdb6e; }
.sb-resume svg, .sb-icon svg, .sb-burger svg { width: 1.05em; height: 1.05em; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
.sb-icon, .sb-lang, .sb-burger { display: inline-grid; place-items: center; min-width: 2.5em; min-height: 2.5em; padding: 0 0.5em; color: var(--sb-ink); border: 1px solid rgba(169, 174, 203, 0.35); border-radius: 3px; background: none; font: inherit; font-weight: 600; cursor: pointer; }
.sb-icon:hover, .sb-lang:hover, .sb-burger:hover { border-color: var(--sb-ink); }
.sb-burger { display: none; }
.sb-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

/* Narrow: the navigation folds into a menu under the bar; name and résumé stay. */
@media (max-width: 980px) {
  .sb { flex-wrap: wrap; gap: 0.6em; }
  .sb-actions { margin-left: auto; }
  .sb-burger { display: inline-grid; }
  .sb-wide-only { display: none; }
  .sb-nav { display: none; order: 3; width: 100%; margin: 0; padding: 0.3em 0 0.5em; flex-direction: column; align-items: stretch; border-top: 1px solid rgba(169, 174, 203, 0.18); }
  .sb-nav.is-open { display: flex; }
  .sb-link { justify-content: space-between; min-height: 2.9em; padding: 0 0.2em; }
  .sb-link::after { left: 0.2em; right: auto; width: 2em; }
  .sb-tip { display: inline; color: var(--sb-muted); font-size: 0.8em; font-weight: 500; }
  .sb-menu-only { display: inline-flex; }
}
@media (max-width: 520px) {
  .sb { flex-wrap: nowrap; padding-left: 12px; padding-right: 12px; }
  .sb.is-menu { flex-wrap: wrap; }
  .sb-pdf { display: none; }
  .sb-id { min-width: 0; }
  /* P14c: the longer title may take two lines here, never an ellipsis. */
  .sb-title { white-space: normal; line-height: 1.2; }
}
@media (max-width: 420px) {
  .sb-name { font-size: 1.05em; }
  .sb-title { font-size: 0.82em; }
  .sb-resume { padding: 0 0.7em; }
}
@media (prefers-reduced-motion: reduce) {
  .sb-link::after { transition: none; }
}
</style>
