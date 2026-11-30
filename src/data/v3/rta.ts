/**
 * Return to Azeroth signature sections (P5a-2), sourced read-only from the project:
 * - design/gdd/game-concept.md (§1–§7: concept, loop, pillars, MVP, the systems table),
 * - claude/scene-tools/areas.py (the Northshire mine's named areas, numbered 01–21),
 * - claude/enemy-ai-ranged-impl.md (ranged gnolls, Hogger's ShadowVolley),
 * - EPIC-STORYLINES-PLAN.zh-CN.md (the class paths) and KeyArt/Generated_20260928 (the 10 class posters).
 *
 * - RTA_Northshire_Walkthrough (the final demo) and its chapter captions, for the route and the reward clips.
 *
 * `check: true` = not stated in those files ("待你核").
 */
import type { Localized } from './caseStudies'

export type RtaSystemTag =
  | 'lock' | 'guard' | 'roll' | 'execute' | 'pickup' | 'keyDoor' | 'goldRoll' | 'respawn' | 'stateTree' | 'behaviorTree' | 'phaseInfo'
  | 'classSkill' | 'interrupt' | 'phases'

export const systemTagLabel: Record<RtaSystemTag, Localized> = {
  lock: { en: 'Lock-on', zh: '锁定' },
  guard: { en: 'Guard', zh: '防御' },
  roll: { en: 'Roll', zh: '翻滚' },
  execute: { en: 'Execution', zh: '处决' },
  pickup: { en: 'Pick-ups', zh: '拾取' },
  keyDoor: { en: 'Key door', zh: '钥匙门' },
  goldRoll: { en: 'Gold Roll', zh: '金币 Roll' },
  respawn: { en: 'Death & respawn', zh: '死亡复活' },
  stateTree: { en: 'StateTree', zh: 'StateTree' },
  behaviorTree: { en: 'BehaviorTree', zh: 'BehaviorTree' },
  phaseInfo: { en: 'DT_G_PhaseInfo', zh: 'DT_G_PhaseInfo' },
  classSkill: { en: 'Class skills', zh: '职业技能' },
  interrupt: { en: 'Interrupt', zh: '打断' },
  phases: { en: 'Boss phases', zh: 'Boss 阶段' }
}

export interface MapNode {
  id: string
  /** Chapter of the walkthrough ('' = not in it). */
  chapter: Localized | null
  /** Area numbers in areas.py, only where the match is clear. */
  areas: string
  name: Localized
  /** Position on the drawn cross-section (viewBox 400 × 260). */
  x: number
  y: number
  /** The side path's design intent (P10 §6), shown under "what it teaches" on stops 3 and 4. */
  branch?: Localized
  /** Close-up for the hover preview (a walkthrough frame of this stop). */
  preview: string
  teach: Localized
  systems: RtaSystemTag[]
  /** Reward clip (public/media/rta/<id>, cut by scripts/rta-media.sh); none = coins only. */
  clip?: { src: string; poster: string; title: Localized }
  coins: number
  check?: boolean
}

/** Full paths written out, so scripts/check-assets.mjs can verify each clip. */
const clip = (src: string, en: string, zh: string) => ({ src, poster: `${src}.jpg`, title: { en, zh } })

/**
 * The Northshire route, in the order of the final walkthrough (the YouTube / Bilibili demo): its chapter captions
 * (build/captions.ass) plus design/gdd/. Nothing else. The wake-up is not in the walkthrough or the raw recording.
 */
export const abbey = {
  title: { en: 'Northshire, taken apart', zh: '北郡修道院关卡拆解' },
  lead: {
    en: 'You play an ordinary Stormwind soldier, just back from the Second War, who is taken by gnolls on the way home. You wake in Northshire Mine; your brother has already been tortured to death with dark magic.\nGet out of the mine, escape the gnoll-held Northshire Abbey and carry the bad news back to Stormwind: that is your goal in this demo.',
    zh: '玩家扮演一名刚经历过第二次大战的普通暴风城士兵，回家的半路却被豺狼人劫走。他随后在北郡矿洞里醒来，自己的兄弟已被黑魔法折磨致死。\n逃出这个矿洞，离开被豺狼人占据的北郡修道院，并将这个坏消息带回暴风城，这是玩家在这个Demo里的首要目标。'
  },
  /** The diagram is drawn (not a render of the level): the flow of the final walkthrough, not a scale map. */
  /**
   * Bottom to top (P10 §6, Seven's own structure). Main road 1 → 2 → 5 → 6 → 7: the sealed gate at the bottom; the kobold
   * tunnels (2) and the old shafts (5) share the next layer, 5 to the left of 2; from 5 up to Hogger's den (6); the lift
   * to Northshire Valley (7). Side path 2 → 3 → 4 on the layer above 2, and from 4 you jump down into 5. Stop numbers
   * are the walkthrough's chapter order, which takes the side path.
   */
  diagram: { w: 400, h: 260, alt: { en: 'Northshire in cross-section. Main road: the sealed gate at the bottom (1), up to the kobold tunnels (2), left along the same layer to the far end of the kobold tunnels (5), up to Hogger’s den (6), then the lift to Northshire Valley (7). Side path: from 2 up to the restless dead (3) and the gnoll camp (4), then a jump down from 4 that lands behind the enemies at 5.', zh: '北郡剖面示意。主线：最底层的封锁栅门（1），上到狗头人矿道（2），沿同一层往左到狗头人矿道后半段（5），再往上到霍格巢穴（6），坐升降梯到北郡山谷（7）。岔路：从 2 往上到不安的亡者（3）、豺狼人营地（4），再从 4 跳下，落到 5 的敌人背后。' } },
  /** The route as a graph (points in diagram units, each edge from `a` to `b`). `jump` is one-way, down only. */
  edges: [
    { a: 'gate', b: 'kobold', kind: 'main', pts: [[330, 236], [300, 236], [300, 186]] },
    { a: 'kobold', b: 'shafts', kind: 'main', pts: [[300, 186], [190, 186]] },
    { a: 'kobold', b: 'restless', kind: 'branch', pts: [[300, 186], [300, 136]] },
    { a: 'restless', b: 'gnoll', kind: 'branch', pts: [[300, 136], [150, 136]] },
    { a: 'gnoll', b: 'shafts', kind: 'jump', pts: [[150, 136], [190, 186]] },
    { a: 'shafts', b: 'hogger', kind: 'main', pts: [[190, 186], [60, 186], [60, 88], [130, 88]] },
    { a: 'hogger', b: 'return', kind: 'main', pts: [[130, 88], [252, 88], [252, 32], [290, 32]] }
  ] as { a: string; b: string; kind: 'main' | 'branch' | 'jump'; pts: [number, number][] }[],
  branchSign: { en: 'Side path: loot + a backstab', zh: '岔路：奖励 + 绕后暗杀' },
  branchLabel: { en: 'Why the side path', zh: '这条岔路为什么在这里' },
  baseNote: {
    en: 'The diagram follows the flow of the demo video; it is not a scale map.',
    zh: '示意图按演示视频的流程画，不是比例地图。'
  },
  surfaceLabel: { en: 'Northshire', zh: '北郡' },
  valleyLabel: { en: 'Northshire Valley', zh: '北郡山谷' },
  levelLabels: [{ en: 'Mine · upper', zh: '矿洞 · 上层' }, { en: 'Mine · middle', zh: '矿洞 · 中层' }, { en: 'Mine · deep', zh: '矿洞 · 深层' }, { en: 'Side path', zh: '岔路' }],
  liftLabel: { en: 'Lift', zh: '升降梯' },
  next: { en: 'Next stop', zh: '下一处' },
  restart: { en: 'Back to the start', zh: '回到起点' },
  teachLabel: { en: 'Design intent', zh: '设计思路' },
  systemsLabel: { en: 'Systems', zh: '用到的系统' },
  areasLabel: { en: 'Areas', zh: '区域编号' },
  chapterLabel: { en: 'Walkthrough', zh: '演示章节' },
  reward: { en: 'Reward', zh: '奖励' },
  claim: { en: 'Claim reward', zh: '领取奖励' },
  reading: { en: 'Reading…', zh: '阅读中……' },
  claimed: { en: 'Claimed', zh: '已领取' },
  noClip: { en: 'No footage of this stop yet: the reward is the gold.', zh: '这一处还没有录像，奖励只有金币。' },
  coins: { en: 'Gold', zh: '金币' },
  roll: { en: 'Roll', zh: 'Roll' },
  rollWin: { en: 'over 77: a second share of gold!', zh: '大于 77，再得一份金币！' },
  rollLose: { en: 'not over 77. That’s the game’s real rule.', zh: '没过 77。游戏里就是这条规则。' },
  rollHint: { en: '', zh: '' },
  sound: { en: 'Sound', zh: '开声音' },
  mute: { en: 'Mute', zh: '静音' },
  nodes: [
    {
      id: 'gate',
      chapter: { en: 'I · The Sealed Gate', zh: 'I · 封锁的栅门' },
      areas: '',
      name: { en: 'The sealed gate', zh: '封锁的栅门' },
      // The old "waking up" stop was the same place; merged here (saved claims of 'wake' count for this one).
      x: 330, y: 236, preview: '/img/projects/rta/stops/gate.webp',
      teach: {
        en: 'The gate won’t open. Search the fallen soldier (E to loot), take the mine key, and open the gate into the main mine.',
        zh: '栅门无法直接打开，需要搜阵亡士兵（按 E 拾取），拿到矿洞钥匙，开门进入矿洞主区域。'
      },
      systems: ['pickup', 'keyDoor'],
      clip: clip('/media/rta/gate', 'The sealed gate and the mine key', '栅门与矿洞钥匙'),
      coins: 40
    },
    {
      id: 'kobold',
      chapter: { en: 'II · Kobold Tunnels', zh: 'II · 狗头人矿道' },
      areas: '02–03',
      name: { en: 'Kobold tunnels', zh: '狗头人矿道' },
      x: 300, y: 186, preview: '/img/projects/rta/stops/kobold.webp',
      teach: {
        en: 'A combat tutorial built on the sword-and-shield moveset: lock-on, combos, blocking, dodge rolls and backstabs. The map and a treasure chest also point players toward the side path, for a sense of discovery.',
        zh: '基于剑盾模组的战斗教学，包含锁敌、连段、防御、翻滚和背刺。同时通过地图和宝箱引导玩家发现岔路，增强探索感。'
      },
      systems: ['lock', 'guard', 'roll', 'stateTree'],
      clip: clip('/media/rta/kobold', 'Sword and shield in the kobold tunnels', '狗头人矿道里的剑盾战斗'),
      coins: 40
    },
    {
      id: 'restless',
      chapter: { en: 'III · The Restless Dead', zh: 'III · 不安的亡者' },
      areas: '',
      name: { en: 'The restless dead', zh: '不安的亡者' },
      x: 300, y: 136, preview: '/img/projects/rta/stops/restless.webp',
      teach: {
        en: 'Skeletons mixed with spellcasters: a multi-enemy fight where you pick them off one by one or clear the room with an area skill.',
        zh: '骷髅和施法者混编，多敌人战斗，需要逐个刺杀或用范围型战技清场。'
      },
      branch: {
        en: 'This is the side path. The reward sits on it to make exploring pay, and it carries on to the gnoll camp, where you can drop behind the enemies you would otherwise have to break through head-on.',
        zh: '这里是岔路。奖励放在岔路上，鼓励玩家探索；顺着它走到豺狼人营地，还能绕到背后，暗杀原本需要正面突破的敌人。'
      },
      systems: ['classSkill', 'roll'],
      clip: clip('/media/rta/restless', 'Class skills against skeletons and casters', '职业技能打骷髅和施法者'),
      coins: 40
    },
    {
      id: 'gnoll',
      chapter: { en: 'IV · Gnoll Camp', zh: 'IV · 豺狼人营地' },
      areas: '10',
      name: { en: 'Gnoll camp', zh: '豺狼人营地' },
      x: 150, y: 136, preview: '/img/projects/rta/stops/gnoll.webp',
      teach: {
        en: 'Gnolls and their pet wolves, enemies with different shapes. A warm-up before the boss room (the boss is a gnoll too, with a richer moveset).',
        zh: '豺狼人和它的宠物狼，应对不同形态的敌人，BOSS房门前的练手（BOSS也是豺狼人，攻击模组更丰富）。'
      },
      branch: {
        en: 'The end of the side path. Jump down from here and you land right behind the enemies at (5), a chance to sneak up and assassinate them instead of breaking through head-on from the main road. A treasure chest on the way down rewards exploring.',
        zh: '岔路的尽头。从这里跳下去，正好落在（5）的敌人背后，给潜行暗杀的机会，原本它们要从主线正面突破。同时在跳下过程给玩家宝箱奖励，鼓励探索。'
      },
      systems: ['lock', 'guard', 'roll'],
      clip: clip('/media/rta/gnoll', 'Gnolls in packs', '成群的豺狼人'),
      coins: 40
    },
    {
      id: 'shafts',
      chapter: { en: 'V · The Far Kobold Tunnels', zh: 'V · 狗头人矿道后半段' },
      areas: '',
      name: { en: 'The far kobold tunnels', zh: '狗头人矿道后半段' },
      x: 190, y: 186, preview: '/img/projects/rta/stops/shafts.webp',
      teach: {
        en: 'A powerful gnoll caster holds the passage. Breaking through head-on is hard; take the side path and stab it from behind instead. Watch the caster’s wind-up and recovery and step in to interrupt: a preview of the boss, who casts too.',
        zh: '强大的豺狼人施法者镇守要道，正面突破很难，可通过绕岔路背后刺杀。看准施法者的抬手和后摇上前进攻打断，给玩家预习BOSS（也有施法攻击）。'
      },
      systems: ['interrupt'],
      clip: clip('/media/rta/shafts', 'Interrupting a caster', '打断施法者'),
      coins: 40
    },
    {
      id: 'hogger',
      chapter: { en: 'Hogger’s Den · Boss', zh: '霍格巢穴 · Boss' },
      areas: '13',
      name: { en: 'Hogger’s den', zh: '霍格巢穴' },
      x: 130, y: 88, preview: '/img/projects/rta/stops/hogger.webp',
      teach: {
        en: 'Read the wind-up → dodge roll → punish the boss, over two phases. Every attack was previewed in the earlier gnoll fights, so this checks what you’ve learned. Hogger’s phases and skills are read from DT_G_PhaseInfo and his AI runs on a Behavior Tree. Dying sends you back to the nearest checkpoint.',
        zh: '读前摇 → 翻滚躲避 → 惩罚攻击BOSS；两个阶段。攻击方式都在之前的豺狼人小怪战斗有过预告，检验玩家的学习成果。霍格的阶段和技能从 DT_G_PhaseInfo 读，AI 跑行为树。死了回到最近的存档点。'
      },
      systems: ['roll', 'phases', 'behaviorTree', 'phaseInfo', 'respawn'],
      clip: clip('/media/rta/hogger', 'Hogger: wind-up, dodge, punish', '霍格：读前摇、翻滚、惩罚'),
      coins: 80
    },
    {
      id: 'return',
      chapter: { en: 'VI · Return to Northshire', zh: 'VI · 回到北郡' },
      areas: '14–16',
      name: { en: 'The lift back up', zh: '坐升降梯回地面' },
      x: 290, y: 32, preview: '/img/projects/rta/stops/return.webp',
      teach: {
        en: 'Ride the lift back to the surface and walk into Northshire Valley. End of the level demo.',
        zh: '坐升降梯回到地面，走进北郡山谷，关卡Demo结束。'
      },
      systems: [],
      clip: clip('/media/rta/return', 'Out into Northshire Valley', '走进北郡山谷'),
      coins: 30
    }
  ] as MapNode[]
}

/** Dev demos in order. zh pages embed Bilibili, en pages YouTube, when both exist. */
export const demos = {
  title: { en: 'Dev demos', zh: '开发演示时间线' },
  playHere: { en: 'Play here', zh: '在这里播放' },
  watchOn: { en: 'Watch on', zh: '去看' },
  items: [
    {
      id: 'combat-2026-02',
      date: { en: 'Feb 2026', zh: '2026-02' },
      title: { en: 'Character control and combat prototype', zh: '角色控制和战斗原型' },
      bilibili: 'BV1QTcTzREjj',
      youtube: '',
      // No local copy of this cut: the project cover stands in until it is played.
      poster: '/img/projects/return-to-azeroth-cover-v2.webp'
    },
    {
      id: 'refresh-2026-09',
      date: { en: 'Sep 2026', zh: '2026-09' },
      title: { en: 'Refreshed demo: the full Northshire Mine level', zh: '翻新版演示：完整北郡矿洞关卡流程' },
      bilibili: 'BV1Lgaj6pEvc',
      youtube: 'Kq5FcPYjkuA',
      // A frame of the walkthrough, which is this demo.
      poster: '/img/projects/rta/demo-2026-09.jpg'
    }
  ]
}

/** EPIC-STORYLINES-PLAN v2.1: one path per class, each following a legendary mentor. Concept stage only. */
export const classPaths = {
  title: { en: 'Choose a path', zh: '职业之路' },
  stage: { en: 'Pure concept and design for now, queued after the demo; I’ll pick it up when I have time.\nI love the Warcraft universe and hope to build much more around this prototype one day.', zh: '纯构想和设计阶段，排在Demo之后，有空余时间再捡起来完成。\n我非常喜欢魔兽的世界观，希望以后有机会能围绕这个原型进行更多的创作和开发。\n' },
  lead: {
    en: 'Each class gets its own chapter: follow a legendary mentor through an epic story and become a new legend of that class. The story and the boss fights come first; each chapter’s side mechanic only serves them. Death Knight is the final chapter, open after any path.',
    zh: '每个职业一条“职业之路”：追随一位传奇导师，经历史诗剧情，成长为这个职业新的传奇。重点是剧情和 Boss 战，各篇章的特色玩法只是辅助。死亡骑士是最终章，走完任意一条路都能进入。'
  },
  mentorLabel: { en: 'Mentor', zh: '传奇导师' },
  sideLabel: { en: 'Side mechanic', zh: '辅助玩法' },
  paths: [
    { id: 'warrior', img: '/img/projects/rta/paths/01-warrior.webp', cls: { en: 'Warrior', zh: '战士' }, name: { en: 'Path of Glory', zh: '荣耀之路' }, mentor: { en: 'Varian Wrynn', zh: '瓦里安·乌瑞恩' }, side: { en: 'A combo system (action-game style)', zh: '连招体系（类 ACT）' } },
    { id: 'mage', img: '/img/projects/rta/paths/02-mage.webp', cls: { en: 'Mage', zh: '法师' }, name: { en: 'Path of Knowledge', zh: '知识之路' }, mentor: { en: 'Jaina Proudmoore', zh: '吉安娜·普罗德摩尔' }, side: { en: 'Spells and teleports; cathartic crowd-clearing', zh: '法术与传送，解压割草' } },
    { id: 'priest', img: '/img/projects/rta/paths/03-priest.webp', cls: { en: 'Priest', zh: '牧师' }, name: { en: 'Path of Redemption', zh: '救赎之路' }, mentor: { en: 'Archbishop Benedictus', zh: '本尼迪塔斯大主教' }, side: { en: 'NPC dialogue and reputation; healing', zh: 'NPC 对话与声望，治疗' } },
    { id: 'rogue', img: '/img/projects/rta/paths/04-rogue.webp', cls: { en: 'Rogue', zh: '盗贼' }, name: { en: 'Path of Shadows', zh: '隐匿之路' }, mentor: { en: 'Valeera Sanguinar', zh: '瓦莉拉·萨古纳尔' }, side: { en: 'Stealth puzzles, assassination and investigation', zh: '潜行解谜，暗杀与调查' } },
    { id: 'hunter', img: '/img/projects/rta/paths/05-hunter.webp', cls: { en: 'Hunter', zh: '猎人' }, name: { en: 'Path of the Wild', zh: '荒野之路' }, mentor: { en: 'Brann Bronzebeard', zh: '布莱恩·铜须' }, side: { en: 'Survival expeditions; ranged combat and exploration', zh: '生存探险，远程与探索' } },
    { id: 'warlock', img: '/img/projects/rta/paths/06-warlock.webp', cls: { en: 'Warlock', zh: '术士' }, name: { en: 'Path of Temptation', zh: '蛊惑之路' }, mentor: { en: 'Kil’jaeden, as the Deceiver', zh: '基尔加丹（以蛊惑者身份）' }, side: { en: 'Raising and controlling demon pets', zh: '恶魔宠物养成与掌控' } },
    { id: 'druid', img: '/img/projects/rta/paths/07-druid.webp', cls: { en: 'Druid', zh: '德鲁伊' }, name: { en: 'Path of the Dream', zh: '梦境之路' }, mentor: { en: 'Ysera', zh: '伊瑟拉' }, side: { en: 'A nightmare system; hard dream-boss challenges', zh: '梦魇系统，高难度梦境 Boss 挑战' } },
    { id: 'shaman', img: '/img/projects/rta/paths/08-shaman.webp', cls: { en: 'Shaman', zh: '萨满' }, name: { en: 'Path of the Elements', zh: '元素之路' }, mentor: { en: 'Thrall (a cross-faction story)', zh: '萨尔（跨阵营剧情）' }, side: { en: 'Totem tower defence', zh: '图腾塔防' } },
    { id: 'paladin', img: '/img/projects/rta/paths/09-paladin.webp', cls: { en: 'Paladin', zh: '圣骑士' }, name: { en: 'Path of Faith', zh: '信仰之路' }, mentor: { en: 'Tirion Fordring', zh: '提里奥·弗丁' }, side: { en: 'Protect and choose: escorts and sieges; faith powers the Light', zh: '守护与抉择：护送 / 守城，信仰值影响圣光强度' } },
    { id: 'dk', img: '/img/projects/rta/paths/10-deathknight.webp', cls: { en: 'Death Knight (final chapter)', zh: '死亡骑士（最终章）' }, name: { en: 'Path of the Damned', zh: '亡者之路' }, mentor: { en: 'None. The nemesis: the Lich King, Ner’zhul', zh: '无（宿敌：巫妖王耐奥祖）' }, side: { en: 'To be decided', zh: '待定' } }
  ]
}
