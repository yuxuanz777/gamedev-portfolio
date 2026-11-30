import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { edges, nodes } from './data'

export type Pos = Record<string, { x: number; y: number }>

/**
 * World-map state shared by both prototypes: where the walker stands, walking along paths (stop by stop, never
 * through the sea), arrow keys picking the neighbour that best matches the direction, Enter / click to go in.
 */
export function useWorldMap(pos: Pos, still: () => boolean, start = 'shimmer') {
  const router = useRouter()
  const here = ref(start)
  const walker = ref({ ...pos[start] })
  /** -1 = facing left, 1 = right (the sprite flips). */
  const facing = ref(1)
  /** Paths walked this visit, as "a|b" keys (both orders), so they can light up. */
  const walked = ref(new Set<string>())
  const mark = (a: string, b: string) => { walked.value = new Set([...walked.value, `${a}|${b}`, `${b}|${a}`]) }
  const walking = ref(false)
  const sheet = ref<null | 'raid' | 'board'>(null)
  const toast = ref<string | null>(null)
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  let timers: number[] = []
  let toastTimer = 0

  const neighbours = (id: string) => edges.filter((e) => e.a === id || e.b === id).map((e) => (e.a === id ? e.b : e.a))

  function route(from: string, to: string) {
    const prev = new Map<string, string>([[from, '']])
    const queue = [from]
    while (queue.length) {
      const id = queue.shift()!
      if (id === to) break
      for (const n of neighbours(id)) if (!prev.has(n)) { prev.set(n, id); queue.push(n) }
    }
    const path: string[] = []
    for (let id = to; id && id !== from; id = prev.get(id)!) path.unshift(id)
    return path
  }

  const HOP_MS = 260
  function walkTo(id: string, thenOpen = false) {
    timers.forEach((t) => window.clearTimeout(t))
    timers = []
    const path = route(here.value, id)
    if (!path.length) {
      if (thenOpen) open(id)
      return
    }
    if (reduced || still()) {
      let prev = here.value
      for (const stop of path) { mark(prev, stop); prev = stop }
      if (pos[id].x !== pos[here.value].x) facing.value = pos[id].x < pos[here.value].x ? -1 : 1
      here.value = id
      walker.value = { ...pos[id] }
      if (thenOpen) open(id)
      return
    }
    walking.value = true
    path.forEach((stop, k) => {
      timers.push(window.setTimeout(() => {
        if (pos[stop].x !== walker.value.x) facing.value = pos[stop].x < walker.value.x ? -1 : 1
        mark(here.value, stop)
        walker.value = { ...pos[stop] }
        here.value = stop
        if (k === path.length - 1) {
          walking.value = false
          if (thenOpen) timers.push(window.setTimeout(() => open(stop), HOP_MS))
        }
      }, k * HOP_MS))
    })
  }

  function say(text: string) {
    toast.value = text
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => { toast.value = null }, 2400)
  }

  /** Go in: a level opens its page; the locked one says so; raid and board open a sheet. */
  function open(id: string, buildingText = '') {
    const node = nodes.find((n) => n.id === id)!
    if (node.kind === 'level' && node.to) void router.push(node.to)
    else if (node.kind === 'locked') say(buildingText)
    else sheet.value = node.kind === 'raid' ? 'raid' : 'board'
  }

  function onKey(event: KeyboardEvent, buildingText: string) {
    if (sheet.value) {
      if (event.key === 'Escape') sheet.value = null
      return
    }
    const dirs: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    if (event.key === 'Enter') {
      event.preventDefault()
      open(here.value, buildingText)
      return
    }
    const d = dirs[event.key]
    if (!d) return
    event.preventDefault()
    const from = pos[here.value]
    // The neighbour most in the pressed direction (and not behind it).
    let best = ''
    let score = 0.2
    for (const n of neighbours(here.value)) {
      const dx = pos[n].x - from.x
      const dy = pos[n].y - from.y
      const len = Math.hypot(dx, dy) || 1
      const s = (dx * d[0] + dy * d[1]) / len
      if (s > score) { score = s; best = n }
    }
    if (best) walkTo(best)
  }

  onBeforeUnmount(() => { timers.forEach((t) => window.clearTimeout(t)); window.clearTimeout(toastTimer) })
  const current = computed(() => nodes.find((n) => n.id === here.value)!)
  return { here, walker, walking, sheet, toast, current, walkTo, open, onKey, say, facing, walked }
}
