import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { slowmo } from '@/v3/wipe'

/** True while the element is on screen; toys only run their clocks then. */
export function useInView(el: Ref<HTMLElement | null>) {
  const inView = ref(false)
  let io: IntersectionObserver | null = null
  onMounted(() => {
    if (!el.value) return
    io = new IntersectionObserver(([entry]) => { inView.value = entry.isIntersecting }, { threshold: 0.2 })
    io.observe(el.value)
  })
  onBeforeUnmount(() => io?.disconnect())
  return inView
}

/**
 * Fixed-step clock on requestAnimationFrame + performance.now (never the rAF timestamp, see wipe.ts).
 * `step` runs once per game frame at `fps`; `draw` once per animation frame. `?slowmo=N` (dev) slows it down.
 */
export function useFixedClock(fps: () => number, step: () => void, draw?: () => void) {
  let raf = 0
  let last = 0
  let acc = 0
  const running = ref(false)

  function frame() {
    const now = performance.now()
    const dt = Math.min(250, now - last) / slowmo()
    last = now
    acc += dt
    const ms = 1000 / fps()
    while (acc >= ms) {
      acc -= ms
      step()
      if (!running.value) break
    }
    draw?.()
    if (running.value) raf = requestAnimationFrame(frame)
  }
  function start() {
    if (running.value) return
    running.value = true
    last = performance.now()
    acc = 0
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    running.value = false
    cancelAnimationFrame(raf)
  }
  onBeforeUnmount(stop)
  return { running, start, stop }
}

/**
 * Button bindings for timing-sensitive actions: pointer input acts on press (not release), keyboard Enter acts
 * through click (detail 0). Space is claimed by the toy's own key handler, which also swallows its keyup.
 */
export function press(fn: () => void) {
  return {
    onPointerdown: (event: PointerEvent) => { if (event.button === 0) fn() },
    onClick: (event: MouseEvent) => { if (event.detail === 0) fn() }
  }
}

/** Keys a toy may claim while focus is inside it; everything else (Tab, Esc…) passes through. */
export function isTyping(event: KeyboardEvent) {
  const el = event.target as HTMLElement | null
  return Boolean(el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable))
}
