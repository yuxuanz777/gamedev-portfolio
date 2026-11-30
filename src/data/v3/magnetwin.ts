/**
 * Magnetwin level page (P4): "a combat system that kept getting overturned".
 *
 * Copy is the p4-task §6 draft (Chinese by Cowork, English written to match). Every section is a draft until Seven
 * confirms it. `check: true` = Cowork inferred it from the project docs ("待你核"); `fill: true` = Seven still has to
 * supply it ("待你补"). The debug view (backtick) lists every unchecked item.
 */
import type { Localized } from './caseStudies'

export type Outcome = 'kept' | 'changed' | 'dropped' | 'testing'

export interface JourneyClip { id: string; label: Localized; src: string }
export interface JourneyStep {
  id: string
  /** "01" … "07", "NOW". */
  num: string
  title: Localized
  problem: Localized | null
  tried: Localized
  result: Localized | null
  outcome: Outcome | null
  /** More than one clip = tabs. */
  clips: JourneyClip[]
  check?: boolean
  fill?: boolean
}
/** `hidden`: kept in the data but not shown (P13b: never confirmed by Seven). */
export interface GiveUp { text: Localized; check?: boolean; hidden?: boolean }
export interface MakingItem { icon: 'asset' | 'tree' | 'mailbox' | 'check'; title: Localized; text: Localized }
/**
 * `cover`: a local copy (public/media/magnetwin/devlog/, never hot-linked). `standIn`: the platform cover couldn't be
 * fetched yet, so this is a Magnetwin frame standing in; replacing the file is all it takes.
 */
export interface DevlogLink { title: string; /** English gloss of the original Chinese title, shown under it on English pages (P11). */ en?: string; duration: string; bilibili: string; douyin: string; cover: string; standIn?: boolean }

/** Full paths written out, so scripts/check-assets.mjs can verify every .mp4 / .webm exists. */
const clip = (src: string, en: string, zh: string): JourneyClip => ({ id: src.split('/').pop()!, src, label: { en, zh } })

export const magnetwin = {
  titleZh: '磁生双刃',
  titleEn: 'Magnetwin',
  line: {
    en: 'Left click is the positive pole, right click the negative. Like repels, unlike attracts: ARPG combat beyond swords and halberds.',
    zh: '左键正极、右键负极，同斥异吸——探索剑戟之外的ARPG战斗。'
  },
  sub: {
    en: 'A solo UE5 prototype. This page records how I kept tearing down and rethinking its combat system.',
    zh: '个人开发的 UE5 原型。本页记录了我对这套战斗系统反复推翻、探索的过程。'
  },
  heroClip: { src: '/media/magnetwin/hero-loop', poster: '/media/magnetwin/hero-loop.jpg', title: { en: 'Bare-hand magnet combat, current build', zh: '空手控磁的当前版本演示' } },
  worldLink: { en: 'World', zh: '世界观' },
  worldCta: { en: 'Enter the world →', zh: '进入世界观 →' },
  worldCard: {
    line: { en: 'The twin stars draw closer every second', zh: '双磁星每一秒都在靠近' },
    sub: { en: 'World · three factions · bestiary', zh: '世界观 · 三派 · 怪物图鉴' }
  },
  world: {
    text: {
      en: 'A red and a blue magnet star hang in the sky: the source of all power in this world, whose heroes are porcelain dolls driven by magnetism. Now the two stars are about to merge, and the dolls are doing everything they can to keep them apart. You play a doll pieced together from two halves.',
      zh: '天上有一红一蓝两颗磁星，这是整个世界的力量来源，被磁力驱动的瓷偶则是这个世界的主人公。可如今，这两个磁星要合二为一了，于是瓷偶们开始想方设法阻止它们靠近。玩家扮演的是一具由两半身躯拼合而成的瓷偶。'
    },
    check: false
  },

  journeyTitle: { en: 'The road so far', zh: '探索之路' },
  journeyLead: {
    en: 'A record of the exploration: the problem at the time, what was tried, and how it turned out.',
    zh: '记录探索的过程，包括当时的问题、尝试了什么、结果如何。'
  },
  journey: [
    {
      id: 's1',
      num: '01',
      title: { en: 'Left/right attacks and deflecting attacks', zh: '左右键攻击 + 进攻化解' },
      problem: { en: 'How do positive and negative poles become a way to fight, not just a colour swap?', zh: '怎么让“正负极”变成打架的手段，而不只是换个颜色？' },
      tried: { en: 'Left click attacks with the positive pole, right click with the negative; enemy attacks carry a polarity too, and you meet them with the matching button to deflect them.', zh: '左键打正极、右键打负极；敌人的攻击也带极性，用对应的键迎上去化解。' },
      result: { en: 'Left/right = positive/negative: the core design, kept to this day.', zh: '左右键 = 正负极，保留至今的核心设计。' },
      outcome: 'kept',
      clips: [clip('/media/magnetwin/step1-attack-deflect', 'Attack and deflect', '攻击与化解')]
    },
    {
      id: 's2',
      num: '02',
      title: { en: 'The first Souls-like combat system', zh: '第一版类魂战斗系统' },
      problem: { en: 'Does the rule still hold inside a full boss fight?', zh: '规则放进一场完整的 Boss 战里还成立吗？' },
      tried: { en: 'Beyond a Souls-like boss fight, it set out assassinations, executions, a charged parry-repel and a turn-around.', zh: '类魂 Boss 战之外，还定了暗杀、处决、蓄力弹开和转身。' },
      result: { en: 'Kept assassinations, executions and the answer rule “like poles bounce back, unlike poles stick”. But I wanted to break out of the classic Souls-like, blade-combat framework.', zh: '保留暗杀、处决，以及“同极弹回、异极吸附”的应对规则。但希望能够跳出类魂、剑戟这套经典的战斗框架' },
      outcome: 'changed',
      clips: [clip('/media/magnetwin/step2-first-soulslike', 'Boss fight', 'Boss 战')]
    },
    {
      id: 's3',
      num: '03',
      title: { en: 'Parkour', zh: '跑酷' },
      problem: { en: 'Can magnetism also be a way to move?', zh: '磁力能不能也是移动方式？' },
      tried: { en: 'Running along walls on magnetic plates, a grapple, double jump, bounce pads.', zh: '吸磁极板爬墙跑、钩索、二段跳、弹跳。' },
      result: { en: 'Stealth was dropped; parkour stayed.', zh: '潜行玩法放弃，保留跑酷。' },
      outcome: 'changed',
      clips: [clip('/media/magnetwin/step3-parkour', 'Parkour', '跑酷')]
    },
    {
      id: 's4',
      num: '04',
      title: { en: 'Magnet sandbox · the colossus fight', zh: '磁力沙盒 · 巨像战' },
      problem: { en: 'How do you make magnetism the real core, not just a red-and-blue reskin of blade combat?', zh: '怎么真正体现磁力这个核心元素，而不是剑戟的红蓝光换皮？' },
      tried: { en: 'Polarised crates and steel plates: hold to pull them in, then push them out into enemies. The colossus fight (Qianke) was built only to test environmental combat.', zh: '带极性的箱子、铁板，长按吸过来、再推出去砸敌人；巨像千壳战专门验证环境战。' },
      result: { en: 'Damage came mainly from impacts and the environment, which later turned out to be the wrong direction (see 06).', zh: '伤害主要靠撞击和环境，后来发现走偏了（见 06）。' },
      outcome: 'changed',
      clips: [clip('/media/magnetwin/step4-magnet-sandbox', 'Magnet sandbox', '磁力沙盒'), clip('/media/magnetwin/step4-giant', 'Colossus fight', '巨像战')]
    },
    {
      id: 's5',
      num: '05',
      title: { en: 'Magnet puzzles', zh: '磁力解谜' },
      problem: { en: 'Can the same rule carry puzzles?', zh: '同一条规则能不能撑起解谜？' },
      tried: { en: 'Three puzzle prototypes.', zh: '三个解谜原型。' },
      result: { en: 'All of the puzzle prototypes were kept.', zh: '几个解谜原型都保留了。' },
      outcome: 'kept',
      clips: [clip('/media/magnetwin/step5-magnet-puzzles', 'Puzzle prototypes', '解谜原型')]
    },
    {
      id: 's6',
      num: '06',
      title: { en: 'Different modules per button · shield guard and the environment', zh: '左右攻击模组区分 + 盾卫环境交互' },
      problem: { en: 'Left and right played almost the same: you just pressed whatever colour the enemy showed.', zh: '左右键打起来几乎没差别，敌人出什么色就按什么色。' },
      tried: { en: 'Different modules on each button; the shield guard’s field sword can’t be cut through, so you have to ram it or flip its colour.', zh: '左右键挂不同模组；盾卫的磁场剑砍不动，要撞、要翻色。' },
      result: { en: 'Overturned: beating a boss “required” recolouring and finding the environment, and meeting it for the first time, under pressure, players could hardly find the answer. The means had become the goal.', zh: '推翻：打 Boss“必须”染色找环境，第一次遇到、又紧张的时候，几乎找不到解法——本末倒置。' },
      outcome: 'dropped',
      clips: [clip('/media/magnetwin/step6-modules-shield', 'Modules and shield guard', '模组与盾卫')]
    },
    {
      id: 's7',
      num: '07',
      title: { en: 'Guarding · twin polarity balance bars · throws', zh: '探索格挡 + 正负极双管平衡条 + 投技' },
      problem: { en: 'How can magnetism come into action combat naturally, instead of being cut off from everything outside combat?', zh: '怎么让磁力自然地进入动作战斗，而不是和战斗外的玩法完全割裂？' },
      tried: { en: 'Enemies’ normal attacks have no polarity and are answered with dodges and guards; polarity attacks became throws, broken with F + left/right; red and blue balance bars; an arc slash and a puppet.', zh: '敌人常态攻击无极性，用闪避和格挡应对；正负极攻击做成投技，F + 左 / 右拆投；红蓝两条平衡条；圆弧斩、傀儡。' },
      result: { en: 'Too complex: magnetism actually showed up less. It finally narrowed down to today’s two-stage “bare hands + weapon” combat and “two bars, two states”.', zh: '太过复杂，磁力要素得到体现反而变少了，最后收敛成现在的“空手+武器”双阶段战斗以及“两条两态”。' },
      outcome: 'changed',
      clips: [
        clip('/media/magnetwin/step7a-guard', 'Guard', '格挡'),
        clip('/media/magnetwin/step7b-arc-puppet', 'Arc slash, puppet', '圆弧斩、傀儡'),
        clip('/media/magnetwin/step7c-balance', 'Balance bars', '平衡条'),
        clip('/media/magnetwin/step7d-throw', 'Throws', '投技')
      ]
    },
    {
      id: 'now',
      num: 'NOW',
      title: { en: 'Bare-hand magnetism → fill the white shell → draw the blades', zh: '空手控磁 → 攒满白壳 → 拔刀' },
      problem: null,
      tried: { en: 'White is health; red and blue are two separate pools. Bare-handed, red and blue are energy (moves spend it, hits refill it) and also charge the white shell; once it’s full, you forge a weapon from the shards you’ve smashed loose. With the weapon drawn, the white shell becomes armour and red and blue become posture; emptying either = off balance + punished. When the shell breaks you drop back to bare hands. You can only die bare-handed.', zh: '白条是血，红蓝是两个独立资源条。空手时，红蓝是能量（出招花、命中回），同时攒白壳的能量，攒满后可用砸出来的碎片合成武器；拔刀后，白壳变护甲，红蓝变架势，某一条被打空 = 失衡 + 被惩罚；壳碎了退回空手。只有空手状态会死。' },
      result: null,
      outcome: 'testing',
      clips: [clip('/media/magnetwin/now-barehand', 'Current build', '当前版本')]
    }
  ] as JourneyStep[],

  wallTitle: { en: 'The give-up wall', zh: '放弃墙' },
  wallLead: { en: 'Directions that were overturned or cut, from the project’s design records.', zh: '被推翻、被砍掉的方向，都来自项目里的设计记录。' },
  wall: [
    { text: { en: 'The hero’s magnetic-field bar: cut, and turned into story, the price of being revived by the twin blades (10-11)', zh: '主角的磁场条：砍掉，变成叙事——用双刃复活的代价（10-11）' } },
    { text: { en: 'Fighting-game duels (grappling, footsies, throw breaks): cut (10-11); throws came back in another form on 11-05', zh: '格斗游戏式对决（角力、立回、拆投）：砍掉（10-11）；投技 11-05 换个形式捡了回来' } },
    { text: { en: 'Redirect-drag-fling: too hard to animate, became “pull the weapon in + one-handed attacks” (10-11)', zh: '化劲拖拽甩：动作太难，改成“吸住武器 + 单手攻击”（10-11）' } },
    { text: { en: 'Twin swords leaving the hands: dropped (10-11)', zh: '双剑离手：不要了（10-11）' } },
    { text: { en: 'The bar of “over half of all kills come from impacts or the environment”: overturned (11-05)', zh: '“一半以上击倒来自撞击 / 环境”的过关标准：推翻（11-05）' } },
    { text: { en: 'Cube modules (9 cells → 27 cells): dropped. Growth became magnet-element stat upgrades, magnet-born weapons dropped by bosses, and a puppet mount dropped by the colossus.', zh: '魔方模块（9 格 → 27 格）：放弃。成长改为磁元强化数值、Boss 掉落磁生武器、巨像掉落傀儡坐骑。' } },
    { text: { en: 'Stealth play (Arkham-style predator rooms): dropped, only the parkour stayed.', zh: '潜行玩法（阿卡姆式掠食者房间）：放弃，只留下跑酷。' } },
    { text: { en: 'A big overhaul was called off and replaced by comparing small prototypes', zh: '一次大翻修被叫停，改成小原型对比' }, hidden: true }
  ] as GiveUp[],

  makingTitle: { en: 'Project architecture', zh: '项目架构规范' },
  making: [
    { icon: 'asset', title: { en: 'Gameplay in assets, C++ as the skeleton', zh: '玩法放进资产，C++ 作为骨架' }, text: { en: 'Moves, timing, effects, sound and UI layout live in montages, notifies, data assets, data tables and widget Blueprints, so every number a designer tunes is readable and editable in the editor.', zh: '招式、时机、特效、声音、界面布局都放在蒙太奇、通知、数据资产、数据表、控件蓝图里，设计师要调的数在编辑器可读、可改。' } },
    { icon: 'tree', title: { en: 'Enemy decisions always run on Behavior Trees', zh: '敌人决策一律用行为树' }, text: { en: 'C++ for the Behavior Tree nodes.', zh: 'C++ 写行为树节点。' } },
    { icon: 'mailbox', title: { en: 'Working with AI', zh: 'AI 协作' }, text: { en: 'One conversation handles scheduling, review and documentation; the work goes to command-line AI sessions that take turns holding the lock through a “mailbox”, and I sign off and debug every step.', zh: '一个对话负责排期、复核和写文档，执行交给命令行里的 AI 会话，按“信箱”轮流占锁和开工，每一步经我验收和调试。' } },
    { icon: 'check', title: { en: 'Automatic checks', zh: '自动检查' }, text: { en: 'PIE checks and automated tests run inside the editor.', zh: '在编辑器里跑 PIE 自动检查和自动测试。' } }
  ] as MakingItem[],

  nowTitle: { en: 'Now and next', zh: '现在和下一步' },
  nowText: {
    en: 'Validating “two bars, two states” in a prototype inside the main project (proto1), then pushing on toward finishing the twin-star avatar boss.',
    zh: '在主项目里做“两条两态”的原型验证（proto1），之后以做完双磁星化身 Boss 为目标推进。'
  },
  nowCheck: false,

  devlogTitle: { en: 'Dev logs', zh: '开发日志' },
  devlogLead: { en: 'Posted on Bilibili and Douyin (in Chinese), newest first.', zh: 'B 站和抖音上发的开发日志，按时间倒序。' },
  /** Same episode on both platforms = one card with two buttons. Newest first (Douyin ids grow with time). */
  devlogs: [
    { title: '【Magnetwin】单人新手快速制作游戏界面 用AI辅助制作界面UI美术素材', en: 'Building the game UI fast as a solo beginner, with AI-assisted UI art', duration: '', bilibili: '', douyin: '7700894295192030474', cover: '/media/magnetwin/devlog/7700894295192030474.webp', standIn: true },
    { title: '【Magnetwin】单人制作UE5 ARPG独立游戏战斗demo', en: 'A solo-made UE5 indie ARPG combat demo', duration: '2:12', bilibili: 'BV11xpC69EVM', douyin: '7696426585733336330', cover: '/media/magnetwin/devlog/BV11xpC69EVM.webp', standIn: true },
    { title: '唉又是类魂！23亿岁大学生用AI花1亿个月做出的游戏demo，一秒操作一亿次', en: 'Ugh, another Souls-like! A game demo a 2.3-billion-year-old student made with AI in 100 million months, 100 million inputs a second', duration: '6:41', bilibili: 'BV19vHQ6dE4M', douyin: '7694220035295923456', cover: '/media/magnetwin/devlog/BV19vHQ6dE4M.webp', standIn: true },
    { title: '【Magnetwin磁生双刃】游戏开发日志-初版demo完成，claude大人神力', en: 'Dev log: first demo done, thanks to the mighty Claude', duration: '3:26', bilibili: 'BV15yHv61EbH', douyin: '7692368127631379747', cover: '/media/magnetwin/devlog/BV15yHv61EbH.webp', standIn: true },
    { title: '【Magnetwin磁生双刃】游戏开发日志-磁场与处决', en: 'Dev log: magnetic fields and executions', duration: '0:53', bilibili: 'BV1J7a163EAu', douyin: '7691901982604299535', cover: '/media/magnetwin/devlog/BV1J7a163EAu.webp', standIn: true },
    { title: '【Magnetwin磁生双刃】游戏开发日志-剑身发光材质', en: 'Dev log: a glowing blade material', duration: '0:37', bilibili: 'BV1vZYP6REXF', douyin: '7691520848804482346', cover: '/media/magnetwin/devlog/BV1vZYP6REXF.webp', standIn: true },
    { title: '【Magnetwin磁生双刃】游戏开发日志-核心玩法', en: 'Dev log: the core gameplay', duration: '1:59', bilibili: 'BV1x6aR6jEzN', douyin: '7691217420890950952', cover: '/media/magnetwin/devlog/BV1x6aR6jEzN.webp', standIn: true }
  ] as DevlogLink[],
  channels: {
    bilibili: 'https://space.bilibili.com/341720179',
    douyin: 'https://www.douyin.com/user/MS4wLjABAAAAOPsytBPFZarcCeCv4Y_qnH6AFvIuMQrkA9ZRwWasE08'
  },
  platform: { bilibili: { en: 'Bilibili', zh: 'B 站' }, douyin: { en: 'Douyin', zh: '抖音' } },
  channelLabel: { en: 'Channel', zh: '主页' },

  /** The current rules (claude/combat-three-systems-1122.md, 11-22/23). Sketch stage: no numbers. */
  rules: {
    title: { en: 'The rules now', zh: '现在的规则卡' },
    lead: { en: 'The version settled on 11-22/23. White = health, red and blue = two separate pools, and enemies follow the same rules.', zh: '11-22/23 定下的版本。白条 = 生命，红蓝 = 两个独立资源条，敌人是同一套逻辑。' },
    columns: [
      {
        id: 'bare',
        name: { en: 'Bare hands', zh: '空手' },
        lines: [
          { en: 'Left click spends red, right click spends blue, pulling or pushing blocks in the world; smashing them into enemies charges the white shell.', zh: '左键花红条、右键花蓝条，对环境物块吸附/斥开，砸中敌人积攒白壳资源。' },
          { en: 'Once the white shell is full, draw your blades and forge a weapon: weapon state.', zh: '白壳攒满后可以拔刀合成武器，进入武器状态。' },
          { en: 'Clear minions, explore and solve puzzles. Bare hands can’t beat a boss.', zh: '清理小怪、探索关卡解谜，空手无法击败BOSS。' }
        ]
      },
      {
        id: 'weapon',
        name: { en: 'Blades drawn', zh: '武器' },
        lines: [
          { en: 'The white shell turns into solid armour: an extra white health bar.', zh: '白壳变成实心护甲，拥有额外的一管白壳血条' },
          { en: 'Red and blue become posture and are no longer spent by attacks. Empty either one and you’re off balance.', zh: '红蓝条变成架势，不再由攻击花费。任一条打空则会失衡。' },
          { en: 'Shell emptied: back to bare hands.', zh: '白壳被打空则回到空手状态。' }
        ]
      },
      {
        id: 'puppet',
        name: { en: 'Puppet', zh: '傀儡' },
        lines: [
          { en: 'Resident: strengthens the weapon.', zh: '常驻：强化武器。' },
          { en: 'Summoned: becomes a large mount with its own health bar, giving the player a breather.', zh: '召唤：变成大型坐骑，单独血条，给玩家提供喘息和解压的机会。' }
        ]
      }
    ],
    drawArrow: { en: 'shell full: draw', zh: '壳满拔刀' },
    sheatheArrow: { en: 'shell empty: back to bare hands', zh: '壳空收刀' },
    answerTitle: { en: 'Answering (press left / right exactly in the enemy’s attack window to override the attack you’re already throwing: the best defence is a good offence)', zh: '应对（在敌人攻击窗口精准按左 / 右键，可覆盖当前主动按下的攻击动作——进攻就是最好的防守）' },
    answers: [
      { id: 'absorb', name: { en: 'Unlike pole: absorb', zh: '异极吸收' }, text: { en: 'Wide window; chips the enemy’s red and blue.', zh: '窗口宽；削减敌人的红蓝条。' } },
      { id: 'repel', name: { en: 'Like pole: repel', zh: '同极反弹' }, text: { en: 'Narrow window, big reward; chips the enemy’s white bar and its red and blue.', zh: '窗口窄，奖励大；同时削减敌人的白条和红蓝条。' } }
    ]
  },

  outcomeLabel: {
    kept: { en: 'Kept', zh: '保留' },
    changed: { en: 'Changed', zh: '改了' },
    dropped: { en: 'Dropped', zh: '放弃' },
    testing: { en: 'Still testing', zh: '还在验证' }
  } as Record<Outcome, Localized>,
  labels: {
    problem: { en: 'The problem', zh: '当时的问题' },
    tried: { en: 'What I tried', zh: '尝试了什么' },
    result: { en: 'What came of it', zh: '结果' },
    nowTried: { en: 'How it works now', zh: '现在的做法' },
    toFill: import.meta.env.DEV ? { en: 'To be filled in', zh: '待你补' } : { en: '', zh: '' },
    toCheck: import.meta.env.DEV ? { en: 'to check', zh: '待你核' } : { en: '', zh: '' },
    clips: { en: 'Clips', zh: '片段' },
    play: { en: 'Try it', zh: '玩一下' },
    debugList: import.meta.env.DEV ? { en: 'Not yet checked by Seven', zh: '还没核过的条目' } : { en: '', zh: '' },
    world: { en: 'Curious about the world behind the game?', zh: '如果你对这个游戏的背景感兴趣~' },
    toDecide: import.meta.env.DEV ? { en: 'to decide', zh: '待你定' } : { en: '', zh: '' }
  }
}

/** Every item still marked "to check" / "to fill", for the debug view. */
export function uncheckedItems(locale: 'en' | 'zh'): string[] {
  const out: string[] = []
  for (const step of magnetwin.journey) {
    if (step.check) out.push(`${step.num} ${step.title[locale]}: ${step.result ? step.result[locale] : ''}`)
    if (step.fill) out.push(`${step.num} ${step.title[locale]}: ${magnetwin.labels.result[locale]} (${magnetwin.labels.toFill[locale]})`)
  }
  for (const item of magnetwin.wall) if (item.check) out.push(`${magnetwin.wallTitle[locale]}: ${item.text[locale]}`)
  if (magnetwin.nowCheck) out.push(`${magnetwin.nowTitle[locale]}: ${magnetwin.nowText[locale]}`)
  if (magnetwin.world.check) out.push(`${magnetwin.labels.world[locale]} (${magnetwin.labels.toDecide[locale]}): ${magnetwin.world.text[locale]}`)
  return out
}
