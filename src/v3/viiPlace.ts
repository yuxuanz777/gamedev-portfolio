import type { LetterBox, ViiArt } from '@/data/v3/themes'

/**
 * The shared glyph canvas every VII sits in (the dashed wireframe's viewBox: 1134 × 830 from (60, 200)), and the box
 * the wireframe letters occupy inside it. Every icon's letter box is scaled to this height and bottom-aligned on it,
 * centred horizontally, so the letters match across worlds whatever spills outside them.
 */
export const CANVAS = { x: 60, y: 200, w: 1134, h: 830 }
export const LETTERS = { left: 105, right: 1066, top: 272, bottom: 968 }

export interface Placement { left: number; top: number; width: number; scale: number }

/** Where the image goes, in % of the canvas (left / top / width), plus image-px → canvas-units scale. */
export function placeByLetters(size: number, box: LetterBox): Placement {
  const scale = (LETTERS.bottom - LETTERS.top) / box.h
  const cx = (LETTERS.left + LETTERS.right) / 2
  const left = cx - (box.x + box.w / 2) * scale - CANVAS.x
  const top = LETTERS.bottom - (box.y + box.h) * scale - CANVAS.y
  return { left: (left / CANVAS.w) * 100, top: (top / CANVAS.h) * 100, width: ((size * scale) / CANVAS.w) * 100, scale }
}

export const placeArt = (art: ViiArt) => placeByLetters(art.size, art.letterBox)

/** An image point (px) → % of the canvas, e.g. for a camera origin. */
export function canvasPoint(art: ViiArt, x: number, y: number) {
  const p = placeArt(art)
  const size = art.size * p.scale
  return { x: p.left + (x / art.size) * p.width, y: p.top + ((y / art.size) * size / CANVAS.h) * 100 }
}
