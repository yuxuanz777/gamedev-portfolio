/**
 * Pixel-mask transition on a full-screen canvas. Cells fill outward from `origin`
 * (with a little noise so the edge reads as pixels, not a circle).
 * `cover` paints the screen shut; `reveal` opens it again.
 */
export function pixelWipe(
  canvas: HTMLCanvasElement,
  options: { color: string; origin: { x: number; y: number }; mode: 'cover' | 'reveal'; duration: number; cell?: number }
): Promise<void> {
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.resolve()
  const width = window.innerWidth
  const height = window.innerHeight
  canvas.width = width
  canvas.height = height
  const cell = options.cell ?? Math.max(18, Math.round(Math.min(width, height) / 28))
  const cols = Math.ceil(width / cell)
  const rows = Math.ceil(height / cell)
  const ox = options.origin.x / cell
  const oy = options.origin.y / cell
  const far = Math.max(
    Math.hypot(ox, oy), Math.hypot(cols - ox, oy), Math.hypot(ox, rows - oy), Math.hypot(cols - ox, rows - oy)
  )
  const thresholds = new Float32Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      thresholds[r * cols + c] = (Math.hypot(c - ox, r - oy) / far) * 0.8 + Math.random() * 0.2
    }
  }

  return new Promise((resolve) => {
    const start = performance.now()
    function draw() {
      // One clock for start and progress (rAF timestamps can drift from performance.now()).
      const now = performance.now()
      // Quantise time into 12 steps so the wipe moves in frames, like sprite animation.
      const raw = Math.min(1, (now - start) / options.duration)
      const progress = Math.ceil(raw * 12) / 12
      ctx!.clearRect(0, 0, width, height)
      ctx!.fillStyle = options.color
      for (let i = 0; i < thresholds.length; i++) {
        const filled = options.mode === 'cover' ? thresholds[i] <= progress : thresholds[i] > progress
        if (filled) ctx!.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell, cell)
      }
      if (raw < 1) requestAnimationFrame(draw)
      else {
        if (options.mode === 'reveal') ctx!.clearRect(0, 0, width, height)
        resolve()
      }
    }
    requestAnimationFrame(draw)
  })
}
