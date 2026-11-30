/**
 * "Ahead of the paper": the site's own simplified price model for the Trading as a Mage mini-game. A demo model,
 * not the game's code or numbers. Each event runs: omen → informed money drifts the price → the news jumps it →
 * late buyers overshoot → it falls back. A rumour has no omen: it jumps, then gives it all back.
 */
import type { Localized } from './caseStudies'

export interface OmenEvent {
  id: string
  /** +1 good news, −1 bad news. */
  dir: 1 | -1
  rumour?: boolean
  /** Ticks (one tick = one second of play). */
  omenAt: number | null
  newsAt: number
  omen: Localized | null
  news: Localized
}

export const OMEN_MODEL = {
  ticks: 60,
  /** Sub-steps per tick, for a smoothly forming candle. */
  substeps: 4,
  start: 100,
  /** Random walk per tick, as a fraction of price. */
  noise: 0.004,
  /** Informed drift from omen to news (total, fraction), shaped by an ease-in curve: slow, then faster. */
  informed: 0.05,
  /** The news candle(s): jump size and how many ticks it takes. */
  jump: 0.08,
  jumpTicks: 2,
  /** Late buyers after the news, then the fall back. */
  overshoot: 0.035,
  overshootTicks: 3,
  retrace: 0.06,
  retraceTicks: 7,
  rumourJump: 0.06,
  rumourRevertTicks: 6,
  /** Far Sight: the omen shows this many ticks after it happens without it (and blurred), at once and clear with it. */
  omenDelay: 3,
  farSightUses: 2,
  timeStopUses: 3,
  /** Inspector's attention: starts here, each Time Stop adds this, and at 100 the session ends early. */
  attentionStart: 20,
  attentionPerStop: 30,
  /** A buy within this many ticks after the news counts as chasing it. */
  chaseWindow: 8,
  stock: { en: 'Dragonscale Mining', zh: '龙鳞矿业' },
  events: [
    {
      id: 'smoke',
      dir: 1,
      omenAt: 7,
      newsAt: 17,
      omen: { en: 'Black smoke rising from the eastern hills', zh: '东边山上冒黑烟' },
      news: { en: 'EXTRA: the dragon is awake — scale veins exposed, the mines reopen', zh: '号外：东山的龙醒了，龙鳞矿脉露出地面，矿场复工' }
    },
    {
      id: 'rumour',
      dir: 1,
      rumour: true,
      omenAt: null,
      newsAt: 31,
      omen: null,
      news: { en: 'EXTRA: a rumour says the Academy will buy up every scale', zh: '号外：有传言说学院要收购所有龙鳞' }
    },
    {
      id: 'owls',
      dir: -1,
      omenAt: 39,
      newsAt: 49,
      omen: { en: 'Every owl at the docks is flying north', zh: '码头的猫头鹰都往北飞' },
      news: { en: 'EXTRA: the northern port is closed — no ships, no scale', zh: '号外：北港封港，龙鳞运不出去' }
    }
  ] as OmenEvent[]
}
