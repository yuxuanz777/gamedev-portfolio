import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type { WorldId } from '../content'
import { badges, clearableLevels } from './data'

const STORAGE_KEY = 'vii-lobby-p05'

interface SaveData {
  cleared: WorldId[]
  visited: WorldId[]
  badges: string[]
  /** null = follow prefers-reduced-motion. */
  fast: boolean | null
}

const empty = (): SaveData => ({ cleared: [], visited: [], badges: [], fast: null })

function load(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<SaveData>
    return {
      cleared: Array.isArray(parsed.cleared) ? parsed.cleared : [],
      visited: Array.isArray(parsed.visited) ? parsed.visited : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges.filter((id) => badges.some((b) => b.id === id)) : [],
      fast: typeof parsed.fast === 'boolean' ? parsed.fast : null
    }
  } catch {
    return empty()
  }
}

function save(data: SaveData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Private mode / blocked storage: progress just lasts for this visit.
  }
}

/** Shared progress for the lobby run. Rewards never gate content; they only light up the codex. */
export function useProgress() {
  const state = reactive<SaveData>(load())
  watch(state, () => save(state), { deep: true })

  const reducedMotion = ref(false)
  let query: MediaQueryList | null = null
  const onQuery = () => { reducedMotion.value = Boolean(query?.matches) }
  onMounted(() => {
    query = window.matchMedia('(prefers-reduced-motion: reduce)')
    onQuery()
    query.addEventListener('change', onQuery)
  })
  onBeforeUnmount(() => query?.removeEventListener('change', onQuery))

  const fast = computed({
    get: () => state.fast ?? reducedMotion.value,
    set: (value: boolean) => { state.fast = value }
  })
  const allCleared = computed(() => clearableLevels.every((id) => state.cleared.includes(id)))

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
  function reset() {
    const keepFast = state.fast
    Object.assign(state, empty(), { fast: keepFast })
  }
  /** Debug helper: clear every finished world and grant their badges. */
  function clearAll() {
    clearableLevels.forEach((id) => {
      clear(id)
      visit(id)
      badges.filter((b) => b.world === id).forEach((b) => award(b.id))
    })
  }

  return { state, fast, reducedMotion, allCleared, award, visit, clear, reset, clearAll }
}

export interface PadHandlers {
  left: () => void
  right: () => void
  confirm: () => void
  back: () => void
}

/** Gamepad API: d-pad / left stick to move, A to confirm, B to go back. Polls only while a pad is connected. */
export function useGamepad(handlers: PadHandlers) {
  const connected = ref(false)
  let frame = 0
  const previous = new Map<string, boolean>()

  function edge(key: string, down: boolean, action: () => void) {
    if (down && !previous.get(key)) action()
    previous.set(key, down)
  }

  function poll() {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []
    const pad = pads[0]
    if (!pad) {
      connected.value = false
      frame = 0
      return
    }
    const pressed = (index: number) => Boolean(pad.buttons[index]?.pressed)
    const axis = pad.axes[0] ?? 0
    edge('left', pressed(14) || axis < -0.6, handlers.left)
    edge('right', pressed(15) || axis > 0.6, handlers.right)
    edge('confirm', pressed(0), handlers.confirm)
    edge('back', pressed(1), handlers.back)
    frame = requestAnimationFrame(poll)
  }

  function onConnect() {
    connected.value = true
    if (!frame) frame = requestAnimationFrame(poll)
  }
  function onDisconnect() {
    const any = navigator.getGamepads && Array.from(navigator.getGamepads()).some(Boolean)
    connected.value = Boolean(any)
  }

  onMounted(() => {
    window.addEventListener('gamepadconnected', onConnect)
    window.addEventListener('gamepaddisconnected', onDisconnect)
    if (navigator.getGamepads && Array.from(navigator.getGamepads()).some(Boolean)) onConnect()
  })
  onBeforeUnmount(() => {
    window.removeEventListener('gamepadconnected', onConnect)
    window.removeEventListener('gamepaddisconnected', onDisconnect)
    cancelAnimationFrame(frame)
  })

  return { connected }
}

/** True after `ms` without pointer, key or wheel input. */
export function useIdle(ms: number) {
  const idle = ref(false)
  let timer = 0
  const bump = () => {
    idle.value = false
    window.clearTimeout(timer)
    timer = window.setTimeout(() => { idle.value = true }, ms)
  }
  const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const
  onMounted(() => {
    events.forEach((name) => window.addEventListener(name, bump, { passive: true }))
    bump()
  })
  onBeforeUnmount(() => {
    events.forEach((name) => window.removeEventListener(name, bump))
    window.clearTimeout(timer)
  })
  return { idle, bump }
}
