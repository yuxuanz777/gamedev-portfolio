import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { afterNavigation } from '@/v3/wipe'

/** Page titles: the lobby gets the full line, every other page "<page> · Seven Zhang" (a level sets its own name). */
const SITE_TITLE = 'Seven Zhang · Game Designer & Programmer'

/**
 * P12: v3 is the site. Its pages live at the root (no /v3 prefix); the old site's pages (About, GameProjects,
 * OtherProjects, Resume, Contact) are off the router but their code stays in src/views.
 */
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Lobby',
    component: () => import('../views/v3/V3Lobby.vue'),
    meta: { immersive: true, v3: true }
  },
  {
    // Off the main route (P8): side quests and co-op raids, opened from the lobby's small cards.
    path: '/side-quests',
    name: 'Side Quests',
    component: () => import('../views/v3/V3Extras.vue'),
    meta: { immersive: true, v3: true, title: 'Side quests', extras: 'side' }
  },
  {
    // One side quest (P9): the old site's full write-up, pictures, video and links.
    path: '/side-quests/:qid',
    name: 'Side Quest',
    component: () => import('../views/v3/V3Extras.vue'),
    meta: { immersive: true, v3: true, title: 'Side quest', extras: 'quest' }
  },
  {
    // The hidden co-op raid (P9b): unlocked from the profile; the direct link works either way.
    path: '/co-op',
    name: 'Co-op',
    component: () => import('../views/v3/V3Extras.vue'),
    meta: { immersive: true, v3: true, title: 'Co-op raid', extras: 'coop' }
  },
  {
    // Magnetwin's world page (P6 §6.7).
    path: '/games/magnetwin/world',
    name: 'Magnetwin World',
    component: () => import('../views/v3/MagnetwinWorld.vue'),
    meta: { immersive: true, v3: true, title: 'Magnetwin · World' }
  },
  {
    path: '/games/:id',
    name: 'Level',
    component: () => import('../views/v3/V3Level.vue'),
    meta: { immersive: true, v3: true }
  },
  // Addresses from before the launch: /v3/... (the preview) and the old site's pages.
  { path: '/v3/:rest(.*)*', redirect: (to) => ({ path: `/${([] as string[]).concat(to.params.rest ?? []).join('/')}`, query: to.query, hash: to.hash }) },
  { path: '/resume', redirect: { path: '/', query: { open: 'character', tab: 'rep' } } },
  { path: '/contact', redirect: { path: '/', query: { open: 'character', invite: '1' } } },
  { path: '/game-projects', redirect: '/' },
  { path: '/other-projects', redirect: '/side-quests' },
  // Unknown addresses land in the lobby (the old 404 page wore the old site's header and footer).
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

if (import.meta.env.DEV || import.meta.env.MODE === 'design-lab') {
  routes.splice(routes.length - 1, 0, {
    path: '/design-lab',
    name: 'Design Lab',
    component: () => import('../views/DesignLab.vue'),
    meta: { immersive: true, title: 'Design lab' }
  }, {
    // P5b prototypes (world map, enter transition, character panel) and the VII alignment check.
    path: '/design-lab/p5/:id?',
    name: 'P5 Lab',
    component: () => import('../views/P5Lab.vue'),
    meta: { immersive: true, title: 'P5 lab' }
  })
}

const legacyHashPath = window.location.hash.slice(1)

if (legacyHashPath.startsWith('/')) {
  window.history.replaceState(window.history.state, '', legacyHashPath)
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

// GitHub Pages answers a page's own folder (/games/rta) with /games/rta/: drop the trailing slash again.
router.beforeEach((to) => {
  if (to.path.length > 1 && to.path.endsWith('/')) return { path: to.path.replace(/\/+$/, ''), query: to.query, hash: to.hash, replace: true }
})

router.afterEach((to) => {
  // v3 cinematics: a navigation the running transition didn't start (browser back, a link) ends it at once.
  afterNavigation()
  if (to.name === 'Level') return // V3Level names the tab after the level
  document.title = to.meta.title ? `${String(to.meta.title)} · Seven Zhang` : SITE_TITLE
})

export default router
