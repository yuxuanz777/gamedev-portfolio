/**
 * P14 §4: the two USC Games team project pages. Copy follows team-projects-evidence.md §D (Seven's confirmed facts in
 * §C and §C2); media are compressed copies of Claude outputs/team-media (originals untouched). Each section reads
 * problem → what I did → result, with its media beside the text.
 */
import type { Localized } from './caseStudies'

export interface Clip { src: string; poster: string; label: Localized; ratio?: string }
export interface Shot { src: string; alt: Localized; w: number; h: number }

export interface TeamSection {
  id: string
  title: Localized
  problem?: Localized
  did: Localized
  result?: Localized
  /** One clip, a still, a before / after pair, a row of clips in order, or a gallery. */
  clip?: Clip
  shot?: Shot
  shots?: Shot[]
  compare?: { before: Clip; after: Clip }
  timeline?: Clip[]
  gallery?: Shot[]
  /** Small print under the media (e.g. what was blurred). */
  note?: Localized
}

export interface TeamPage {
  tagline: Localized
  sections: TeamSection[]
  /** A line of text at the end, without media. */
  also?: Localized[]
}

const clip = (base: string, en: string, zh: string, ratio?: string): Clip => ({ src: base, poster: `${base}.webp`, label: { en, zh }, ratio })

export const teamUi = {
  problem: { en: 'Problem', zh: '问题' },
  did: { en: 'What I did', zh: '我的做法' },
  result: { en: 'Result', zh: '结果' },
  before: { en: 'Before', zh: '改前' },
  after: { en: 'After', zh: '改后' },
  open: { en: 'View larger', zh: '看大图' },
  close: { en: 'Close', zh: '关闭' },
  also: { en: 'Also', zh: '其他' },
  sectionsTitle: { en: 'My work, section by section', zh: '我的工作，逐项说明' }
}

export const teamPages: Record<'dreamcatcher' | 'zero', TeamPage> = {
  dreamcatcher: {
    tagline: { en: 'A two-player online co-op horror adventure: light the dream with your voice, fight by passing the ball.', zh: '两人在线合作恐怖冒险，用声音照明探索，靠传接球战斗。' },
    sections: [
      {
        id: 'boss',
        title: { en: 'Boss fight balance', zh: 'Boss 战平衡' },
        problem: { en: 'Nobody owned the damage numbers, and two players could kill the boss in 4–5 throws.', zh: '伤害数值没人维护，两人扔 4–5 下 Boss 就死了。' },
        did: {
          en: 'I wrote a web-based Monte Carlo simulator that uses the damage, flight and rebound formulas from the game code to estimate kill time, and used it to reset almost every number: base orb damage, extra damage per catch streak, the streak cap, boss health and the length of the Weak window.',
          zh: '我写了一个网页版蒙特卡洛模拟器，按游戏代码里的伤害、飞行和回弹公式估算击杀时长，用它几乎重定了全部数值：球的基础伤害、每次连击加伤、连击上限、Boss 血量和 Weak 时长。'
        },
        result: { en: 'The fight now runs about 3–4 Weak rounds and roughly 15 throws between the two players, and the boss team’s three phases play out in full for the first time.', zh: 'Boss 战变成约 3–4 轮 Weak、两人共投约 15 次，Boss 组设计的三个表现阶段第一次能完整体现。' },
        shot: { src: '/media/team/dreamcatcher/boss-sim.webp', alt: { en: 'The boss balance simulator in the browser', zh: '网页版 Boss 平衡模拟器' }, w: 1600, h: 797 },
        clip: clip('/media/team/dreamcatcher/boss-fight', 'The boss fight in the current build', '当前版本的 Boss 战实机', '1280 / 800')
      },
      {
        id: 'rebound',
        title: { en: 'Passing and the rebound', zh: '传接球和反弹' },
        problem: { en: 'The orb’s bounce off an enemy was pure math, and players almost never caught it: they let it drop and picked it up again.', zh: '球打到敌人后的反弹是纯计算，玩家基本接不到，只能等它掉地上再捡起来扔。' },
        did: { en: 'I gave the rebound its own upward angle.', zh: '我让反弹自带仰角。' },
        result: { en: 'Two players can now learn to pass the orb back and forth fairly easily.', zh: '两名玩家能较容易地学会来回传接。' },
        compare: {
          before: clip('/media/team/dreamcatcher/rebound-before', 'Before: the rebound drops out of reach', '改前：反弹球接不到', '830 / 386'),
          after: clip('/media/team/dreamcatcher/rebound-after', 'After: the rebound arcs up and can be caught', '改后：反弹带仰角，能接住', '1280 / 800')
        }
      },
      {
        id: 'aim',
        title: { en: 'Crosshairs and auto-aim', zh: '准星和自动瞄准' },
        problem: { en: 'A throw has to read in three situations: a lob to a spot on the ground, a straight throw at the screen centre, and a throw at a locked-on enemy.', zh: '投掷要在三种情况下都看得清：抛向地面某处、朝屏幕中心直投、投向锁定的敌人。' },
        did: {
          en: 'I designed and built both crosshairs (a landing-mark actor on the ground and the screen-centre reticle) and the auto-aim that locks onto enemies, and smoothed the switches between the three states.',
          zh: '我设计并实现了两种准星（地面上的落点 actor、平时瞄准用的屏幕中心准星）和锁定敌人的自动瞄准，并让三种状态之间平滑切换。'
        },
        clip: clip('/media/team/dreamcatcher/crosshair', 'Ground mark, screen centre and lock-on in one take', '地面落点、屏幕中心、锁定三种状态', '1280 / 678'),
        shot: { src: '/media/team/dreamcatcher/landing-mark.webp', alt: { en: 'The landing mark on the ground', zh: '地面落点标记' }, w: 789, h: 983 }
      },
      {
        id: 'camera',
        title: { en: 'Camera', zh: '镜头' },
        problem: { en: 'The camera snapped instantly when it zoomed in or hit a wall, which felt bad in tight horror spaces.', zh: '原来的镜头在拉近和碰撞时会瞬切，在狭窄压迫的恐怖空间里体验很差。' },
        did: {
          en: 'I stacked two spring arms and wrote a ray-trace check in C++ so the camera eases between positions. In narrow corridors the camera is locked so it can only move forward and back.',
          zh: '我把两个 spring arm 叠加，再用 C++ 写射线检测，让镜头平滑过渡；在左右狭窄的走廊里锁死镜头，只能前后切。'
        },
        result: { en: 'Corridors feel tighter, and another sub-team can hook jump scares onto the locked camera.', zh: '走廊更有压迫感，也方便另一组接入 jump scare。' },
        compare: {
          before: clip('/media/team/dreamcatcher/camera-before', 'Before: the camera cuts against walls', '改前：贴墙时镜头瞬切', '1220 / 528'),
          after: clip('/media/team/dreamcatcher/camera-after', 'After: smooth transitions, locked in corridors', '改后：平滑过渡，走廊锁定', '1280 / 680')
        }
      },
      {
        id: 'abilities',
        title: { en: 'Character abilities', zh: '角色能力' },
        problem: { en: 'Each of the two characters needed a movement ability of its own: Duck went from gliding to a double jump, Mop to a dash.', zh: '两个角色各需要一个专属移动能力：Duck 从滑翔改为二段跳，Mop 改为冲刺。' },
        did: {
          en: 'I deployed Mop’s dash end to end: the collision capsule shrinks by 50% during the dash, it is replicated over the network, and its numbers live in a data asset. I also built the prototype of Duck’s double jump.',
          zh: '我完整部署了 Mop 的冲刺：冲刺时碰撞体缩小 50%，做了网络同步，参数放在数据资产里。Duck 的二段跳原型也是我实现的。'
        },
        clip: clip('/media/team/dreamcatcher/dash', 'Mop’s dash, seen from both players (client and server)', 'Mop 冲刺，两名玩家视角（客户端和服务器）', '1280 / 680'),
        shots: [{ src: '/media/team/dreamcatcher/dash-data-asset.webp', alt: { en: 'The dash data asset', zh: '冲刺的数据资产' }, w: 440, h: 469 }],
        timeline: [clip('/media/team/dreamcatcher/double-jump', 'Duck’s double jump in the test map', '测试场里的 Duck 二段跳', '1280 / 680')]
      },
      {
        id: 'tension',
        title: { en: 'Tension when standing still', zh: '站着不动时的紧张感' },
        problem: { en: 'The engineer’s first version darkened the whole screen when the player stood still.', zh: '工程师最初做的是站着不动时全屏变暗。' },
        did: { en: 'I changed it to darken from the edges in and added a heartbeat that speeds up over time.', zh: '我改成周边变暗，再加上随时间加快的心跳。' },
        result: { en: 'Standing still now builds tension, which pushes players to keep moving.', zh: '站着不动会越来越紧张，推着玩家继续走。' },
        clip: clip('/media/team/dreamcatcher/dimming', 'Edges close in and the heartbeat speeds up', '周边变暗，心跳加快', '1276 / 696')
      },
      {
        id: 'docs',
        title: { en: 'Design documents', zh: '设计文档' },
        did: {
          en: 'Combat Damage System TDD: each catch in a row raises the orb’s damage and speed, a missed catch resets the streak, and there is a cap. Every number is exposed in a data asset for tuning. The document is locked.',
          zh: 'Combat Damage System 的 TDD：连续接球叠加伤害和球速，接球失败清零，设上限，参数都暴露给数据资产调。已定版。'
        },
        gallery: [
          { src: '/media/team/dreamcatcher/tdd-1.webp', alt: { en: 'Combat Damage System TDD, page 1', zh: 'Combat Damage System TDD 第 1 页' }, w: 846, h: 1097 },
          { src: '/media/team/dreamcatcher/tdd-2.webp', alt: { en: 'Combat Damage System TDD, page 2', zh: 'Combat Damage System TDD 第 2 页' }, w: 861, h: 1147 },
          { src: '/media/team/dreamcatcher/tdd-3.webp', alt: { en: 'Combat Damage System TDD, page 3', zh: 'Combat Damage System TDD 第 3 页' }, w: 807, h: 1173 },
          { src: '/media/team/dreamcatcher/tdd-4.webp', alt: { en: 'Combat Damage System TDD, page 4', zh: 'Combat Damage System TDD 第 4 页' }, w: 845, h: 1139 }
        ]
      }
    ],
    also: [
      { en: 'A base class for pickable items: coins reuse the orb’s pick-up and throw logic, and holding a coin disables the double jump and dash.', zh: '可拾取物基类：金币沿用球的拾取和投掷逻辑，拿着金币时禁用二段跳和冲刺。' }
    ]
  },
  zero: {
    tagline: { en: 'A mobile strategy game: run a base, train agents and take nodes on the map, with 3v3 turn-based battles.', zh: '经营基地、训练特工、占领地图节点的手机策略游戏，配 3v3 回合制战斗。' },
    sections: [
      {
        id: 'battle',
        title: { en: 'Battle, from first loop to final', zh: '战斗迭代：从循环原型到最终版' },
        problem: { en: 'The first battle loop had to become a flow players could read and act on.', zh: '最初的战斗循环需要变成玩家看得懂、能操作的流程。' },
        did: {
          en: 'Skill buttons follow the current Cadet’s turn, a basic attack covers players who don’t act, and enemy factions with their own abilities choose to heal or block based on their remaining Loyalty and Stamina.',
          zh: '技能按钮和当前 Cadet 的回合绑定，不操作时有普攻兜底；带专属能力的敌方阵营根据剩余 Loyalty 和 Stamina 选择治疗或格挡。'
        },
        timeline: [
          clip('/media/team/zero/battle-0-loop', 'Battle loop prototype', '战斗循环原型', '1280 / 736'),
          clip('/media/team/zero/battle-1', 'Prototype 1', '原型 1', '1280 / 470'),
          clip('/media/team/zero/battle-2', 'Prototype 2', '原型 2', '1280 / 680'),
          clip('/media/team/zero/battle-3', 'Prototype 3', '原型 3', '1280 / 688'),
          clip('/media/team/zero/battle-final', 'Final', '最终版', '1280 / 680')
        ]
      },
      {
        id: 'results',
        title: { en: 'Battle results screen', zh: '战斗结算面板' },
        did: {
          en: 'Wins and losses get their own screens, with one row per Cadet showing the Loyalty change. After a win, surviving Cadets recover half the Loyalty they lost in the fight.',
          zh: '胜负分开呈现，每名 Cadet 一行显示 Loyalty 变化；胜利时存活的 Cadet 回复战斗中损失 Loyalty 的一半。'
        },
        shots: [
          { src: '/media/team/zero/result-win.webp', alt: { en: 'Results screen after a win', zh: '胜利结算面板' }, w: 899, h: 466 },
          { src: '/media/team/zero/result-lose.webp', alt: { en: 'Results screen after a loss', zh: '失败结算面板' }, w: 895, h: 459 }
        ]
      },
      {
        id: 'training',
        title: { en: 'Agent training', zh: '特工训练' },
        did: {
          en: 'Drag a Cadet into a building to train. Which building raises which stat (Church → WIL, Gym → CHA, School → INT, Bank → CON, +5 per 100-second session) lives in one data table, so balancing only means editing the table.',
          zh: '把 Cadet 拖进建筑里训练。建筑和属性的对应（Church → WIL、Gym → CHA、School → INT、Bank → CON，每次 +5、100 秒）全在一张数据表里，平衡只需改表。'
        },
        clip: clip('/media/team/zero/drag-and-train', 'Dragging Cadets into the training buildings', '把 Cadet 拖进训练建筑', '1280 / 680')
      },
      {
        id: 'tutorial',
        title: { en: 'Onboarding', zh: '新手引导' },
        did: {
          en: 'A chain of three pop-ups: Cadet stats, then back to the base, then the four training buildings. Stats are shown as icons now.',
          zh: '三个弹窗串起来的引导链：Cadet 属性 → 回到基地 → 认识四个训练建筑；属性改用图标显示。'
        },
        shots: [
          { src: '/media/team/zero/tutorial-1.webp', alt: { en: 'Onboarding: Cadet stats', zh: '新手引导：Cadet 属性' }, w: 1600, h: 795 },
          { src: '/media/team/zero/tutorial-2.webp', alt: { en: 'Onboarding: the training buildings', zh: '新手引导：训练建筑' }, w: 1600, h: 855 }
        ]
      },
      {
        id: 'producer',
        title: { en: 'Producer', zh: '制作人' },
        did: {
          en: 'In the second half of the term I ran the Agent Management pod as Producer: 4 people, 6 sprints, one shared task sheet.',
          zh: '下半学期我以 Producer 身份管理特工管理组：4 个人、6 个 sprint、一张任务表。'
        },
        shot: { src: '/media/team/zero/sprint-sheet.webp', alt: { en: 'The pod’s sprint sheet', zh: '小组的 sprint 任务表' }, w: 2001, h: 830 },
        note: { en: 'Teammates’ photos and names are blurred.', zh: '其他组员的照片和名字已打码。' }
      }
    ],
    also: [
      { en: 'Loyalty at zero: a two-day grace period, then the Cadet leaves the organisation through a Behavior Tree.', zh: 'Loyalty 归零：宽限 2 天，之后 Cadet 通过行为树离开组织。' }
    ]
  }
}
