/**
 * P14 §2–3: what Seven did on each project, in plain portfolio terms.
 * `card` is the line under the project name in the lobby (role + one contribution); `box` is the "My role" panel at the
 * top of every project page. Facts come from each page's own copy, the character panel's reputation rows and, for the
 * two USC Games projects, team-projects-evidence.md §C, §C2 and §D. Nothing here is new information.
 */
import type { Localized, WorldId } from './caseStudies'

export type ProjectId = WorldId

export interface RoleBox {
  role: Localized
  team: Localized
  duration: Localized
  tools: Localized
  /** Up to three lines, each starting with a verb. */
  did: Localized[]
  /** Team projects: where the team's work ends and mine begins. */
  split?: Localized
}

export interface ProjectCard {
  /** Role + one contribution: the most visible line on the card after the name. */
  card: Localized
  /** Team size, engine, time. */
  tags: Localized[]
  status: { kind: 'shipped' | 'dev' | 'jam'; label: Localized }
  box: RoleBox
}

const solo: Localized = { en: 'Solo', zh: '个人' }

export const roleLabels = {
  title: { en: 'My role', zh: '我的角色' },
  role: { en: 'Role', zh: '角色' },
  team: { en: 'Team', zh: '团队' },
  duration: { en: 'Duration', zh: '时间' },
  tools: { en: 'Engine / tools', zh: '引擎 / 工具' },
  did: { en: 'What I did', zh: '我做了什么' },
  more: { en: 'More about the project', zh: '更多项目内容' }
}

export const projects: Record<ProjectId, ProjectCard> = {
  nsh: {
    card: { en: 'Combat Design Intern · designed 4 skills for the “New World” expansion, 2 already shipped', zh: '战斗策划实习生 · 为「新世界」资料片设计 4 个技能，2 个已上线' },
    tags: [{ en: 'NetEase Leihuo', zh: '网易雷火' }, { en: 'Mobile MMO', zh: '手游 MMO' }, { en: 'Mar – Aug 2026', zh: '2026.3 – 8' }],
    status: { kind: 'shipped', label: { en: 'Shipped', zh: '已上线' } },
    box: {
      role: { en: 'Combat Design Intern, NetEase Leihuo', zh: '战斗策划实习生，网易雷火' },
      team: { en: '~1,000 on the project, ~20 in the combat team (incl. interns)', zh: '《逆水寒》手游：整个项目组约 1000 人，战斗组约 20 人（含实习生）' },
      duration: { en: 'Mar – Aug 2026', zh: '2026 年 3 月 – 8 月' },
      tools: { en: 'Unity; Lua for tables and scripts, state machines and scenes edited in Unity', zh: 'Unity；策划用 Lua 填表和写脚本，在 Unity 里改状态机、编辑场景' },
      did: [
        { en: 'Designed 4 general skills for the 4.1.1 “New World” expansion: two Chengying Bow skills have shipped, two are unreleased.', zh: '为 4.1.1「新世界」资料片设计 4 个全职业通用技能：两个承影弓技能已上线，两个未上线。' },
        { en: 'Reworked the control, numbers and mechanics of many legacy skills for the season’s combat overhaul.', zh: '配合新赛年战斗大改，翻新大量旧技能的控制、数值和机制。' },
        { en: 'Built a 3C system for the new sub-weapon, and coordinated animation, VFX and audio for my skills through playtests.', zh: '为新副武器搭了一套 3C，并通过测试协调自己技能的动画、特效和音频。' }
      ],
      split: { en: 'Animation, VFX and audio were made by the studio’s teams; my work is listed above.', zh: '动画、特效和音频由项目组各团队制作；我负责的部分列在上面。' }
    }
  },
  dreamcatcher: {
    card: { en: 'Combat Designer · rebalanced the boss fight with my own simulator; built aiming, rebound and camera in UE5', zh: '战斗策划 · 用自己写的模拟器重定 Boss 战数值；在 UE5 里实现瞄准、反弹和镜头' },
    tags: [{ en: '~55 people', zh: '约 55 人' }, { en: 'UE5 · PC', zh: 'UE5 · PC' }, { en: '2026 – now', zh: '2026 至今' }],
    status: { kind: 'dev', label: { en: 'In development', zh: '开发中' } },
    box: {
      role: { en: 'Combat Designer', zh: '战斗策划' },
      team: { en: '~55 people · USC Games Advanced Game Project', zh: '约 55 人 · USC Games AGP' },
      duration: { en: '2026 – present', zh: '2026 年至今' },
      tools: { en: 'Unreal Engine 5 (Blueprint + C++) · PC', zh: 'Unreal Engine 5（蓝图 + C++）· PC' },
      did: [
        { en: 'Rebalanced the boss fight with a Monte Carlo simulator I wrote, resetting almost every combat number.', zh: '用自己写的蒙特卡洛模拟器重定 Boss 战，几乎重设了全部战斗数值。' },
        { en: 'Built combat feel in the engine: the orb’s rebound, crosshairs and auto-aim, and the camera.', zh: '在引擎里实现战斗手感：球的反弹、准星和自动瞄准、镜头。' },
        { en: 'Wrote the Combat Damage System TDD, now locked.', zh: '写了 Combat Damage System 的 TDD，已定版。' }
      ],
      split: { en: 'Boss design, levels, story and art are by the team; my work is listed above.', zh: 'Boss 设计、关卡、剧情和美术由团队完成；我负责的部分列在上面。' }
    }
  },
  zero: {
    card: { en: 'Combat Designer / Producer · built the battle flow, enemy AI and results screen; ran a 4-person pod', zh: '战斗策划 / 制作人 · 做了战斗流程、敌方 AI 和结算面板；带 4 人小组' },
    tags: [{ en: '~40 people', zh: '约 40 人' }, { en: 'UE5 · Mobile', zh: 'UE5 · 手机' }, { en: 'Fall 2026', zh: '2026 秋' }],
    status: { kind: 'dev', label: { en: 'In development', zh: '开发中' } },
    box: {
      role: { en: 'Combat Designer / Producer', zh: '战斗策划 / 制作人' },
      team: { en: '~40 people · USC Games GLO (formerly Project Disciple)', zh: '约 40 人 · USC Games GLO（原名 Project Disciple）' },
      duration: { en: 'Fall 2026 · targeting a Philippines launch', zh: '2026 秋 · 计划在菲律宾上线' },
      tools: { en: 'Unreal Engine 5 · Mobile', zh: 'Unreal Engine 5 · 手机' },
      did: [
        { en: 'Designed and built the battle flow, enemy faction AI and the battle results screen.', zh: '设计并实现战斗流程、敌方阵营 AI 和战斗结算面板。' },
        { en: 'Built data-table-driven training buildings and the onboarding chain.', zh: '做了数据表驱动的训练建筑和新手引导链。' },
        { en: 'Ran the Agent Management pod as Producer in the second half: 4 people, 6 sprints.', zh: '下半学期任特工管理组 Producer：4 人、6 个 sprint。' }
      ],
      split: { en: 'Base building, the influence map, art and the rest of the game are by the team; my work is listed above.', zh: '基地经营、影响力地图、美术和游戏的其他部分由团队完成；我负责的部分列在上面。' }
    }
  },
  shimmer: {
    card: { en: 'Combat & systems designer, Unity programmer · 7-person jam team; built the layer-switch movement and the boss it defeats', zh: '战斗与系统策划、Unity 程序 · 7 人 Jam 团队；做了切换位面的移动，以及靠它打败的 Boss' },
    tags: [{ en: '7 people', zh: '7 人' }, { en: 'Unity · C#', zh: 'Unity · C#' }, { en: '2025 · 21-day jam', zh: '2025 · 21 天 Jam' }],
    status: { kind: 'shipped', label: { en: 'Released', zh: '已发布' } },
    box: {
      role: { en: 'Combat & systems designer, Unity programmer', zh: '战斗与系统策划、Unity 程序' },
      team: { en: '7 people · TapTap 21-day Game Jam', zh: '7 人 · TapTap 21 天 Game Jam' },
      duration: { en: '21 days, 2025', zh: '21 天，2025 年' },
      tools: { en: 'Unity · C#', zh: 'Unity · C#' },
      did: [
        { en: 'Built responsive jumping, dashing and layer switching.', zh: '实现手感良好的跳跃、冲刺和位面切换。' },
        { en: 'Designed cross-layer encounters and a boss you beat by switching layers.', zh: '设计跨位面的遭遇，以及靠切换位面打败的 Boss。' },
        { en: 'Shipped localized PC, WebGL and Android builds on itch.io and TapTap (60+ first-week downloads).', zh: '发布 PC、WebGL、Android 三个平台的本地化版本，上架 itch.io 和 TapTap（首周 60+ 下载）。' }
      ],
      split: { en: 'Art, writing, music and sound are by teammates (see the credits); my work is listed above.', zh: '美术、剧情文案、音乐音效由队友完成（见制作人员名单）；我负责的部分列在上面。' }
    }
  },
  magnetwin: {
    card: { en: 'Solo designer & engineer · a whole combat system grown from one magnet rule, in UE5 C++', zh: '个人设计与实现 · 用一条磁力规则推出整套战斗，UE5 C++' },
    tags: [solo, { en: 'UE5 · C++', zh: 'UE5 · C++' }, { en: '2026 – now', zh: '2026 至今' }],
    status: { kind: 'dev', label: { en: 'In development', zh: '开发中' } },
    box: {
      role: { en: 'Design and engineering, solo', zh: '设计与实现，个人项目' },
      team: solo,
      duration: { en: '2026 – present', zh: '2026 年至今' },
      tools: { en: 'Unreal Engine 5 · C++', zh: 'Unreal Engine 5 · C++' },
      did: [
        { en: 'Designed ARPG combat around one rule: left click positive, right click negative, like repels, unlike attracts.', zh: '围绕一条规则设计 ARPG 战斗：左键正极、右键负极，同斥异吸。' },
        { en: 'Rebuilt the combat system several times; this page records each attempt and why it was dropped.', zh: '反复推翻重做战斗系统；本页记录了每次尝试和放弃的原因。' },
        { en: 'Set up the project so gameplay lives in assets, C++ is the skeleton and enemies run on Behavior Trees.', zh: '搭好项目架构：玩法放进资产、C++ 作为骨架、敌人决策用行为树。' }
      ]
    }
  },
  rta: {
    card: { en: 'Solo designer & engineer · 3C, combos, dodge rolls and boss AI, all hand-built in Blueprints', zh: '个人设计与实现 · 3C、连招、翻滚闪避和 Boss AI，全部蓝图手搓' },
    tags: [solo, { en: 'UE5 · Blueprint', zh: 'UE5 · 蓝图' }, { en: '2026 – now', zh: '2026 至今' }],
    status: { kind: 'dev', label: { en: 'Playable prototype', zh: '可玩原型' } },
    box: {
      role: { en: 'Design and engineering, solo', zh: '设计与实现，个人项目' },
      team: solo,
      duration: { en: '2026 – present', zh: '2026 年至今' },
      tools: { en: 'Unreal Engine 5 · Blueprint', zh: 'Unreal Engine 5 · 蓝图' },
      did: [
        { en: 'Built character 3C, dynamic combos and multidirectional dodge rolls in Blueprints.', zh: '用蓝图做了角色 3C、动态连招和多方向翻滚闪避。' },
        { en: 'Created boss phases and enemy AI with Behavior Trees and State Trees.', zh: '用行为树和状态树做 Boss 阶段和敌人 AI。' },
        { en: 'Built a playable level with item and skill systems on top of the combat.', zh: '在战斗框架上搭了可玩关卡、物品和技能系统。' }
      ]
    }
  },
  mage: {
    card: { en: 'Solo designer & producer · an event-driven stock market where knowing first is the skill', zh: '个人设计与制作 · 由事件驱动的股市，比别人先知道就是本事' },
    tags: [solo, { en: 'Unity 6 · C#', zh: 'Unity 6 · C#' }, { en: '2026 – now', zh: '2026 至今' }],
    status: { kind: 'dev', label: { en: 'In development', zh: '开发中' } },
    box: {
      role: { en: 'Design and production, solo', zh: '设计与制作，个人项目' },
      team: solo,
      duration: { en: '2026 – present', zh: '2026 年至今' },
      tools: { en: 'Unity 6 · C#', zh: 'Unity 6 · C#' },
      did: [
        { en: 'Designed a market where every price move comes from a staged event, not a random number.', zh: '设计了价格由分段事件推动、而不是随机数的行情。' },
        { en: 'Designed the closing ledger, which traces every gain and loss back to its event.', zh: '设计收盘账本，把每笔盈亏追溯到对应事件。' },
        { en: 'Designed information magic and build-crafting around trading before the news breaks.', zh: '围绕“抢在号外之前交易”设计信息魔法和构筑系统。' }
      ]
    }
  },
  steam: {
    card: { en: 'Solo, Ludum Dare 58 · a procedural game market to buy, sell and collect in', zh: '个人作品，Ludum Dare 58 · 可以买卖、收藏游戏的程序化市场' },
    tags: [solo, { en: 'Unity · C#', zh: 'Unity · C#' }, { en: '2025 · game jam', zh: '2025 · Game Jam' }],
    status: { kind: 'jam', label: { en: 'Jam entry', zh: 'Jam 作品' } },
    box: {
      role: { en: 'Design and implementation, solo', zh: '设计与实现，个人作品' },
      team: solo,
      duration: { en: 'Ludum Dare 58, 2025', zh: 'Ludum Dare 58，2025 年' },
      tools: { en: 'Unity · C#', zh: 'Unity · C#' },
      did: [
        { en: 'Designed buying, selling and keeping games whose values drift on their own.', zh: '设计买入、卖出、收藏价值各自浮动的游戏。' },
        { en: 'Generated catalogs, genres and base prices procedurally.', zh: '程序化生成游戏目录、类型和基础价格。' },
        { en: 'Added random events, sales, transfers and genre-specific market behaviour.', zh: '加入随机事件、折扣、资金变化和类型特有的市场行为。' }
      ]
    }
  },
  engine: {
    card: { en: 'Engine programmer · culling, physics, animation blending and particles in a C++ engine; +50% stress-test frame rate', zh: '引擎程序 · 在 C++ 引擎里做剔除、物理、动画混合和粒子；压力测试帧率提高 50% 以上' },
    tags: [{ en: 'C++ / Engine / Graphics', zh: 'C++ / 引擎 / 图形' }, { en: 'Aug – Dec 2025', zh: '2025.8 – 12' }],
    status: { kind: 'shipped', label: { en: 'Course project', zh: '课程项目' } },
    box: {
      role: { en: 'Engine programmer, course project', zh: '引擎程序，课程项目' },
      team: solo,
      duration: { en: 'Aug – Dec 2025', zh: '2025 年 8 月 – 12 月' },
      tools: { en: 'C++ · a custom engine on the Prime Engine architecture', zh: 'C++ · 基于 Prime Engine 架构的自定义引擎' },
      did: [
        { en: 'Built frustum and occlusion culling and a custom particle system, raising stress-test frame rate by more than 50%.', zh: '做了视锥剔除、遮挡剔除和自定义粒子系统，压力测试帧率提高 50% 以上。' },
        { en: 'Added a reusable physics component: multiple colliders, gravity and collision checks.', zh: '加了可复用的物理组件：多碰撞体、重力和碰撞检测。' },
        { en: 'Extended NPC decision logic and the animation pipeline (full-body, partial and additive layer blending).', zh: '扩展 NPC 决策逻辑和动画管线（全身、局部与叠加动画层混合）。' }
      ]
    }
  }
}

/** The lobby's sections, top to bottom (P14 §2). */
export const sections: { id: 'team' | 'solo' | 'tech' | 'side'; title: Localized; sub: Localized; ids: (ProjectId | 'board')[] }[] = [
  { id: 'team', title: { en: 'Professional & Team', zh: '行业与团队项目' }, sub: { en: 'Industry and team projects', zh: '实习与组队' }, ids: ['nsh', 'dreamcatcher', 'zero', 'shimmer'] },
  { id: 'solo', title: { en: 'Solo Projects', zh: '个人项目' }, sub: { en: 'Designed and built alone', zh: '一个人设计和实现' }, ids: ['magnetwin', 'rta', 'mage', 'steam'] },
  // P14b: engine, graphics, animation and tech-art work; add an id here and a case study to grow it.
  { id: 'tech', title: { en: 'Engine & Tech', zh: '引擎与技术' }, sub: { en: 'Engine and graphics programming', zh: '引擎与图形编程' }, ids: ['engine'] },
  { id: 'side', title: { en: 'Side Projects', zh: '其他项目' }, sub: { en: 'Research and small projects', zh: '论文和小项目' }, ids: ['board'] }
]
