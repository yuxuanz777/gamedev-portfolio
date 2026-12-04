/** Lobby strings added in P9 (minimap, card strip, the hidden co-op raid, the profile entry). */
import type { Localized } from './caseStudies'

type Copy = Record<string, Localized>

export const lc = {
  // Minimap
  map: { en: 'Minimap', zh: '小地图' },
  mapOpen: { en: 'Open the big map', zh: '展开大地图' },
  mapChip: { en: 'Map', zh: '地图' },
  mapClose: { en: 'Close the map', zh: '关闭地图' },
  mapHint: { en: '', zh: '' },
  mapUnread: { en: 'not read yet', zh: '还没读完' },
  mapRead: { en: 'read', zh: '读完了' },
  mapLocked: { en: '', zh: '' },
  world1: { en: 'World 1', zh: '世界 1' },
  world2: { en: 'World 2', zh: '世界 2' },
  sideRow: { en: 'Off the main road', zh: '主线之外' },
  legendRead: { en: 'Read (gold edge)', zh: '读完（金边）' },
  legendUnread: { en: 'Not read yet', zh: '还没读完' },
  legendLeads: { en: 'Same kind / continues', zh: '同类 / 延续' },
  // Strip
  stripLabel: { en: 'Levels', zh: '关卡' },
  scrollLeft: { en: 'Scroll left', zh: '向左滚' },
  scrollRight: { en: 'Scroll right', zh: '向右滚' },
  // Side cards
  boardName: { en: 'Side-quest board', zh: '支线任务板' },
  boardSub: { en: 'Research, mini games', zh: '论文、小游戏' },
  boardWorld: { en: 'Side quests', zh: '支线' },
  boardText: { en: 'Off the main road: a research paper, a math modeling award, a published short story and a handful of classic games.', zh: '主线之外：一篇论文、一个数学建模奖、一篇发表的小说，和几个经典小游戏。' },
  coopName: { en: 'Team projects · USC Games', zh: '团队项目 · USC Games' },
  /** Short names for the map, where the two side stops sit close together. */
  coopShort: { en: 'Co-op raid', zh: '组队副本' },
  boardShort: { en: 'Side quests', zh: '支线任务板' },
  coopWorld: { en: 'USC Games', zh: 'USC Games' },
  coopLocked: { en: '', zh: '' },
  coopClue: { en: '', zh: '' },
  // P14: the raid is gone (The Dreamcatchers and Zero Conspiracies are ordinary levels); kept for old code paths only.
  coopText: { en: 'Team projects at USC Games: The Dreamcatchers and Zero Conspiracies.', zh: 'USC Games 的团队项目：The Dreamcatchers 和 Zero Conspiracies。' },
  coopFound: { en: '', zh: '' },
  enter: { en: 'Enter', zh: '进入' },
  // Player card
  uscLine: { en: 'USC Games · The Dreamcatchers / Zero Conspiracies', zh: 'USC Games · The Dreamcatchers / Zero Conspiracies' },
  profileHint: { en: '', zh: '' },
  /** The tip on the two secret lines' "?" (same wording on both, never says what it unlocks). */
  tryClick: { en: 'Try clicking', zh: '点一下试试' },
  // Codex
  hiddenSlot: { en: '', zh: '' },
  hiddenFound: { en: '', zh: '' }
} satisfies Copy
