/**
 * Pixel-mask transition that survives a route change: one canvas on <body>.
 * The lobby covers the screen, the router swaps pages, the new page calls `revealIfPending()`.
 *
 * A whole cinematic (lobby → level, or level → lobby) is one *sequence*:
 * - any click, Esc or Space while it runs skips straight to its end (the key never reaches the page underneath);
 * - a navigation it didn't start (browser back, a link) ends it on the spot, so a stale half-finished transition can
 *   never cover the page the visitor just arrived on;
 * - if it hasn't ended after FAILSAFE ms it is ended by force: the canvas clears and whatever page is current shows.
 */
import { FAILSAFE, HOP_WIPE } from './fxTiming'

let canvas: HTMLCanvasElement | null = null
let pending: { color: string; origin?: { x: number; y: number }; duration?: number } | null = null

function ensureCanvas() {
  if (canvas) return canvas
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '300', pointerEvents: 'none'
  })
  document.body.appendChild(canvas)
  return canvas
}

function clearCanvas() {
  const el = canvas
  if (!el) return
  el.getContext('2d')?.clearRect(0, 0, el.width, el.height)
  el.style.pointerEvents = 'none'
}

/** Dev-only `?slowmo=4` stretches cinematic timings so review screenshots can catch mid-transition frames. */
export function slowmo() {
  if (!import.meta.env.DEV) return 1
  return Math.max(1, Number(new URLSearchParams(window.location.search).get('slowmo')) || 1)
}

export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms * slowmo()))

/* ---------- Sequences ---------- */
/** Why a sequence was ended by force: it ran too long, or the visitor went somewhere else (or the route change failed). */
export type ForceReason = 'timeout' | 'nav'
interface Seq { id: number; skip: boolean; navigating: boolean; timer: number; onForce: Array<(reason: ForceReason) => void> }
let seq: Seq | null = null
let seqCount = 0

function onSkipInput(event: Event) {
  if (!seq) return
  if (event instanceof KeyboardEvent && !(event.key === 'Escape' || event.key === ' ' || event.key === 'Enter')) return
  seq.skip = true
  event.preventDefault()
  event.stopImmediatePropagation()
}
function listen(on: boolean) {
  const fn = on ? window.addEventListener : window.removeEventListener
  fn.call(window, 'keydown', onSkipInput, true)
  fn.call(window, 'pointerdown', onSkipInput, true)
  fn.call(window, 'click', onSkipInput, true)
}

/** Start a sequence (ends any previous one). Returns its id for `seqAlive`. */
export function beginSeq() {
  if (seq) endSeq()
  seq = { id: ++seqCount, skip: false, navigating: false, timer: 0, onForce: [] }
  seq.timer = window.setTimeout(() => forceEnd('timeout'), FAILSAFE * slowmo())
  listen(true)
  return seq.id
}
export function seqAlive(id: number) {
  return seq?.id === id
}
/** The running sequence's id, so the page that takes over can finish it. */
export function currentSeq() {
  return seq?.id ?? 0
}
export function endSeq(id?: number) {
  if (!seq || (id !== undefined && seq.id !== id)) return
  window.clearTimeout(seq.timer)
  seq = null
  listen(false)
}
export function skipping() {
  return Boolean(seq?.skip)
}
/** Called when the sequence is ended by force (failsafe or a foreign navigation): drop any overlay you drew. */
export function onSeqForce(cb: (reason: ForceReason) => void) {
  seq?.onForce.push(cb)
}
export function forceEnd(reason: ForceReason = 'timeout') {
  const s = seq
  pending = null
  clearCanvas()
  if (!s) return
  s.skip = true
  s.onForce.forEach((cb) => cb(reason))
  endSeq(s.id)
}
/** Wrap the sequence's own route change so the router hook can tell it from a visitor's browser-back. */
export async function seqNavigate(go: () => Promise<unknown>) {
  if (seq) seq.navigating = true
  try {
    const failure = await go()
    if (failure) forceEnd('nav')
  } catch {
    forceEnd('nav')
  } finally {
    if (seq) seq.navigating = false
  }
}
/** Router hook: any navigation the sequence didn't start ends it at once. */
export function afterNavigation() {
  if (seq && !seq.navigating) forceEnd('nav')
}

/** Wait `ms` (slow-mo aware), cut short the moment the running sequence is skipped. */
export function hold(ms: number) {
  return new Promise<void>((resolve) => {
    const end = performance.now() + ms * slowmo()
    const tick = () => (skipping() || performance.now() >= end ? resolve() : window.setTimeout(tick, 16))
    tick()
  })
}

/* ---------- The wipe ---------- */
/**
 * When each cell of a pixel wipe fills (0–1): nearer the origin first, with a little noise so the edge breaks up.
 * Shared with the design-lab enter transition, which passes a seeded `rand` so its keyframes are repeatable.
 */
export function wipeThresholds(cols: number, rows: number, ox: number, oy: number, rand: () => number = Math.random) {
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(cols - ox, oy), Math.hypot(ox, rows - oy), Math.hypot(cols - ox, rows - oy))
  const thresholds = new Float32Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) thresholds[r * cols + c] = (Math.hypot(c - ox, r - oy) / far) * 0.8 + rand() * 0.2
  }
  return thresholds
}

function run(mode: 'cover' | 'reveal', color: string, origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 }, duration = HOP_WIPE) {
  const el = ensureCanvas()
  const ctx = el.getContext('2d')
  if (!ctx) return Promise.resolve()
  const width = window.innerWidth
  const height = window.innerHeight
  el.width = width
  el.height = height
  el.style.pointerEvents = 'auto'
  const cell = Math.max(18, Math.round(Math.min(width, height) / 28))
  const cols = Math.ceil(width / cell)
  const rows = Math.ceil(height / cell)
  const thresholds = wipeThresholds(cols, rows, origin.x / cell, origin.y / cell)
  const total = duration * slowmo()

  return new Promise<void>((resolve) => {
    const start = performance.now()
    // A timer backs up requestAnimationFrame, which stops in a hidden tab.
    const backup = window.setTimeout(() => finish(), total + 400)
    let done = false
    function finish() {
      if (done) return
      done = true
      window.clearTimeout(backup)
      ctx!.clearRect(0, 0, width, height)
      if (mode === 'cover') {
        ctx!.fillStyle = color
        ctx!.fillRect(0, 0, width, height)
      } else el.style.pointerEvents = 'none'
      resolve()
    }
    function draw() {
      if (done) return
      // One clock for start and progress; quantised into 12 steps so it moves in frames.
      const raw = skipping() ? 1 : Math.min(1, (performance.now() - start) / total)
      if (raw >= 1) return finish()
      const progress = Math.ceil(raw * 12) / 12
      ctx!.clearRect(0, 0, width, height)
      ctx!.fillStyle = color
      for (let i = 0; i < thresholds.length; i++) {
        const filled = mode === 'cover' ? thresholds[i] <= progress : thresholds[i] > progress
        if (filled) ctx!.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell, cell)
      }
      requestAnimationFrame(draw)
    }
    requestAnimationFrame(draw)
  })
}

/** Cover the screen and leave a reveal queued for whichever page mounts next. */
export async function coverForRoute(color: string, origin?: { x: number; y: number }, duration?: number, revealDuration?: number) {
  await run('cover', color, origin, duration)
  pending = { color, origin, duration: revealDuration }
  // Outside a sequence (e.g. "next level"): if no page claims the reveal, open up anyway.
  if (!seq) window.setTimeout(() => { void revealIfPending() }, 1500 * slowmo())
}

export async function revealIfPending() {
  if (!pending) return
  const { color, origin, duration } = pending
  pending = null
  await run('reveal', color, origin, duration)
}

/** Drop a pending cover at once (the next page paints its own transition over the same colour). */
export function dropCover() {
  pending = null
  clearCanvas()
}

export function hasPendingReveal() {
  return Boolean(pending)
}
