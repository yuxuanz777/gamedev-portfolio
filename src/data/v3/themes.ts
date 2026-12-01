import type { WorldId } from './caseStudies'

/**
 * One token set per world. The lobby uses `stage`; a level page swaps the whole page to `page`.
 * VII art: `place` positions the square icon inside the shared 1134×830 glyph canvas
 * (left/top/width in % of the canvas), so every world's VII lines up with the wireframe.
 */
/** Image-pixel rectangle around the letters only (top of the V to the foot of the I). */
export interface LetterBox { x: number; y: number; w: number; h: number }
/** One cut-out character: feet at (x, y) in image px (x = centre), drawn `w` image px wide; optional blink frame. */
export interface ViiChar { src: string; blink?: string; x: number; y: number; w: number }
/** Building and characters as separate layers (the characters breathe and blink on their own). */
export interface ViiLayers { building: string; chars: ViiChar[] }
/** Field lines drawn in code between two stars (image px), so they never break up when the icon is small. */
export interface ViiField { from: { x: number; y: number }; to: { x: number; y: number } }

export interface ViiArt {
  src: string
  /** Natural image size (all current icons are 1254 square). */
  size: number
  /**
   * Every icon is placed by its letters, not by its opaque bounds: the letter box is scaled to one shared height and
   * bottom-aligned, so stars, arrow rain, fog or water may spill outside it without shrinking the letters.
   */
  letterBox: LetterBox
  /** Set once the character is cut out: the building and the breathing character render as two layers. */
  layers?: ViiLayers
  field?: ViiField
  /** Icon has an opaque backdrop: blend it away on dark stages. */
  opaque?: boolean
  /** The little hero inside the icon (image-native px) and the doorway it jumps into. */
  hero?: { x: number; y: number; w: number; h: number; tx: number; ty: number }
}

export interface WorldTheme {
  stage: { top: string; bottom: string; light: string; accent: string; particles: 'mote' | 'glitch' | 'data' | 'field' | 'leaf' | 'dust' }
  page: {
    bg: string
    surface: string
    text: string
    muted: string
    accent: string
    accent2: string
    line: string
    onAccent: string
    headingFont: string
    bodyFont: string
    headingWeight: number
    radius: string
    texture: string
  }
  vii: ViiArt | null
  /** Pixel badge colours: main and secondary. */
  icon: { a: string; c: string }
}


/** The USC Games VII, shared by both team projects (P14b). */
const uscVii: ViiArt = { src: '/img/brand/vii-usc.webp', size: 1254, letterBox: { x: 102, y: 262, w: 1000, h: 711 }, layers: { building: '/img/brand/vii-usc-empty.webp', chars: [{ src: '/img/brand/chars/usc-char.webp', blink: '/img/brand/chars/usc-char-blink.webp', x: 437, y: 661, w: 46 }] }, hero: { x: 395, y: 515, w: 86, h: 148, tx: 757, ty: 470 } }

const svg = (body: string, w: number, h: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)}")`

/** Stormwind ashlar: offset courses of stone with darker mortar. */
const stoneWall = svg(
  "<g fill='none' stroke='rgba(226,189,114,0.07)' stroke-width='2'><path d='M0 1H96M0 33H96M48 1V33M0 33V65M96 33V65M0 65H96'/></g>",
  96,
  64
)
/** West Lake ripples for the hidden level. */
const ripples = svg(
  "<path d='M0 20 Q15 12 30 20 T60 20 T90 20 T120 20' fill='none' stroke='rgba(79,193,166,0.045)' stroke-width='2'/>",
  120,
  40
)

export const themes: Record<WorldId | 'none', WorldTheme> = {
  none: {
    stage: { top: '#141830', bottom: '#1d2240', light: '#3a63d8', accent: '#9ca2c2', particles: 'dust' },
    page: {
      bg: '#171b30', surface: '#232946', text: '#f1eee4', muted: '#9ca2c2', accent: '#f4cb52', accent2: '#3a63d8', line: 'rgba(156,162,194,0.25)', onAccent: '#171b30',
      headingFont: '"Chakra Petch", "Noto Sans SC", sans-serif', bodyFont: '"Chakra Petch", "Noto Sans SC", sans-serif', headingWeight: 700, radius: '0', texture: 'none'
    },
    vii: null,
    icon: { a: '#f4cb52', c: '#9ca2c2' }
  },
  rta: {
    stage: { top: '#0c1430', bottom: '#1f3672', light: '#f2c46b', accent: '#f2c46b', particles: 'mote' },
    page: {
      bg: '#131a2e', surface: '#1c2542', text: '#efe8d8', muted: '#aab0c8', accent: '#e2bd72', accent2: '#3a63d8', line: 'rgba(226,189,114,0.28)', onAccent: '#131a2e',
      headingFont: 'Cinzel, "Noto Serif SC", serif', bodyFont: '"Alegreya Sans", "Noto Sans SC", sans-serif', headingWeight: 700, radius: '2px',
      texture: `${stoneWall}, linear-gradient(180deg, #172245 0%, #131a2e 60%)`
    },
    vii: { src: '/img/brand/vii-stormwind-v2.webp', size: 1254, letterBox: { x: 115, y: 273, w: 975, h: 694 }, layers: { building: '/img/brand/vii-stormwind-empty-v2.webp', chars: [{ src: '/img/brand/chars/stormwind-char.webp', blink: '/img/brand/chars/stormwind-char-blink.webp', x: 438, y: 661, w: 72 }] }, hero: { x: 362, y: 540, w: 122, h: 122, tx: 761, ty: 470 } },
    icon: { a: '#e2bd72', c: '#3a63d8' }
  },
  shimmer: {
    stage: { top: '#130a2c', bottom: '#3a1a78', light: '#46e3ff', accent: '#ff4fd8', particles: 'glitch' },
    page: {
      bg: '#140b2e', surface: '#22134c', text: '#ece8ff', muted: '#aaa0d8', accent: '#46e3ff', accent2: '#ff4fd8', line: 'rgba(70,227,255,0.3)', onAccent: '#140b2e',
      headingFont: '"Pixelify Sans", "Noto Sans SC", sans-serif', bodyFont: '"Chakra Petch", "Noto Sans SC", sans-serif', headingWeight: 600, radius: '0',
      texture: 'repeating-linear-gradient(0deg, rgba(70,227,255,0.045) 0 1px, transparent 1px 4px), radial-gradient(ellipse at 50% 0%, #2c1766 0%, #140b2e 60%)'
    },
    vii: { src: '/img/brand/vii-shimmer-color.webp', size: 1254, letterBox: { x: 115, y: 277, w: 995, h: 683 }, layers: { building: '/img/brand/vii-shimmer-empty-v2.webp', chars: [{ src: '/img/brand/chars/shimmer-char.webp', blink: '/img/brand/chars/shimmer-char-blink.webp', x: 456, y: 648, w: 45 }] }, hero: { x: 430, y: 566, w: 74, h: 86, tx: 757, ty: 470 } },
    icon: { a: '#46e3ff', c: '#ff4fd8' }
  },
  steam: {
    stage: { top: '#16202d', bottom: '#1f3147', light: '#66c0f4', accent: '#a4d007', particles: 'data' },
    page: {
      bg: '#1b2838', surface: '#16202d', text: '#dfe7ee', muted: '#8f98a0', accent: '#66c0f4', accent2: '#a4d007', line: 'rgba(102,192,244,0.22)', onAccent: '#0e1a26',
      headingFont: 'Barlow, "Noto Sans SC", sans-serif', bodyFont: 'Barlow, "Noto Sans SC", sans-serif', headingWeight: 700, radius: '3px',
      texture: 'linear-gradient(180deg, #171a21 0, #171a21 0, #1b2838 420px, #1b2838 100%)'
    },
    // vii-collector-v05: the Steam-avatar critter on a transparent background (chosen 11-28).
    vii: { src: '/img/brand/vii-collector-v05.webp', size: 1254, letterBox: { x: 75, y: 203, w: 1100, h: 830 }, layers: { building: '/img/brand/vii-collector-empty-v2.webp', chars: [{ src: '/img/brand/chars/collector-char-v2.webp', x: 438, y: 713, w: 230 }] }, hero: { x: 370, y: 550, w: 134, h: 146, tx: 790, ty: 480 } },
    icon: { a: '#66c0f4', c: '#a4d007' }
  },
  magnetwin: {
    stage: { top: '#111111', bottom: '#2a2a2a', light: '#d8443a', accent: '#3a6fd8', particles: 'field' },
    page: {
      bg: '#0e0e0f', surface: '#171718', text: '#f2f2f2', muted: '#9a9a9a', accent: '#d8443a', accent2: '#3a6fd8', line: 'rgba(242,242,242,0.2)', onAccent: '#ffffff',
      headingFont: '"Big Shoulders Display", "ZCOOL QingKe HuangYou", "Noto Sans SC", sans-serif', bodyFont: '"Chakra Petch", "Noto Sans SC", sans-serif', headingWeight: 800, radius: '0',
      // Plain near-black: the page draws its own magnetic field lines on top (MagnetField).
      texture: 'radial-gradient(ellipse at 50% 0%, #19191a 0%, #0e0e0f 70%)'
    },
    // v02-a (11-28): several red-to-blue field lines between the two stars. Letter box excludes the stars, spires and fog.
    vii: { src: '/img/brand/vii-magnetwin-v02-a.webp', size: 1254, letterBox: { x: 105, y: 210, w: 1015, h: 790 }, layers: { building: '/img/brand/vii-magnetwin-v02-a-empty-v2-nolines.webp', chars: [{ src: '/img/brand/chars/magnetwin-char.webp', blink: '/img/brand/chars/magnetwin-char-blink.webp', x: 426, y: 712, w: 47 }] }, field: { from: { x: 225, y: 165 }, to: { x: 1022, y: 165 } }, hero: { x: 378, y: 580, w: 100, h: 138, tx: 745, ty: 470 } },
    icon: { a: '#d8443a', c: '#3a6fd8' }
  },
  // Trading as a Mage: the game's quill-and-wash look. Parchment, ink brown, wood; accents for rise red, fall green,
  // crystal-ball violet and coin gold.
  mage: {
    stage: { top: '#2a1d14', bottom: '#5a3d28', light: '#e0b24a', accent: '#6b5fc7', particles: 'mote' },
    page: {
      bg: '#e8d9b5', surface: '#f2e6c8', text: '#3b2a1e', muted: '#7a6450', accent: '#8a5a3b', accent2: '#6b5fc7', line: 'rgba(59,42,30,0.22)', onAccent: '#f2e6c8',
      headingFont: '"ZCOOL KuaiLe", "Noto Sans SC", sans-serif', bodyFont: '"Noto Sans SC", "Chakra Petch", sans-serif', headingWeight: 400, radius: '4px',
      texture: 'radial-gradient(ellipse at 30% 10%, #f3e7c6 0%, #e8d9b5 55%, #dcc9a0 100%)'
    },
    vii: { src: '/img/brand/vii-mage.webp', size: 1254, letterBox: { x: 70, y: 244, w: 1050, h: 846 }, layers: { building: '/img/brand/vii-mage-empty-v2.webp', chars: [{ src: '/img/brand/chars/mage-char.webp', blink: '/img/brand/chars/mage-char-blink.webp', x: 400, y: 710, w: 130 }] }, hero: { x: 330, y: 525, w: 160, h: 185, tx: 760, ty: 470 } },
    icon: { a: '#e0b24a', c: '#6b5fc7' }
  },
  nsh: {
    stage: { top: '#0b1a18', bottom: '#173a34', light: '#4fc1a6', accent: '#c8452f', particles: 'leaf' },
    page: {
      bg: '#0f1f1d', surface: '#16302c', text: '#eef1e8', muted: '#9fb6ad', accent: '#4fc1a6', accent2: '#c8452f', line: 'rgba(79,193,166,0.3)', onAccent: '#0f1f1d',
      headingFont: '"Noto Serif SC", serif', bodyFont: '"Noto Sans SC", "Chakra Petch", sans-serif', headingWeight: 700, radius: '2px',
      // Ripples only behind the page head: a solid fade covers them before the body text starts.
      texture: `linear-gradient(180deg, rgba(15,31,29,0) 0, rgba(15,31,29,0) 380px, #0f1f1d 640px), ${ripples}, linear-gradient(180deg, #13302b 0%, #0f1f1d 55%)`
    },
    // vii-nishuihan-v03 (= v03-b, chosen 11-28). Letter box: roofs to stone bases; water and arrow rain spill outside.
    vii: { src: '/img/brand/vii-nishuihan-v03.webp', size: 1254, letterBox: { x: 60, y: 210, w: 1085, h: 715 }, layers: { building: '/img/brand/vii-nishuihan-empty-v2.webp', chars: [{ src: '/img/brand/chars/nishuihan-char.webp', blink: '/img/brand/chars/nishuihan-char-blink.webp', x: 376, y: 651, w: 87 }, { src: '/img/brand/chars/nishuihan-dog.webp', blink: '/img/brand/chars/nishuihan-dog-blink.webp', x: 472, y: 651, w: 51 }] }, hero: { x: 330, y: 505, w: 176, h: 152, tx: 752, ty: 450 } },
    icon: { a: '#4fc1a6', c: '#c8452f' }
  },
  // P14: the two USC Games team projects. P14b: they share one VII, the USC Trojans building (red brick, cardinal and
  // gold, a flag on the V) with Seven in a plumed helmet holding a controller. Edge specks and the soft fringe cleaned.
  // The Dreamcatchers: a candle-lit room in a nightmare; warm orb light on near-black.
  dreamcatcher: {
    stage: { top: '#0d0b09', bottom: '#2a2118', light: '#f0c36d', accent: '#8fa8c8', particles: 'dust' },
    page: {
      bg: '#12100d', surface: '#1d1a15', text: '#eee7da', muted: '#aaa192', accent: '#f0c36d', accent2: '#8fa8c8', line: 'rgba(240,195,109,0.24)', onAccent: '#12100d',
      headingFont: '"Alegreya Sans", "Noto Sans SC", sans-serif', bodyFont: '"Alegreya Sans", "Noto Sans SC", sans-serif', headingWeight: 700, radius: '2px',
      texture: 'radial-gradient(ellipse at 30% 0%, rgba(240,195,109,0.10) 0%, rgba(18,16,13,0) 55%), linear-gradient(180deg, #17130f 0%, #12100d 60%)'
    },
    vii: uscVii,
    icon: { a: '#f0c36d', c: '#8fa8c8' }
  },
  // Zero Conspiracies: the menu's slate-blue folder on a tan city map, with the yellow Continue button.
  zero: {
    stage: { top: '#1e2738', bottom: '#3b4862', light: '#f2c94c', accent: '#d9534f', particles: 'data' },
    page: {
      bg: '#232c3d', surface: '#2e3a50', text: '#f4eee0', muted: '#bdb6a6', accent: '#f2c94c', accent2: '#e0715f', line: 'rgba(242,201,76,0.26)', onAccent: '#232c3d',
      headingFont: 'Barlow, "Noto Sans SC", sans-serif', bodyFont: 'Barlow, "Noto Sans SC", sans-serif', headingWeight: 700, radius: '4px',
      texture: 'linear-gradient(180deg, #2a3448 0%, #232c3d 50%)'
    },
    vii: uscVii,
    icon: { a: '#f2c94c', c: '#e0715f' }
  },
  // P14b: Engine & Tech. Blueprint blue on graphite, the side-quest note's colour brightened for a dark page.
  engine: {
    stage: { top: '#0d131c', bottom: '#1b2a3d', light: '#5fb3ff', accent: '#f2a541', particles: 'data' },
    page: {
      bg: '#10161f', surface: '#18212d', text: '#e8edf2', muted: '#9aa8b8', accent: '#5fb3ff', accent2: '#f2a541', line: 'rgba(95,179,255,0.24)', onAccent: '#10161f',
      headingFont: '"Chakra Petch", "Noto Sans SC", sans-serif', bodyFont: 'Barlow, "Noto Sans SC", sans-serif', headingWeight: 700, radius: '2px',
      texture: 'repeating-linear-gradient(0deg, rgba(95,179,255,0.035) 0 1px, transparent 1px 32px), repeating-linear-gradient(90deg, rgba(95,179,255,0.035) 0 1px, transparent 1px 32px), linear-gradient(180deg, #131b26 0%, #10161f 60%)'
    },
    // P14c: the engine VII (wireframe V, a camera and its view cone; Seven under an umbrella). The face is hidden by the
    // umbrella, so there is no blink frame: breathing only. Stray cyan specks and the soft glow fringe cleaned.
    vii: { src: '/img/brand/vii-engine.webp', size: 1254, letterBox: { x: 89, y: 275, w: 1052, h: 740 }, layers: { building: '/img/brand/vii-engine-empty.webp', chars: [{ src: '/img/brand/chars/engine-char.webp', x: 434, y: 682, w: 88 }] }, hero: { x: 390, y: 540, w: 88, h: 142, tx: 757, ty: 470 } },
    icon: { a: '#5fb3ff', c: '#f2a541' }
  }
}

export const themeOf = (id: WorldId | null) => themes[id ?? 'none']
