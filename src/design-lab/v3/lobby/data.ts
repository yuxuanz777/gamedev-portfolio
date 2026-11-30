import type { WorldId } from '../content'

export interface Localized { en: string; zh: string }
export type Loc = 'en' | 'zh'
export const L = (value: Localized, locale: Loc) => value[locale]

/** A badge is one real ability the level proves — the reward is getting to know Seven, not points. */
export interface Badge {
  id: string
  world: WorldId
  glyph: string
  name: Localized
}

export const badges: Badge[] = [
  { id: 'rta-3c', world: 'rta', glyph: '3C', name: { en: 'Character 3C', zh: '角色 3C' } },
  { id: 'rta-combat', world: 'rta', glyph: 'ROL', name: { en: 'Combos and dodge rolls', zh: '连招与翻滚闪避' } },
  { id: 'rta-gas', world: 'rta', glyph: 'BP', name: { en: 'Systems hand-built in Blueprints', zh: '蓝图手搓系统' } },
  { id: 'rta-boss', world: 'rta', glyph: 'AI', name: { en: 'Behavior and State Tree bosses', zh: '行为树 / 状态树 Boss' } },
  { id: 'shimmer-feel', world: 'shimmer', glyph: 'JMP', name: { en: 'Platforming feel', zh: '平台跳跃手感' } },
  { id: 'shimmer-layer', world: 'shimmer', glyph: 'LYR', name: { en: 'Layer-switch mechanic', zh: '位面切换机制' } },
  { id: 'shimmer-jam', world: 'shimmer', glyph: '21D', name: { en: 'Shipped in a 21-day jam', zh: '21 天 Game Jam 交付' } },
  { id: 'steam-market', world: 'steam', glyph: 'MKT', name: { en: 'Economy and market systems', zh: '经济 / 市场系统' } },
  { id: 'steam-proc', world: 'steam', glyph: 'GEN', name: { en: 'Procedural generation', zh: '程序化生成' } },
  { id: 'steam-jam', world: 'steam', glyph: 'LD', name: { en: 'Shipped for Ludum Dare', zh: 'Ludum Dare 交付' } },
  { id: 'mag-iter', world: 'magnetwin', glyph: 'ITR', name: { en: 'Combat rule iteration', zh: '战斗规则迭代' } },
  { id: 'mag-magnet', world: 'magnetwin', glyph: 'MAG', name: { en: 'Magnet mechanic', zh: '磁力机制' } }
]

export const badgesOf = (world: WorldId) => badges.filter((badge) => badge.world === world)

/** World 1 = finished games, world 2 = Magnetwin (under construction). */
export const worldGroups: { world: number; name: Localized; levels: WorldId[] }[] = [
  { world: 1, name: { en: 'World 1: finished games', zh: '世界 1：已完成的作品' }, levels: ['rta', 'shimmer', 'steam'] },
  { world: 2, name: { en: 'World 2: under construction', zh: '世界 2：施工中' }, levels: ['magnetwin'] }
]
export const clearableLevels: WorldId[] = ['rta', 'shimmer', 'steam']

export const genre: Record<WorldId, Localized> = {
  rta: { en: 'Souls-like action RPG', zh: '类魂动作 RPG' },
  shimmer: { en: '2D platformer', zh: '2D 平台冒险' },
  steam: { en: 'Strategy sim', zh: '策略模拟' },
  magnetwin: { en: 'Magnet action', zh: '磁力动作' }
}

/** Stage skin per world: sky gradient, key light, and the ambient particle behaviour. */
export interface StageTheme {
  top: string
  bottom: string
  light: string
  accent: string
  particles: 'mote' | 'glitch' | 'data' | 'field' | 'dust'
}
export const stageThemes: Record<WorldId | 'none', StageTheme> = {
  none: { top: '#141830', bottom: '#1d2240', light: '#3a63d8', accent: '#9ca2c2', particles: 'dust' },
  rta: { top: '#0c1430', bottom: '#1f3672', light: '#f2c46b', accent: '#f2c46b', particles: 'mote' },
  shimmer: { top: '#130a2c', bottom: '#3a1a78', light: '#46e3ff', accent: '#ff4fd8', particles: 'glitch' },
  steam: { top: '#0a121c', bottom: '#1b2838', light: '#66c0f4', accent: '#a4d007', particles: 'data' },
  magnetwin: { top: '#111111', bottom: '#2a2a2a', light: '#d8443a', accent: '#3a6fd8', particles: 'field' }
}

/** Where the little hero stands inside each 1254px VII icon (image-native coordinates). */
export interface HeroBox { x: number; y: number; w: number; h: number; tx: number; ty: number }
export const heroBoxes: Partial<Record<WorldId, HeroBox>> = {
  // tx/ty: the doorway in the first I tower the hero jumps into.
  rta: { x: 362, y: 540, w: 122, h: 122, tx: 761, ty: 470 },
  shimmer: { x: 430, y: 566, w: 74, h: 86, tx: 757, ty: 470 },
  steam: { x: 380, y: 545, w: 130, h: 148, tx: 790, ty: 480 }
}

/** Real content only; drawn from the project's existing write-up. */
export interface LevelSection {
  id: string
  title: Localized
  body: Localized
  badge?: string
}

export const rtaSections: LevelSection[] = [
  {
    id: 'overview',
    title: { en: 'The level', zh: '这一关' },
    body: {
      en: 'Return to Azeroth is a Warcraft fan-made action RPG that reframes the IP in a Souls-like combat structure. I own both the design and the technical implementation of this personal Unreal Engine 5 project, and I write the design and technical documents that keep its architecture aligned with the combat goals.',
      zh: '《重返艾泽拉斯》是一款魔兽同人动作 RPG，用类魂战斗框架重新演绎原作。这个 Unreal Engine 5 个人项目的设计和技术实现都由我负责；我也编写设计与技术文档，让项目架构始终服务于战斗目标。'
    }
  },
  {
    id: '3c',
    title: { en: 'Character 3C', zh: '角色 3C' },
    body: {
      en: 'Responsive character 3C, hand-built in Blueprints.',
      zh: '灵敏的角色 3C，全部在蓝图里手搓。'
    },
    badge: 'rta-3c'
  },
  {
    id: 'combat',
    title: { en: 'Combos and dodge rolls', zh: '连招与翻滚闪避' },
    body: {
      en: 'Dynamic combo attacks and multidirectional dodge rolls, built the same way: all in Blueprints, no C++.',
      zh: '动态连招与多方向翻滚闪避，同样全部用蓝图实现，没有用 C++。'
    },
    badge: 'rta-combat'
  },
  {
    id: 'gas',
    title: { en: 'Levels, items and skills', zh: '关卡、物品与技能' },
    body: {
      en: 'On top of the combat foundation I am now building playable levels, an item system and a skill system.',
      zh: '在这套战斗地基上，我正在制作可游玩的关卡、物品系统和技能系统。'
    },
    badge: 'rta-gas'
  },
  {
    id: 'boss',
    title: { en: 'Boss phases and enemy AI', zh: 'Boss 阶段与敌人 AI' },
    body: {
      en: 'Boss phases and enemy AI run on Behavior Trees and State Trees.',
      zh: 'Boss 阶段和敌人 AI 由行为树与状态树实现。'
    },
    badge: 'rta-boss'
  }
]

export const rtaResult = {
  period: { en: '2026 – present', zh: '2026 年至今' },
  role: { en: 'Design and engineering, personal project', zh: '设计与实现，个人项目' },
  engine: 'Unreal Engine 5 / Blueprint',
  video: 'Kq5FcPYjkuA'
}

/** Notes for the debug view (backtick): why each piece of UI is the way it is. */
export const debugNotes: Record<string, Localized> = {
  stage: {
    en: 'The stage fills the first screen: drop visitors into a level-select they already know, then give facts.',
    zh: '舞台占满首屏：先把人放进熟悉的“选关”语境，再给信息。'
  },
  player: {
    en: 'Collapsed, the player card keeps only name, role and NetEase, so a recruiter sees the industry line in 3 seconds.',
    zh: '玩家卡收起时只留名字、定位和网易经历，招聘方 3 秒内能看到行业经历。'
  },
  codex: {
    en: 'Reward = knowing me. Each badge is a real ability; nothing is ever locked behind it.',
    zh: '奖励 = 对我的认识。每枚徽章是一项做过的真实能力，不锁任何内容。'
  },
  skip: {
    en: 'Skip cinematics, like a cutscene skip. On by default under reduced motion.',
    zh: '跳过演出，像过场动画的跳过键。系统开了“减少动效”时默认打开。'
  },
  levels: {
    en: 'The cursor jumps in steps(3): discrete like a d-pad, not smooth like a mouse.',
    zh: '选框用 steps(3) 跳格：像方向键的离散输入，而不是鼠标的连续感。'
  },
  enter: {
    en: 'Press = 2 frozen frames + 2px shake. Confirmation feel only on the player’s own input.',
    zh: '按下 = 顿帧 2 帧 + 2px 轻震。确认手感只在玩家主动操作时出现。'
  },
  construction: {
    en: 'Under construction is not locked: you can walk in, the scaffold style explains the state.',
    zh: '施工中不是锁：可以进去，用脚手架样式说明状态。'
  },
  pickups: {
    en: 'Drops queue outside the reading column: no full-screen popups, nothing covers the text.',
    zh: '掉落在正文外侧排队：不弹全屏，不挡正文。'
  },
  result: {
    en: 'The result screen holds only real data: period, role, engine. No invented scores.',
    zh: '结算只放真实数据：周期、职责、引擎，不编分数。'
  }
}

export const lobbyText = {
  en: {
    codex: 'Ability codex',
    skip: 'Skip cinematics',
    sound: 'Sound',
    reset: 'Reset save',
    resetConfirm: 'Clear all progress?',
    resetYes: 'Reset',
    resetNo: 'Cancel',
    system: 'System',
    debug: 'Debug view',
    enter: 'Enter level',
    enterSite: 'Enter the site',
    back: 'Back to lobby',
    next: 'Next level',
    statusCleared: 'Cleared',
    statusNew: 'New',
    statusVisited: 'In progress',
    statusBuilding: 'Under construction',
    badgesCount: (got: number, all: number) => `Badges ${got}/${all}`,
    choose: 'Choose a world',
    controlsChoose: 'choose',
    controlsEnter: 'enter',
    controlsBack: 'back',
    controlsDebug: 'debug',
    pickups: 'Pickups',
    pickupNew: 'Badge',
    result: 'Level clear',
    resultBadges: 'Badges from this level',
    period: 'Period',
    role: 'Role',
    engine: 'Engine',
    video: 'Gameplay demo',
    playVideo: 'Play video (YouTube)',
    placeholder: 'This level is built in P3. For now it is a placeholder page.',
    construction: 'Under construction. The page and the VII icon are still being made.',
    willDrop: 'Badges this level will drop',
    reward: 'Final reward',
    rewardBody: 'Every finished world cleared. Here is the rest of me:',
    rewardResume: 'Resume',
    rewardContact: 'Contact',
    debugClearAll: 'Clear all levels (debug)',
    progress: (done: number, all: number) => `${done} of ${all} sections read`,
    gamepad: 'Gamepad connected'
  },
  zh: {
    codex: '能力图鉴',
    skip: '跳过演出',
    sound: '音效',
    reset: '重置存档',
    resetConfirm: '清空所有进度？',
    resetYes: '重置',
    resetNo: '取消',
    system: '系统',
    debug: '调试视图',
    enter: '进入关卡',
    enterSite: '进入工地',
    back: '回大厅',
    next: '下一关',
    statusCleared: '已通关',
    statusNew: '新',
    statusVisited: '进行中',
    statusBuilding: '施工中',
    badgesCount: (got: number, all: number) => `徽章 ${got}/${all}`,
    choose: '选择一个世界',
    controlsChoose: '选关',
    controlsEnter: '进入',
    controlsBack: '返回',
    controlsDebug: '调试',
    pickups: '拾取栏',
    pickupNew: '获得徽章',
    result: '关卡结算',
    resultBadges: '本关获得的徽章',
    period: '开发周期',
    role: '职责',
    engine: '引擎',
    video: '实机演示',
    playVideo: '播放视频（YouTube）',
    placeholder: '这一关的内容在 P3 阶段制作，现在是占位页。',
    construction: '施工中：页面和 VII 图标都还在做。',
    willDrop: '这一关会掉落的徽章',
    reward: '最终奖励',
    rewardBody: '已完成的世界全部通关。剩下的我都在这里：',
    rewardResume: '简历',
    rewardContact: '联系方式',
    debugClearAll: '全部通关（调试）',
    progress: (done: number, all: number) => `已读 ${done}/${all} 节`,
    gamepad: '已连接手柄'
  }
}
