/**
 * The lobby's minimap (P9 §1.2): the branching route drawn small in a 200 × 200 circle.
 * World 1 down the left, world 2 down the right, two links across, the side cards along the bottom.
 */
import type { Localized, WorldId } from './caseStudies'

export type RouteId = WorldId | 'board' | 'coop'

export interface MapNode { id: RouteId; x: number; y: number }
export const mapNodes: MapNode[] = [
  { id: 'rta', x: 58, y: 60 },
  { id: 'shimmer', x: 58, y: 97 },
  { id: 'steam', x: 58, y: 134 },
  { id: 'magnetwin', x: 142, y: 60 },
  { id: 'mage', x: 142, y: 134 },
  { id: 'board', x: 78, y: 164 },
  { id: 'coop', x: 122, y: 164 },
  { id: 'nsh', x: 100, y: 26 }
]

/** Paths Seven can walk. The two cross links count; the hidden level's path only once it is found. */
export const mapEdges: [RouteId, RouteId][] = [
  ['rta', 'shimmer'],
  ['shimmer', 'steam'],
  ['steam', 'board'],
  ['board', 'coop'],
  ['coop', 'mage'],
  ['rta', 'magnetwin'],
  ['steam', 'mage'],
  ['rta', 'nsh'],
  ['nsh', 'magnetwin']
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

/** The strip's order, left to right (the hidden level appears after world 2 once found). */
export const stripOrder: RouteId[] = ['rta', 'shimmer', 'steam', 'magnetwin', 'mage', 'nsh', 'coop', 'board']
