import { onBeforeUnmount, onMounted, ref } from 'vue'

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
  function pads() {
    return navigator.getGamepads ? Array.from(navigator.getGamepads()).filter((pad): pad is Gamepad => Boolean(pad)) : []
  }
  function poll() {
    const pad = pads()[0]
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
    connected.value = pads().length > 0
  }

  onMounted(() => {
    window.addEventListener('gamepadconnected', onConnect)
    window.addEventListener('gamepaddisconnected', onDisconnect)
    if (pads().length) onConnect()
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

/** Web fonts the v3 worlds need beyond the site-wide Cinzel / Alegreya Sans / Noto Serif SC. Injected once. */
export function useV3Fonts() {
  onMounted(() => {
    const id = 'v3-fonts'
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = 'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;700&family=Chakra+Petch:wght@400;500;600;700&family=Pixelify+Sans:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;700&family=Big+Shoulders+Display:wght@700;800;900&family=ZCOOL+QingKe+HuangYou&family=ZCOOL+KuaiLe&display=swap'
    document.head.appendChild(link)
  })
}
