/** Lobby strings added in P9 (minimap, card strip, the hidden co-op raid, the profile entry). */
import type { Localized } from './caseStudies'

type Copy = Record<string, Localized>

export const lc = {
  // Minimap
  map: { en: 'Minimap', zh: '小地图' },
  mapOpen: { en: 'Open the big map', zh: '展开大地图' },
  mapClose: { en: 'Close the map', zh: '关闭地图' },
  mapHint: { en: '', zh: '' },
  mapUnread: { en: 'not read yet', zh: '还没读完' },
  mapRead: { en: 'read', zh: '读完了' },
  mapLocked: { en: 'locked', zh: '未解锁' },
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
  boardSub: { en: 'Engine, research, mini games', zh: '引擎、论文、小游戏' },
  boardWorld: { en: 'Side quests', zh: '支线' },
  boardText: { en: 'Smaller projects off the main road: an engine, a research paper, a handful of classic games.', zh: '主线之外的小项目：一个引擎、一篇论文、几个经典小游戏。' },
  coopName: { en: 'Co-op raid · USC Games', zh: '组队副本 · USC Games' },
  /** Short names for the map, where the two side stops sit close together. */
  coopShort: { en: 'Co-op raid', zh: '组队副本' },
  boardShort: { en: 'Side quests', zh: '支线任务板' },
  coopWorld: { en: 'Hidden raid', zh: '隐藏副本' },
  coopLocked: { en: 'Locked', zh: '未解锁 ' },
  coopClue: { en: 'The clue is in the profile', zh: '线索在档案里' },
  coopText: { en: 'Team projects at USC Games. The games are still in development and nothing is public yet. Come back and explore this area later.', zh: 'USC Games 的团队项目。游戏仍在开发中，信息未公开。前方的区域以后再来探索吧。' },
  coopFound: { en: 'Hidden raid found: USC Games co-op raid', zh: '发现隐藏副本：USC Games 组队副本' },
  enter: { en: 'Enter', zh: '进入' },
  // Player card
  uscLine: { en: 'USC Games · Dreamcatcher / Zero Conspiracies', zh: 'USC Games · Dreamcatcher / Zero Conspiracies' },
  profileHint: { en: '', zh: '' },
  /** The tip on the two secret lines' "?" (same wording on both, never says what it unlocks). */
  tryClick: { en: 'Try clicking', zh: '点一下试试' },
  // Codex
  hiddenSlot: { en: 'Hidden badge: go and find it', zh: '隐藏徽章：去找找' },
  hiddenFound: { en: 'hidden', zh: '隐藏' }
} satisfies Copy
