/**
 * Every cinematic timing in one place (ms). Change a number here and the lobby, the level page and the design-lab
 * preview all follow.
 *
 * Enter a level, about 1.8 s:
 *   hop 0.3 → pixel wipe 0.4 → the VII builds up row by row 0.6 → Seven lands in the world's skin 0.2 → title banner 0.3
 * Back to the lobby, about 1.2 s: the same, played backwards and faster.
 */
export const ENTER = {
  hop: 300,
  wipe: 400,
  build: 600,
  land: 200,
  banner: 300
}

/** The enter timeline as marks from 0, used by EnterFrame. */
export const T = (() => {
  const JUMP_END = ENTER.hop
  const WIPE_END = JUMP_END + ENTER.wipe
  const BUILD_END = WIPE_END + ENTER.build
  const LAND = BUILD_END + ENTER.land * 0.6
  const TITLE_IN = BUILD_END + ENTER.land
  const END = TITLE_IN + ENTER.banner
  // The banner sweeps in over 90 ms, holds until 75% of its 0.3 s so it can be read, then sweeps out.
  return { JUMP_END, WIPE_END, BUILD_END, FALL_START: BUILD_END, LAND, TITLE_IN, TITLE_HOLD: TITLE_IN + ENTER.banner * 0.75, END }
})()

/** Back to the lobby (1.2 s): the level's part backwards, then the wipe covers, then the lobby uncovers. */
export const BACK = {
  rewind: 700,
  cover: 250,
  reveal: 250
}

/** Moving between levels ("next level"): a plain wipe out and in. */
export const HOP_WIPE = 340

/** A transition that hasn't finished after this long is ended by force and the destination shown. */
export const FAILSAFE = 3000

/** Seven on the minimap: the longest single walk. */
export const MAP_WALK_MAX = 800
