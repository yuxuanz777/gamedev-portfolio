/**
 * The lobby's minimap (P9 §1.2): the branching route drawn small in a 200 × 200 circle.
 */
import type { Localized, WorldId } from './caseStudies'

export type RouteId = WorldId | 'board' | 'coop'

export interface MapNode { id: RouteId; x: number; y: number }
/**
 * P14: two rows, like the lobby's sections. Top: Professional & Team (left to right in lobby order). Bottom: Solo,
 * arranged so the two "same kind" links run left to right (RtA → Magnetwin, Steam → Mage). The side-quest board
 * hangs below. The hidden raid is gone. P14b: Engine & Tech sits beside the board on the bottom row.
 */
export const mapNodes: MapNode[] = [
  { id: 'nsh', x: 40, y: 72 },
  { id: 'dreamcatcher', x: 80, y: 72 },
  { id: 'zero', x: 120, y: 72 },
  { id: 'shimmer', x: 160, y: 72 },
  { id: 'rta', x: 40, y: 122 },
  { id: 'magnetwin', x: 80, y: 122 },
  { id: 'steam', x: 120, y: 122 },
  { id: 'mage', x: 160, y: 122 },
  { id: 'engine', x: 70, y: 162 },
  { id: 'board', x: 130, y: 162 }
]

/** Short names for the big map, where four stops share a row. */
export const mapShort: Partial<Record<RouteId, Localized>> = {
  nsh: { en: 'Justice\nOnline', zh: '逆水寒' },
  dreamcatcher: { en: 'The\nDreamcatchers', zh: 'The\nDreamcatchers' },
  zero: { en: 'Zero Consp.', zh: 'Zero' },
  shimmer: { en: 'Shimmer', zh: 'Shimmer' },
  rta: { en: 'Azeroth', zh: '重返艾泽' },
  magnetwin: { en: 'Magnetwin', zh: '磁生双刃' },
  steam: { en: 'Steam Sim', zh: 'Steam 模拟' },
  mage: { en: 'Mage', zh: '学魔法' },
  engine: { en: 'Engine', zh: '引擎优化' }
}

/** Paths Seven can walk (the two cross links count). */
export const mapEdges: [RouteId, RouteId][] = [
  ['nsh', 'dreamcatcher'],
  ['dreamcatcher', 'zero'],
  ['zero', 'shimmer'],
  ['nsh', 'rta'],
  ['shimmer', 'mage'],
  ['rta', 'magnetwin'],
  ['magnetwin', 'steam'],
  ['steam', 'mage'],
  ['magnetwin', 'engine'],
  ['engine', 'board'],
  ['steam', 'board']
]

/** "Same kind / carried on": dashed with a small arrow, a line of why on hover. */
export const crossLinks: { key: string; a: RouteId; b: RouteId; why: Localized }[] = [
  {
    key: 'rta>magnetwin',
    a: 'rta',
    b: 'magnetwin',
    why: { en: 'UE5 action combat again: from all hand-built Blueprints to C++ with an AI-assisted workflow.', zh: '同样是 UE5 动作战斗，从全蓝图手搓走到 C++ + AI 协作。' }
  },
  {
    key: 'steam>mage',
    a: 'steam',
    b: 'mage',
    why: { en: 'Both are about trading. Steam Simulator’s prices wander procedurally; Trading as a Mage’s prices are driven by world events and who knows first.', zh: '同样是买卖和市场：Steam 模拟器的价格是程序化波动，《老实学魔法，很枯燥吧？》的价格由世界里发生的事和信息差推动。' }
  }
]

/** The lobby's order, top to bottom (P14 §2). */
export const stripOrder: RouteId[] = ['nsh', 'dreamcatcher', 'zero', 'shimmer', 'magnetwin', 'rta', 'mage', 'steam', 'engine', 'board']
