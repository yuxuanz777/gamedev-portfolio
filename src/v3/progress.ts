import { computed, reactive, ref, watch } from 'vue'
import { badges, clearableLevels, type WorldId } from '@/data/v3/caseStudies'

/**
 * One save shared by the lobby and every level page (they are separate routes).
 * Rewards never gate content; they only light up the codex.
 */
const STORAGE_KEY = 'vii-v3-save'

interface SaveData {
  cleared: WorldId[]
  visited: WorldId[]
  badges: string[]
  /** null = follow prefers-reduced-motion. */
  fast: boolean | null
  /** Hidden level (逆水寒) has been revealed. */
  secret: boolean
  /** Hidden co-op raid (USC Games) has been unlocked from the profile. */
  coop: boolean
}

const empty = (): SaveData => ({ cleared: [], visited: [], badges: [], fast: null, secret: false, coop: false })

function load(): SaveData {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SaveData>
    return {
      cleared: Array.isArray(parsed.cleared) ? parsed.cleared : [],
      visited: Array.isArray(parsed.visited) ? parsed.visited : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges.filter((id) => badges.some((b) => b.id === id)) : [],
      fast: typeof parsed.fast === 'boolean' ? parsed.fast : null,
      secret: parsed.secret === true,
      coop: parsed.coop === true
    }
  } catch {
    return empty()
  }
}

const state = reactive<SaveData>(load())
watch(state, () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage blocked (private mode): progress lasts for this visit only.
  }
}, { deep: true })

const reducedMotion = ref(false)
if (typeof window !== 'undefined' && window.matchMedia) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = query.matches
  query.addEventListener('change', () => { reducedMotion.value = query.matches })
}

const fast = computed({
  get: () => state.fast ?? reducedMotion.value,
  set: (value: boolean) => { state.fast = value }
})
const allCleared = computed(() => clearableLevels.every((id) => state.cleared.includes(id)))
const earned = computed(() => state.badges)

function award(id: string) {
  if (state.badges.includes(id)) return false
  state.badges.push(id)
  return true
}
function visit(id: WorldId) {
  if (!state.visited.includes(id)) state.visited.push(id)
}
function clear(id: WorldId) {
  if (!state.cleared.includes(id)) state.cleared.push(id)
}
function revealSecret() {
  state.secret = true
}
/** Unlock the hidden co-op raid; its badge lights up with it. Returns false if it was already open. */
function unlockCoop() {
  if (state.coop) return false
  state.coop = true
  award('coop-found')
  return true
}
function reset() {
  Object.assign(state, empty(), { fast: state.fast })
}
/** Debug helper: clear every finished world and grant their badges. */
function clearAll() {
  clearableLevels.forEach((id) => {
    clear(id)
    visit(id)
    badges.filter((b) => b.world === id).forEach((b) => award(b.id))
  })
}

/** Badges held when the visitor entered a level; the lobby flashes whatever is new on return. */
let entrySnapshot: string[] | null = null
function snapshotBadges() {
  entrySnapshot = [...state.badges]
}
function takeNewBadges() {
  const before = entrySnapshot
  entrySnapshot = null
  return before ? state.badges.filter((id) => !before.includes(id)) : []
}

/** The final-reward panel pops once per visit; afterwards it lives behind a button. */
/** `enterFx`: the level the lobby is entering with the full enter transition (cleared once the level has played it). */
const session: { rewardShown: boolean; enterFx: string | null } = { rewardShown: false, enterFx: null }

/** Debug view is shared by the lobby and the level pages, never saved. */
const debugOn = ref(false)

export function useProgress() {
  return { state, fast, reducedMotion, allCleared, earned, award, visit, clear, revealSecret, unlockCoop, reset, clearAll, snapshotBadges, takeNewBadges, session, debugOn }
}
