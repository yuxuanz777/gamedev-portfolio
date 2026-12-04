/**
 * P5b prototypes (design lab only): world map, enter transition, character panel.
 * Facts come from the 11-28 Seven_CV.pdf, the existing case studies and the old OtherProjectsData.ts. Anything Seven
 * hasn't supplied is an empty field (`''`) or marked "to fill"; nothing here is invented.
 */
import type { Localized } from '@/data/v3/caseStudies'

export type NodeKind = 'level' | 'locked' | 'raid' | 'quest'
export interface MapNodeDef {
  id: string
  kind: NodeKind
  code?: string
  name: Localized
  /** Level route for playable nodes. */
  to?: string
  world?: 1 | 2
  /** For the name card over the walker. */
  genre?: Localized
  when?: string
}

export const nodes: MapNodeDef[] = [
  { id: 'shimmer', kind: 'level', code: '1-2', name: { en: 'Shimmer', zh: 'Shimmer' }, to: '/games/shimmer', world: 1, genre: { en: '2D platformer · team of 7', zh: '2D 平台 · 7 人团队' }, when: '2025' },
  { id: 'steam', kind: 'level', code: '1-3', name: { en: 'Steam Simulator', zh: 'Steam 模拟器' }, to: '/games/steam', world: 1, genre: { en: 'Strategy sim · solo', zh: '策略模拟 · 个人' }, when: '2025' },
  { id: 'rta', kind: 'level', code: '1-1', name: { en: 'Return to Azeroth', zh: '重返艾泽拉斯' }, to: '/games/rta', world: 1, genre: { en: 'Souls-like ARPG · solo', zh: '类魂 ARPG · 个人' }, when: '2026' },
  { id: 'exchange', kind: 'locked', code: '2-?', name: { en: 'Magic Exchange', zh: '魔法交易所' }, world: 2 },
  { id: 'magnetwin', kind: 'level', code: '2-1', name: { en: 'Magnetwin', zh: 'Magnetwin' }, to: '/games/magnetwin', world: 2, genre: { en: 'Magnet action · solo', zh: '磁力动作 · 个人' }, when: '2026' },
  { id: 'raid', kind: 'raid', name: { en: 'Raids: team projects', zh: '组队副本' } },
  { id: 'board', kind: 'quest', name: { en: 'Side-quest board', zh: '支线任务板' } }
]

/** Map paths. `why` = the hover line for the two "leads to" paths (drafts). */
export interface Edge { a: string; b: string; leads?: boolean; why?: Localized }
export const edges: Edge[] = [
  // Solo route from the notice board: Steam Simulator, then Return to Azeroth.
  { a: 'board', b: 'steam' },
  { a: 'steam', b: 'rta' },
  // Team route: Shimmer (7 people), then the raid gate.
  { a: 'board', b: 'shimmer' },
  { a: 'steam', b: 'exchange', leads: true, why: { en: 'Both are about trading. Steam Simulator’s prices wander procedurally; Trading as a Mage’s prices are driven by world events and who knows first.', zh: '同样是买卖和市场：Steam 模拟器的价格是程序化波动，《老实学魔法，很枯燥吧？》的价格由世界里发生的事和信息差推动。' } },
  { a: 'rta', b: 'magnetwin', leads: true, why: { en: 'UE5 action combat again: from all hand-built Blueprints to C++ with an AI-assisted workflow.', zh: '同样是 UE5 动作战斗，从全蓝图手搓走到 C++ + AI 协作。' } },
  { a: 'shimmer', b: 'raid' }
]

export const ui = {
  world1: { en: 'World 1 · finished', zh: '世界 1 · 已完成' },
  world2: { en: 'World 2 · in progress', zh: '世界 2 · 进行中' },
  enter: { en: 'Enter', zh: '进入' },
  building: { en: 'Under construction', zh: '建造中' },
  controls: { en: 'Arrow keys or click a stop to walk · Enter to go in', zh: '方向键或点节点走过去 · Enter 进入' },
  draft: import.meta.env.DEV ? { en: '[Draft]', zh: '【草稿】' } : { en: '', zh: '' },
  close: { en: 'Close', zh: '关闭' },
  raidCard: { en: 'Raid briefing', zh: '副本说明' },
  questDetail: { en: 'Quest details', zh: '任务详情' },
  watch: { en: 'Watch', zh: '看视频' },
  links: { en: 'Links', zh: '链接' },
  role: { en: 'My role', zh: '我的角色' },
  party: { en: 'Party', zh: '队伍' },
  noMedia: { en: '', zh: '' },
  hidden: { en: '', zh: '' },
  solo: { en: 'Solo route', zh: '单人路线' },
  team: { en: 'Team route', zh: '组队' },
  legend: { en: 'Legend', zh: '图例' },
  legendCleared: { en: 'Cleared (flag)', zh: '已通关（插旗）' },
  legendUnread: { en: 'Not read yet', zh: '还没读完' },
  legendLocked: { en: '', zh: '' },
  legendLeads: { en: 'Same kind / continues', zh: '同类 / 延续' },
  legendWalked: { en: 'Walked', zh: '走过的路' },
  pressEnter: { en: 'Enter to go in', zh: 'Enter 进入' },
  unpublished: { en: '', zh: '' }
}

/** Raids (team projects), from the résumé. Shimmer could hang here too. */
export const raids = [
  {
    id: 'dreamcatcher',
    name: { en: 'The Dreamcatchers', zh: 'The Dreamcatchers' },
    tag: { en: 'USC Games · Advanced Game Project', zh: 'USC Games · AGP' },
    date: { en: 'Aug 2026 – present', zh: '2026 年 8 月至今' },
    party: { en: '~55 members', zh: '约 55 人' },
    role: { en: 'Combat designer', zh: '战斗策划' },
    text: { en: 'A two-player online co-op horror adventure: light the dream with your voice, fight by passing the ball.', zh: '两人在线合作恐怖冒险，用声音照明探索，靠传接球战斗。' }
  },
  {
    id: 'zero',
    name: { en: 'Zero Conspiracies', zh: 'Zero Conspiracies' },
    tag: { en: 'USC Games · GLO (formerly Project Disciple)', zh: 'USC Games · GLO（原名 Project Disciple）' },
    date: { en: 'Sep 2026 – present', zh: '2026 年 9 月至今' },
    party: { en: '~40 members', zh: '约 40 人' },
    role: { en: 'Combat Designer / Producer', zh: '战斗策划 / 制作人' },
    text: { en: 'A mobile strategy game with 3v3 turn-based battles, targeting a Philippines launch.', zh: '配 3v3 回合制战斗的手机策略游戏，计划在菲律宾上线。' }
  }
]

/** Side quests, migrated from the old OtherProjectsData.ts. */
export const quests = [
  {
    id: 'engine',
    name: { en: 'Game Engine Optimization', zh: '游戏引擎优化' },
    tags: ['Engine', 'C++', 'Graphics'],
    date: { en: 'Aug – Dec 2025', zh: '2025 年 8 月 – 12 月' },
    text: {
      en: 'Extended a custom C++ engine based on the Prime Engine architecture: more adaptive NPC decisions, a culling strategy that raised the test level’s frame rate, a physics component, full-body / partial / additive animation blending, and a real-time particle system.',
      zh: '基于 Prime Engine 架构扩展自定义 C++ 引擎：更有适应性的 NPC 决策、提高测试关卡帧率的剔除策略、物理组件、全身 / 局部 / 叠加动画混合，以及实时粒子系统。'
    },
    links: [
      { label: { en: 'Engine development series (YouTube)', zh: '引擎开发系列（YouTube）' }, url: 'https://www.youtube.com/playlist?list=PL7QmU5jsTP9ZOtcPFmtNszqU58M-maprN' },
      { label: { en: 'Demo video', zh: '演示视频' }, url: 'https://www.youtube.com/watch?v=Jj7uD8xdJgc' }
    ]
  },
  {
    id: 'mri',
    name: { en: 'AI MRI Reconstruction', zh: 'AI 磁共振图像重建' },
    tags: ['AI', 'Python', 'Research'],
    date: { en: '2024 – 2026', zh: '2024 – 2026' },
    text: {
      en: 'A deep-learning pipeline for accelerated MRI reconstruction: self-supervised learning on an unrolled diffusion model, dual-domain processing, evaluated with PSNR / SSIM / MAE. Published in IEEE TNNLS, 2026.',
      zh: '快速 MRI 重建的深度学习管线：基于展开扩散模型的自监督学习、频域与图像域双域处理，用 PSNR / SSIM / MAE 评估。论文 2026 年发表于 IEEE TNNLS。'
    },
    links: [
      { label: { en: 'Paper', zh: '论文' }, url: 'https://ieeexplore.ieee.org/abstract/document/11514111' },
      { label: { en: 'Project page', zh: '项目网页' }, url: 'https://yuxuanz777.github.io/DMSM_Page/' }
    ]
  },
  {
    id: 'minigames',
    name: { en: 'Mini Games Collection', zh: '迷你游戏合集' },
    tags: ['C++', 'Java', 'Gameplay'],
    date: { en: '2024 – 2025', zh: '2024 – 2025' },
    text: {
      en: 'Breakout, Minesweeper, Snake and more, with minimal dependencies, to drill game loops, state, grid logic, collision, input and UI feedback across C++, Java and light frameworks.',
      zh: '打砖块、扫雷、贪吃蛇等，尽量少用外部依赖，在 C++、Java 和轻量框架里反复练游戏循环、状态、网格逻辑、碰撞、输入和 UI 反馈。'
    },
    links: [{ label: { en: 'C++ repository', zh: 'C++ 仓库' }, url: 'https://github.com/yuxuanz777/MyCPP_MiniGame' }]
  }
]

/* ---------- Character panel (P5b-3): structure after an MMO character sheet, art our own. ---------- */
export const panel = {
  title: { en: 'Character', zh: '角色面板' },
  hotkey: 'C',
  tabs: [
    { id: 'profile', label: { en: 'Profile', zh: '简介' } },
    { id: 'char', label: { en: 'Character', zh: '角色' } },
    { id: 'rep', label: { en: 'Reputation', zh: '声望' } },
    { id: 'talent', label: { en: 'Talents', zh: '天赋' } },
    { id: 'played', label: { en: '/played', zh: '游戏时间' } },
    { id: 'ach', label: { en: 'Achievements', zh: '成就' } }
  ],
  name: 'Seven',
  fullName: { en: 'Yuxuan Zhang', zh: '张宇瑄 · Yuxuan Zhang' },
  cls: { en: 'Combat Designer / Gameplay Programmer', zh: '战斗策划 / 程序开发' },
  where: { en: 'Los Angeles, CA', zh: '洛杉矶' },
  /** Old résumé page: resume.intro. */
  intro: {
    en: 'USC computer science master’s student focused on game development, with a background in game design, software engineering and AI research.',
    zh: '南加州大学计算机科学硕士研究生，专注游戏开发，具备游戏设计、软件工程和 AI 研究背景。'
  },
  equipTitle: { en: 'Equipment (tools)', zh: '装备栏（工具）' },
  proficiency: { en: 'Proficiency', zh: '熟练度' },
  toCheck: import.meta.env.DEV ? { en: 'to check', zh: '待你核' } : { en: '', zh: '' },
  usedIn: { en: 'Dropped in', zh: '掉落于' },
  toFill: import.meta.env.DEV ? { en: 'to fill', zh: '待你填' } : { en: '', zh: '' },
  /**
   * Quality colour by proficiency: mastered = orange, proficient = purple, familiar = blue. Seven never stated levels,
   * so each is a reading of the résumé and the projects and carries check: true until confirmed.
   */
  quality: {
    mastered: { en: 'Mastered', zh: '精通' },
    proficient: { en: 'Proficient', zh: '熟练' },
    familiar: { en: 'Familiar', zh: '会用' }
  },
  gear: [
    { id: 'ue5', name: 'Unreal Engine 5', glyph: 'UE', level: 'mastered', used: ['rta', 'magnetwin'], note: { en: 'Two ARPG prototypes: one hand-built in Blueprints, one in C++ driven by assets. Plus two USC Games team projects.', zh: '两个ARPG原型：一个全蓝图手搓，一个 C++ 加资产驱动。两个USC Games的团队项目。' } },
    { id: 'unity', name: 'Unity', glyph: 'U', level: 'proficient', used: ['shimmer', 'steam'], note: { en: 'Two game jam games, taken all the way to delivery.', zh: '两个 GameJam 游戏的完整流程交付。' } },
    { id: 'cpp', name: 'C / C++', glyph: 'C++', level: 'proficient', used: ['magnetwin'], note: { en: 'Gameplay programming in UE5, and a C++ engine built for the engine-optimization course.', zh: 'UE5 里的玩法编程，以及引擎优化课的C++引擎开发。' } },
    { id: 'cs', name: 'C#', glyph: 'C#', level: 'proficient', used: ['shimmer', 'steam'], note: { en: 'Gameplay for the Unity projects, plus dev tools that designers can edit with ease.', zh: 'Unity 项目的玩法开发，以及创作便于设计者编辑的开发工具。' } },
    { id: 'py', name: 'Python', glyph: 'Py', level: 'proficient', used: [], note: { en: 'AI MRI reconstruction research with Northwestern University’s radiology lab: I built the deep-learning code, and the work was published.', zh: '与西北大学放射实验室合作的AI MRI 重建研究，构建深度学习代码，工作产出论文发表。' } },
    { id: 'blender', name: 'Blender', glyph: 'Bl', level: 'familiar', used: [], note: { en: 'Rigging and simple animations for my solo games, and AI-assisted pipeline experiments (Claude, Codex, Tripo3D).', zh: '用Blender为我的个人游戏制作骨骼绑定和简单动作，并探索AI接入的管线优化（ClaudeCodex、Tripo3D）。' } },
    { id: 'git', name: 'Git / P4V / SVN', glyph: 'Git', level: 'proficient', used: [], note: { en: 'Version control with Git, P4V and SVN across several projects.', zh: '多个项目均使用Git/P4V/SVN进行版本管理。' } },
    { id: 'codex', name: 'Claude / Codex', glyph: 'AI', level: 'proficient', used: ['magnetwin'], note: { en: 'Deep dives into wiring AI agents into the full pipeline: documents drive several AI sessions through scheduling, building and testing, and everything has to be human-readable, editable and signed off by hand.', zh: '深入探索AI Agent的全流程管线接入和优化，文档驱动多个 AI 会话排期、执行、测试，要求人类可读、可编辑并通过人工验收。' } },
    { id: 'vs', name: 'Visual Studio / VS Code / JetBrain Rider', glyph: 'VS', level: 'proficient', used: ['magnetwin'], note: { en: 'My everyday IDEs for writing code.', zh: '熟练使用代码开发的IDE。' } },
    { id: 'gcp', name: 'Google Cloud Platform', glyph: 'GC', level: 'familiar', used: [], note: { en: 'Google’s tools for keeping team documents organized and in sync.', zh: '使用Google平台的各种工具进行团队文档管理、同步。' } },
    // From the old résumé page's "Game Development" group (resume.gamedev).
    { id: 'bp', name: 'Blueprint', glyph: 'BP', level: 'mastered', used: ['rta'], note: { en: 'Return to Azeroth is hand-built in Blueprints end to end. The USC Games projects were prototyped in Blueprints, then moved to C++.', zh: '《重返艾泽拉斯》全程蓝图手搓。USC Games的项目均为蓝图搭建原型，再转C++开发。' } },
    { id: 'cg', name: 'Computer Graphics', glyph: 'CG', level: 'familiar', used: [], note: { en: 'Graphics optimizations in the engine course, such as render culling and a particle system.', zh: '引擎课做过计算机图形相关优化，如渲染剔除和粒子系统。' } },
    { id: 'maya', name: 'Autodesk Maya', glyph: 'Ma', level: 'familiar', used: [], note: { en: 'Used for level building in the engine course.', zh: '引擎课在做关卡搭建时用过。' } }
  ] as { id: string; name: string; glyph: string; level: 'mastered' | 'proficient' | 'familiar'; used: string[]; note: Localized; check?: boolean }[],
  repLevels: [
    { en: 'Neutral', zh: '中立' }, { en: 'Friendly', zh: '友善' }, { en: 'Honored', zh: '尊敬' }, { en: 'Revered', zh: '崇敬' }, { en: 'Exalted', zh: '崇拜' }
  ] as Localized[],
  repNote: { en: 'Standing goes by time spent there.', zh: '声望等级按在那里待的时间排。' },
  rep: [
    {
      id: 'netease',
      level: 2,
      name: { en: 'NetEase Leihuo', zh: '网易雷火' },
      sub: { en: 'Justice Online Mobile · Combat Design Intern · Mar – Aug 2026', zh: '《逆水寒》手游 · 战斗策划实习 · 2026 年 3 月 – 8 月' },
      standing: 'done',
      quests: [
        { en: 'Designed 4 general skills for the 4.1.1 “New World” expansion: two shipped Chengying Bow skills and two unreleased.', zh: '为 4.1.1「新世界」资料片设计 4 个全职业通用技能：两个已上线的承影弓技能，两个未上线。' },
        { en: 'Coordinated animation, VFX, audio and technical integration end to end; tuned frame data and hit-stop through playtests.', zh: '端到端协调动画、特效、音频和技术接入，通过测试调帧数据和打击停顿。' },
        { en: 'Reworked many legacy skills for the season’s combat overhaul; built a 3C system for sub-weapon mechanics.', zh: '配合新赛年战斗大改翻新大量旧技能；为副武器机制搭了一套 3C。' }
      ]
    },
    {
      id: 'uscgames',
      level: 1,
      name: { en: 'USC Games', zh: 'USC Games' },
      sub: { en: 'The Dreamcatchers (AGP) · Zero Conspiracies (GLO) · 2026 – present', zh: 'The Dreamcatchers（AGP）· Zero Conspiracies（GLO）· 2026 至今' },
      standing: 'ongoing',
      quests: [
        { en: 'The Dreamcatchers: combat designer in a ~55-person team; rebalanced the boss fight with my own simulator; built aiming, the orb’s rebound, the camera and abilities in Blueprints and C++; wrote the Combat Damage System TDD.', zh: 'The Dreamcatchers：约 55 人团队的战斗策划；用自己写的模拟器重定 Boss 战数值；用蓝图和 C++ 实现瞄准、球的反弹、镜头和角色能力；写了 Combat Damage System 的 TDD。' },
        { en: 'Zero Conspiracies: combat designer / producer; battle flow, enemy faction AI and the results screen; data-driven agent training; produced a 4-person pod for 6 sprints; targeting a Philippines launch.', zh: 'Zero Conspiracies：战斗策划 / 制作人；做了战斗流程、敌方阵营 AI 和结算面板，以及数据驱动的特工训练；以 Producer 身份带 4 人小组 6 个 sprint；计划在菲律宾上线。' }
      ]
    },
    {
      // Old résumé page: resume.research* ("under review" there; the paper has since been published, see the side quest).
      id: 'research',
      level: 2,
      name: { en: 'AI medical imaging research', zh: 'AI 医学影像研究' },
      sub: { en: 'AI Medical Imaging Research Assistant · Northwestern University · Remote · Jun 2024 – May 2025', zh: 'AI 医学影像研究助理 · 西北大学 · 远程 · 2024 年 6 月 – 2025 年 5 月' },
      standing: 'done',
      quests: [
        { en: 'Collaborated with AIMP-Lab on accelerated MRI reconstruction. Built a dual-domain, multi-path, self-supervised diffusion pipeline with Python and TensorFlow; the paper was published in IEEE TNNLS in 2026.', zh: '与 AIMP-Lab 合作开展快速 MRI 重建研究，使用 Python 和 TensorFlow 构建双域、多路径、自监督扩散模型；参与的论文已于 2026 年发表在 IEEE TNNLS。' }
      ],
      tags: ['Python', 'TensorFlow', 'PyTorch', 'NumPy', 'Linux']
    },
    {
      id: 'usc',
      group: 'academy',
      level: 3,
      name: { en: 'University of Southern California', zh: '南加州大学' },
      sub: { en: 'M.S. Computer Science · Los Angeles, CA · Aug 2025 – Dec 2027', zh: '计算机科学硕士 · 洛杉矶 · 2025 年 8 月 – 2027 年 12 月' },
      standing: 'ongoing',
      quests: [
        { en: 'M.S. in Computer Science, Aug 2025 – Dec 2027', zh: '计算机科学硕士，2025 年 8 月 – 2027 年 12 月' },
        { en: 'Focus: software engineering and game development', zh: '方向：软件工程与游戏开发' }
      ]
    },
    {
      id: 'hust',
      group: 'academy',
      level: 4,
      name: { en: 'Huazhong University of Science and Technology', zh: '华中科技大学' },
      sub: { en: 'B.Eng. Biomedical Engineering · Wuhan, China · Aug 2021 – Jun 2025', zh: '生物医学工程学士 · 武汉 · 2021 年 8 月 – 2025 年 6 月' },
      standing: 'done',
      quests: [
        { en: 'B.Eng. in Biomedical Engineering, Aug 2021 – Jun 2025', zh: '生物医学工程学士，2021 年 8 月 – 2025 年 6 月' },
        { en: 'Focus: AI medical imaging and interdisciplinary research', zh: '方向：AI 医学影像与交叉学科研究' },
        { en: '2024 MCM Honorable Mention (Mathematical Contest in Modeling, three-person team)', zh: '2024 年美国大学生数学建模竞赛（MCM）荣誉奖，三人团队' }
      ]
    }
  ] as { id: string; group?: 'academy'; level: number; name: Localized; sub: Localized; standing: 'done' | 'ongoing'; quests: Localized[]; tags?: string[] }[],
  academyTitle: { en: 'Academies', zh: '学院' },
  /** The USC Games row also opens the hidden co-op raid. */
  repRaidHint: { en: '', zh: '' },
  standing: { done: { en: 'Completed', zh: '已完成' }, ongoing: { en: 'In progress', zh: '进行中' } },
  /** Skills from the résumé; which project trained each one is a draft mapping until Seven confirms. */
  talents: [
    { id: 'combat', name: { en: 'Combat Design', zh: '战斗设计' }, glyph: '⚔', from: ['nsh', 'rta', 'magnetwin'] },
    { id: 'gameplay', name: { en: 'Gameplay Design', zh: '玩法设计' }, glyph: '◆', from: ['shimmer', 'steam', 'magnetwin'] },
    { id: 'prog', name: { en: 'Programming', zh: '程序开发\n' }, glyph: '{}', from: ['rta', 'magnetwin', 'shimmer'] },
    { id: 'debug', name: { en: 'Debugging', zh: '调试' }, glyph: '⚙', from: ['magnetwin', 'engine'] },
    { id: 'engines', name: { en: 'Game Engines', zh: '游戏引擎' }, glyph: '▣', from: ['engine'] },
    { id: 'tabletop', name: { en: 'Tabletop Design', zh: '桌游设计' }, glyph: '⚀', from: [] }
  ] as { id: string; name: Localized; glyph: string; from: string[] }[],
  talentNote: { en: 'Learned through', zh: '习得方式' },
  /** Old résumé page: resume.languages (tags updated to the new CV's list), resume.spoken / english / chinese. */
  langTitle: { en: 'Languages', zh: '语言' },
  codeLangs: { en: 'Programming', zh: '编程语言' },
  codeTags: ['C / C++', 'C#', 'Python', 'Java', 'RISC-V', 'Verilog', 'MATLAB', 'HTML / CSS'],
  spokenTitle: { en: 'Spoken', zh: '口语' },
  spoken: [
    { id: 'en', name: { en: 'English', zh: '英语' }, text: { en: 'English · Professional proficiency · TOEFL iBT 100', zh: '英语 · 专业工作水平 · 托福 100' }, fill: 0.78 },
    { id: 'zh', name: { en: 'Chinese', zh: '中文' }, text: { en: 'Chinese · Native', zh: '中文 · 母语' }, fill: 1 }
  ],
  /** Old résumé page: resume.beyond / beyondBody. */
  interestsTitle: { en: 'Interests', zh: '兴趣' },
  interests: { en: 'I love all kinds of games, literature, film and distance running. In college I published a short story and finished a half marathon.', zh: '热爱各种游戏、文学、电影和长跑，本科期间发表过短篇小说，完成过半程马拉松。' },
  talentEmpty: { en: 'No level on the map for this one', zh: '地图上没有对应的关卡' },
  levelNames: {
    nsh: { en: '1-1 Justice Online', zh: '1-1 逆水寒' },
    shimmer: { en: '1-4 Shimmer', zh: '1-4 Shimmer' },
    magnetwin: { en: '2-1 Magnetwin', zh: '2-1 Magnetwin' },
    rta: { en: '2-2 Return to Azeroth', zh: '2-2 重返艾泽拉斯' },
    steam: { en: '2-4 Steam Simulator', zh: '2-4 Steam 模拟器' },
    engine: { en: '3-1 Game Engine Optimization', zh: '3-1 游戏引擎优化' }
  } as Record<string, Localized>,
  played: [
    ['Games on Steam', '1500+h'],
    ['World of Warcraft', '1000+h'],
    ['League of Legends', '500+h'],
    ['Overwatch', '300+h'],
    ['Elden Ring', '200+h'],
    ['Hearthstone Battlegrounds', '150+h'],
    ['Hollow Knight', '100+h'],
    ['Diablo IV', '100+h'],
    ['Crusader Kings III', '100+h']
  ],
  playedMore: { en: 'And many more…', zh: '还有很多……' },
  /** Only things that happened. */
  achievements: [
    { id: 'nsh', date: '2026', name: { en: 'Shipped', zh: '上线' }, text: { en: 'Two Chengying Bow skills went live in Justice Online Mobile’s 4.1.1 update', zh: '两个承影弓技能在《逆水寒》手游 4.1.1 上线' } },
    { id: 'shimmer', date: '2025-12', name: { en: 'First week', zh: '首周' }, text: { en: 'Shimmer, out on TapTap on 2025-12-07, reached 60+ downloads in its first week', zh: 'Shimmer 2025-12-07 上线 TapTap，首周 60+ 下载' } },
    { id: 'taptap', date: '2025-11', name: { en: '21 days', zh: '21 天' }, text: { en: 'Delivered Shimmer for TapTap’s 21-day Game Jam', zh: '在 TapTap 21 天 Game Jam 交付 Shimmer' } },
    { id: 'ld58', date: '2025-10', name: { en: 'Ludum Dare 58', zh: 'Ludum Dare 58' }, text: { en: 'Delivered Steam Simulator for Ludum Dare 58', zh: '在 Ludum Dare 58 交付 Steam 模拟器' } },
    { id: 'tnnls', date: '2026', name: { en: 'Published', zh: '发表' }, text: { en: 'MRI reconstruction paper published in IEEE TNNLS, 2026', zh: 'MRI 重建论文 2026 年发表于 IEEE TNNLS' } },
    { id: 'engine', date: '2025-12', name: { en: '+50%', zh: '+50%' }, text: { en: 'Engine work raised stress-test frame rate by more than 50%', zh: '引擎优化让压力测试帧率提高 50% 以上' } },
    // P15: the two side quests mcm and fiction.
    { id: 'mcm', date: '2024', name: { en: 'Honorable Mention', zh: '荣誉奖' }, text: { en: 'MCM 2024 (Mathematical Contest in Modeling), three-person team', zh: '2024 年美国大学生数学建模竞赛（MCM），三人团队' } },
    { id: 'fiction', date: '2022-08', name: { en: 'In print', zh: '见报' }, text: { en: 'Short story “Goodbye, Partner” published in China Youth Writers’ Newspaper', zh: '短篇小说《再见，伙伴》发表于《中国青年作家报》' } }
  ],
  exportCard: { en: 'Export character card (PDF)', zh: '导出角色卡（PDF）' },
  invite: { en: 'Invite to group', zh: '组队邀请' },
  inviteTitle: { en: 'Contact', zh: '联系方式' },
  resume: '/cv/Seven_CV.pdf',
  /** Empty url = not supplied yet. */
  contacts: [
    { id: 'mail', label: 'Email', url: 'mailto:yuxuanz7@usc.edu', text: 'yuxuanz7@usc.edu' },
    { id: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/yuxuanz777', text: 'linkedin.com/in/yuxuanz777' },
    { id: 'github', label: 'GitHub', url: 'https://github.com/yuxuanz777', text: 'github.com/yuxuanz777' },
    { id: 'bilibili', label: 'Bilibili', url: 'https://space.bilibili.com/341720179', text: 'space.bilibili.com/341720179' },
    { id: 'douyin', label: '抖音 Douyin', url: 'https://www.douyin.com/user/MS4wLjABAAAAOPsytBPFZarcCeCv4Y_qnH6AFvIuMQrkA9ZRwWasE08', text: 'Magnetwin磁生双刃' },
    { id: 'youtube', label: 'YouTube', url: '', text: '' },
    { id: 'itch', label: 'itch.io', url: 'https://9tchaser.itch.io', text: '9tchaser.itch.io' },
    // Old résumé page: resume.locationLabel / locationValue.
    { id: 'where', label: { en: 'Location', zh: '所在地' }, url: '', text: { en: 'Los Angeles, CA', zh: '美国加州洛杉矶' } }
  ] as { id: string; label: string | Localized; url: string; text: string | Localized }[],
  missing: { en: 'link to come', zh: '链接待补' }
}

/**
 * The profile tab (P9c), moved from the old home page's "My path" section (about.*) and the design lab's closing line.
 * Stats are the old home page's numbers.
 */
export const about = {
  eyebrow: { en: 'Introduction', zh: '个人介绍' },
  title: { en: 'My path', zh: '我的旅程' },
  lead: {
    en: 'Hi, I’m Seven (Yuxuan) Zhang, an MSCS student at USC focused on game design & engineering. I design and build gameplay systems — combat, levels, items, and skills — and the technology that makes imagined worlds feel real.',
    zh: '我是张宇瑄，南加州大学计算机科学硕士研究生，专注于游戏设计与工程实现。我设计并搭建玩法系统——战斗、关卡、物品与技能，以及让幻想世界真正运转起来的技术。'
  },
  body: {
    en: 'My journey began in biomedical engineering and AI medical-imaging research, then crossed into game development. Rigorous research methods, systems thinking and a love of fantasy worlds shape how I make things today. I was also a Combat Designer Intern on NetEase Leihuo’s MMO Justice Online Mobile, and I keep building solo and team projects in Unity and Unreal Engine.',
    zh: '我的旅程始于生物医学工程与 AI 医学影像研究，随后跨越学科边界投身游戏开发。严谨的研究方法、系统思维，以及对奇幻世界的热爱，共同塑造了我今天的创作方式。我还曾在网易雷火《逆水寒》手游 MMO 项目担任战斗策划实习生，并持续使用 Unity 与 Unreal Engine 进行独立和团队开发。'
  },
  motto: { en: 'Building systems with clarity. Shaping worlds with intent.', zh: '以清晰构筑系统，以意图塑造世界。' },
  quest: { en: 'Looking for game design and programming roles', zh: '正在寻找游戏策划与程序开发相关机会' },
  location: { en: 'Los Angeles · Available worldwide', zh: '洛杉矶 · 接受全球合作' },
  photo: '/img/photo3.png',
  photoAlt: { en: 'Seven (Yuxuan) Zhang', zh: '张宇瑄' },
  stats: [
    { id: 'games', value: '5+', label: { en: 'Game projects', zh: '游戏项目' } },
    { id: 'engines', value: '2', label: { en: 'Game engines', zh: '游戏引擎' } },
    { id: 'research', value: '1', label: { en: 'Research paper', zh: '研究论文' } }
  ],
  craftTitle: { en: 'What I craft', zh: '我的专长' },
  craft: [
    { id: 'systems', glyph: '⚔', title: { en: 'Gameplay Systems', zh: '玩法系统' }, body: { en: 'Combat, movement, abilities, progression, save systems, and the small interactions that make play feel responsive.', zh: '战斗、移动、技能、成长、存档，以及让操作变得灵敏而可信的每一个细节。' } },
    { id: 'engine', glyph: '⌘', title: { en: 'Engine Work', zh: '引擎开发' }, body: { en: 'C++, rendering optimization, animation pipelines, physics components, and practical tools for faster iteration.', zh: 'C++、渲染优化、动画管线、物理组件，以及帮助团队快速迭代的实用工具。' } },
    { id: 'ai', glyph: '◈', title: { en: 'Intelligent Systems', zh: '智能系统' }, body: { en: 'AI-informed research and gameplay logic, backed by experience with Python, TensorFlow, and data-driven problem solving.', zh: '结合 AI 研究与游戏逻辑，运用 Python、TensorFlow 和数据驱动方法解决复杂问题。' } }
  ]
}

