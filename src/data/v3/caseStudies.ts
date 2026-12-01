/**
 * v3 case studies (website-v3-plan.md §2 schema), English and Chinese side by side.
 *
 * Migration rule: every sentence of the old GameProjectsData HTML lives here verbatim
 * (intro, the bullet list and its heading, video, links). Each bullet is stored once in
 * `myWork`; the level page's sections point at it by index, so the visual text editor
 * finds every string exactly once.
 */

export interface Localized { en: string; zh: string }
export type WorldId = 'rta' | 'shimmer' | 'steam' | 'magnetwin' | 'mage' | 'nsh' | 'dreamcatcher' | 'zero' | 'engine'

export interface Media {
  kind: 'image' | 'loop' | 'youtube' | 'bilibili'
  title: Localized
  /** image / poster url, or loop video base (without extension). */
  src?: string
  poster?: string
  /** YouTube / Bilibili video id */
  id?: string
}

export interface Pillar {
  id: string
  title: Localized
  /** Index into `myWork`, or 'intro' for the opening paragraph. */
  from: number | 'intro'
  media?: Media
  /** One badge per section at most. */
  badge?: string
  draft?: boolean
}

export interface Link { label: Localized; url: string }

/** A shipped skill on the hidden level: icon, type, a short summary in Seven's words, and a jump into the official video. */
/** An unreleased skill: shown as a locked card, nothing else is said about it. */
export interface LockedSkill { id: string; locked: true }

export interface SkillCard {
  id: string
  name: Localized
  type: Localized
  summary: Localized
  icon: string
  video: Link
  badge: string
}

/**
 * Playable toys (P3). Every number lives here, not in the components, and every number is a demo value
 * until Seven supplies the real ones.
 */
export interface ComboHit {
  /** Frames of each phase at `fps`. */
  startup: number
  active: number
  recovery: number
  /** Cancel window inside recovery, 1-based and inclusive: [6, 14] = recovery frames 6 to 14. */
  cancel: [number, number]
}
export interface ComboToyParams {
  kind: 'combo'
  fps: number
  hits: ComboHit[]
  /**
   * Enemy attack loop: `cycle` frames per swing, a `windup` telegraph, and an i-frame window right before impact
   * (a dodge roll started inside it is still invulnerable when the hit lands). A roll within `lateGrace` frames
   * after an impact counts as late.
   */
  enemy: { cycle: number; windup: number; iframeWindow: number; firstDelay: number; lateGrace: number }
}
export interface LayerPlatform { layer: 'A' | 'B'; x: number; y: number; w: number }
export interface LayersToyParams {
  kind: 'layers'
  /** Canvas size in game pixels (drawn pixelated). */
  view: { w: number; h: number }
  /** Walk speed (px/s) and gravity (px/s²). */
  speed: number
  gravity: number
  start: { x: number; y: number }
  goalX: number
  platforms: LayerPlatform[]
  colors: { A: string; B: string; sky: string; skyLow: string; city: string; hero: string; goal: string; boss: string }
  /**
   * Boss stage after the platforms: the boss charges from the right along the floor at `floorY`. `obstacleX` is a wall
   * that exists only in `obstacleLayer`. Switch into that layer while the boss is between `windowFrom` and `windowTo`
   * px from the wall: earlier and the boss sees the wall and brakes; later and it reaches you first. `hits` crashes win.
   */
  boss: {
    floorY: number
    heroX: number
    obstacleX: number
    obstacleLayer: 'A' | 'B'
    startX: number
    speed: number
    windowFrom: number
    windowTo: number
    hits: number
    pauseMs: number
  }
}
export interface MarketGame { id: string; name: Localized; genre: string; color: string; price: number }
export interface MarketToyParams {
  kind: 'market'
  balance: number
  rounds: number
  /** One price tick = one round. */
  tickMs: number
  genres: { id: string; name: Localized }[]
  games: MarketGame[]
  /** Random drift per tick (±fraction) and the extra push for the round's hot genre. */
  volatility: number
  trendBoost: number
  events: {
    sale: { chance: number; factor: number }
    hot: { chance: number; factor: number }
    transfer: { chance: number; amount: number }
  }
}
/**
 * Magnetwin's rule in one strip of floor: a pulse of one pole hits the nearest block; like poles repel, unlike attract.
 * A block pulled in is held at your side; the same pole again launches it. Speeds in px/s, friction in px/s².
 */
export interface MagnetToyParams {
  kind: 'magnet'
  view: { w: number; h: number }
  floorY: number
  playerX: number
  /** Pulse reach from the player. */
  range: number
  wallX: number
  blocks: { pol: '+' | '-'; x: number }[]
  enemies: { x: number }[]
  pullSpeed: number
  pushSpeed: number
  launchSpeed: number
  friction: number
  /** A block (or a knocked enemy) at least this fast knocks out what it hits. */
  killSpeed: number
  /** Sand grains when an enemy breaks: on its own, or against the wall. */
  grains: { normal: number; wall: number }
  hitstop: number
  colors: { pos: string; neg: string; floor: string; wall: string; enemy: string; sand: string; player: string }
}
export type ToyParams = ComboToyParams | LayersToyParams | MarketToyParams | MagnetToyParams
export interface Toy {
  /** The pillar this toy sits in: playing it once counts as reading that section. */
  pillar: string
  /** One line: which mechanic this toy demonstrates. */
  what: Localized
  params: ToyParams
  /** Taken off the page (the component and data stay): its section counts as read on scroll again. */
  off?: boolean
}

/** "How it was made": screenshots plus a short caption each; text is a draft until Seven confirms it. */
export interface ProcessCard { img: string; title: Localized; text: Localized }
export interface Process {
  title: Localized
  cards: ProcessCard[]
  /** Seven's own dev journal, if there is one. */
  journal?: Link
  draft?: boolean
}

export interface CaseStudy {
  id: WorldId
  /** URL segment when it differs from the id (/games/<slug>). */
  slug?: string
  level: string
  status: 'released' | 'in-development' | 'hidden'
  year: Localized
  role: Localized
  roleDraft?: boolean
  /** Empty when it does not apply (the internship). */
  engine: string
  /** Studio, for industry work. */
  studio?: Localized
  tags: string[]
  hero: { title: Localized; subtitle?: Localized; pitch: Localized; media?: Media }
  /** Which game the work shipped in (industry work). */
  game?: Localized
  genre: Localized
  kind: Localized
  /** Old opening paragraph (formerly the first <div class="paragraph">). */
  intro: Localized
  myWorkTitle: Localized
  myWork: Localized[]
  /** Render myWork as one list (instead of one section per item), optionally flagged as draft. */
  myWorkList?: { draft?: boolean; badge?: string }
  skills?: SkillCard[]
  /** Unreleased skills, drawn as locked cards after the shipped ones. */
  lockedSkills?: LockedSkill[]
  /** Where the skill summaries come from. */
  skillsSource?: Link
  pillars: Pillar[]
  toy?: Toy
  process?: Process
  /** Extra things that count as "read" (and drop a badge) on pages with their own body, e.g. Magnetwin. */
  extraReads?: { id: string; badge?: string }[]
  media: Media[]
  links: Link[]
  /** Old list-view fields, kept so the legacy grid can be rebuilt from this file. */
  legacy?: { listTitle: Localized; cover: string; accentColor: string; isHigh: boolean; isWide: boolean }
}

export interface Badge {
  id: string
  /** The level it belongs to; 'coop' = the hidden co-op raid (not a level page). */
  world: WorldId | 'coop'
  /** Short label shown under the pixel icon. */
  label: string
  name: Localized
  /** Raster icon instead of a hand-drawn sprite (pre-pixelated, shown with crisp edges). */
  image?: string
  /** Hidden badges never count toward the lobby total. */
  hidden?: boolean
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'rta',
    level: '2-2',
    status: 'released',
    year: { en: '2026 —', zh: '2026 —' },
    role: { en: 'Design and engineering, personal project', zh: '设计与实现，个人项目' },
    engine: 'Unreal Engine 5',
    tags: ['Unreal Engine 5', 'Blueprint'],
    hero: {
      title: { en: 'Return to Azeroth', zh: '重返艾泽拉斯' },
      pitch: {
        en: 'A solo Warcraft fan project in UE5. It explores 3C, attack and defence, multidirectional dodge rolls and combat skills, plus level building and item rewards, all hand-built in Blueprints. Boss phases run on Behavior Trees.',
        zh: '魔兽同人UE5个人项目。\n探索 3C、攻防与多方向翻滚闪避、战技，以及关卡搭建和物品奖励，全部用蓝图手搓；Boss 阶段由行为树驱动。'
      },
      media: { kind: 'image', src: '/img/projects/return-to-azeroth-cover-v2.webp', title: { en: 'Return to Azeroth key art', zh: '重返艾泽拉斯主视觉' } }
    },
    genre: { en: 'Solo Souls-like ARPG prototype', zh: '个人类魂ARPG原型' },
    kind: { en: 'Souls-like ARPG · Warcraft fan project', zh: '类魂ARPG·魔兽同人' },
    intro: {
      en: 'Return to Azeroth is a Warcraft fan-made action RPG that reframes the IP in a Souls-like combat structure. I own both the design and technical implementation of this personal Unreal Engine 5 project.',
      zh: '重返艾泽拉斯是一款魔兽同人动作角色扮演游戏，以类魂战斗框架重新演绎原作内容。这个 Unreal Engine 5 个人项目的设计与技术实现均由我负责。'
    },
    myWorkTitle: { en: 'Design & engineering highlights', zh: '设计与工程亮点' },
    myWork: [
      {
        en: 'Built character 3C, dynamic combos and multidirectional dodge rolls in Blueprints, readable and easy for designers to edit',
        zh: '完成蓝图自建的角色 3C、动态连招与多方向翻滚闪避，设计者可读且编辑友好'
      },
      {
        en: 'Hand-built every system in Blueprints, with no C++',
        zh: '所有系统都在蓝图里手搓实现，没有用 C++'
      },
      {
        en: 'Building out the level, item, and skill systems: playable levels, an item system, and a skill system layered on the combat foundation',
        zh: '推进关卡、物品与技能系统的制作：搭建可游玩关卡、物品系统，以及建立在战斗框架之上的技能系统'
      },
      {
        en: 'Created boss phases and enemy AI with Behavior Trees and State Trees',
        zh: '结合行为树与状态树实现 Boss 阶段和敌人 AI'
      },
      {
        en: 'Authored the design and technical documentation that keeps the project architecture and combat goals aligned',
        zh: '编写设计与技术文档，使项目架构始终服务于战斗体验目标'
      }
    ],
    pillars: [
      { id: 'combat', from: 0, title: { en: '3C, combos and dodge rolls', zh: '3C、连招与翻滚闪避' }, badge: 'rta-dodge' },
      { id: 'blueprint', from: 1, title: { en: 'All in Blueprints', zh: '全部蓝图手搓' }, badge: 'rta-bp' },
      { id: 'systems', from: 2, title: { en: 'Levels, items and skills', zh: '关卡、物品与技能系统' }, badge: 'rta-systems' },
      {
        id: 'boss',
        from: 3,
        title: { en: 'Boss and enemy AI', zh: 'Boss 与敌人 AI' },
        badge: 'rta-boss',
        media: { kind: 'loop', src: '/media/rta-hogger-loop-v1', poster: '/media/rta-hogger-loop-v1.jpg', title: { en: 'Hogger boss fight, 7-second loop', zh: '霍格 Boss 战，7 秒循环' } }
      },
      { id: 'docs', from: 4, title: { en: 'Design and technical docs', zh: '设计与技术文档' } }
    ],
    toy: {
      // P5a: replaced on the page by the Northshire breakdown map; kept here, switched off.
      off: true,
      pillar: 'combat',
      what: {
        en: 'Combo cancel windows and dodge-roll i-frames: press again inside the recovery’s cancel window to chain the next hit, and roll so the i-frames cover the enemy’s hit.',
        zh: '连招的取消窗口和翻滚无敌帧：在收招的可取消帧里再按，才能接上下一段；在敌人攻击的无敌帧窗口里按 Shift 翻滚，才算闪避成功。'
      },
      params: {
        kind: 'combo',
        fps: 60,
        hits: [
          { startup: 8, active: 4, recovery: 18, cancel: [6, 14] },
          { startup: 8, active: 4, recovery: 18, cancel: [6, 14] },
          { startup: 8, active: 4, recovery: 18, cancel: [6, 14] }
        ],
        enemy: { cycle: 150, windup: 48, iframeWindow: 12, firstDelay: 60, lateGrace: 24 }
      }
    },
    // The demos (Bilibili / YouTube) live in the dev-demo timeline now.
    media: [],
    links: [],
    extraReads: [{ id: 'northshire', badge: 'rta-northshire' }],
    legacy: {
      listTitle: { en: 'Return to Azeroth · Unreal Engine 5', zh: '重返艾泽拉斯 · Unreal Engine 5' },
      cover: '/img/projects/return-to-azeroth-cover-v2.webp',
      accentColor: '#6aa69b',
      isHigh: false,
      isWide: true
    }
  },
  {
    id: 'shimmer',
    level: '1-4',
    status: 'released',
    year: { en: '2025', zh: '2025' },
    role: { en: 'Combat & systems designer, Unity programmer · 7-person jam team', zh: '战斗与系统策划、Unity 程序 · 7 人 Jam 团队' },
    engine: 'Unity',
    tags: ['Unity', 'C#', 'Game Jam', 'Team'],
    hero: {
      title: { en: 'Shimmer', zh: 'Shimmer' },
      pitch: {
        en: 'A Unity team project. Jumping and dashing carry the player between two layers of the game; switching layers is also how you beat the boss: lure its charge, switch, and it crashes into an obstacle that wasn’t there a moment ago.',
        zh: 'Unity多人共同开发。跳跃和冲刺让玩家在两个游戏图层之间穿梭；切换图层也是打败 Boss 的方法：吸引Boss 冲过来，切图层，它就会撞上原本不存在的障碍物。'
      },
      media: { kind: 'image', src: '/img/projects/shimmer-original-cover.jpg', title: { en: 'Shimmer cover', zh: 'Shimmer 封面' } }
    },
    genre: { en: '2D platformer', zh: '2D 平台冒险' },
    kind: { en: '2D platformer, team project for TapTap’s 21-day jam on “BUG”', zh: '2D 平台冒险，TapTap 21 天 Game Jam「BUG」团队作品' },
    intro: {
      en: 'Shimmer is a 2D platforming adventure created for TapTap’s 21 Days Game Jam around the theme “BUG.” Jumping and dashing let the player cross between layers of reality, avoid enemy attacks, and turn spatial perception into a combat tool.',
      zh: 'Shimmer 是为 TapTap 21 天 Game Jam 制作的 2D 平台冒险游戏，主题为“BUG”。玩家通过跳跃和冲刺在不同现实层之间穿梭，躲避攻击，并将空间层级转化为战斗工具。'
    },
    myWorkTitle: { en: 'What I built', zh: '我的主要工作' },
    myWork: [
      { en: 'Responsive jumping, dashing, and layer-switching mechanics', zh: '实现具有良好反馈的跳跃、冲刺与位面切换机制' },
      { en: 'Enemies and encounters designed around cross-layer movement', zh: '围绕跨位面移动设计敌人与战斗遭遇' },
      {
        en: 'Layer switching as the boss-kill mechanic: bait the boss’s charge, switch layers, and it crashes into an obstacle from the other reality',
        zh: '把位面切换做成打 Boss 的手段：引 Boss 冲撞，切换位面，它就会撞上另一层现实里的障碍物'
      },
      { en: 'Complete save/load flow and settings for audio, graphics, controls, and localization', zh: '完成存档、读档及音频、画面、控制设置系统' },
      { en: 'Chinese and English language support with a dynamic soundtrack', zh: '支持中英文切换，并制作随玩法变化的动态配乐' },
      // From the updated résumé.
      { en: 'Released localized PC, WebGL and Android builds on itch.io and TapTap, reaching 60+ first-week downloads', zh: '发布 PC、WebGL、Android 三个平台的本地化版本，上架 itch.io 和 TapTap，首周 60+ 下载' }
    ],
    pillars: [
      { id: 'jam', from: 'intro', title: { en: 'The jam', zh: '这场 Jam' }, badge: 'shimmer-jam' },
      { id: 'movement', from: 0, title: { en: 'Movement and layer switching', zh: '移动与位面切换' }, badge: 'shimmer-layer' },
      { id: 'encounters', from: 1, title: { en: 'Cross-layer encounters', zh: '跨位面遭遇' }, badge: 'shimmer-encounter' },
      { id: 'boss', from: 2, title: { en: 'Beating the boss with a layer switch', zh: '用切换位面打 Boss' } },
      { id: 'save', from: 3, title: { en: 'Save and settings', zh: '存档与设置' } },
      { id: 'language', from: 4, title: { en: 'Bilingual localization and dynamic music', zh: '双语本地化与动态配乐' } },
      { id: 'release', from: 5, title: { en: 'Three platforms, two stores', zh: '三个平台、两个商店' } }
    ],
    toy: {
      pillar: 'movement',
      what: {
        en: 'Layer switching, used two ways: each reality holds half the platforms, and only the layer you’re in has collision. Clear the platforms to reach the boss, time your switch as it charges, and the other layer’s wall lands in its path.',
        zh: '位面切换的两种用法：两层现实各有一半平台，切到哪一层，哪一层的平台才有碰撞盒。走完平台进入Boss战，看准Boss 冲过来时机切图层，另一层的墙就会挡在它的冲撞路线上。'
      },
      params: {
        kind: 'layers',
        view: { w: 320, h: 140 },
        speed: 36,
        gravity: 520,
        start: { x: 14, y: 84 },
        goalX: 306,
        platforms: [
          { layer: 'A', x: 0, y: 84, w: 92 },
          { layer: 'B', x: 78, y: 90, w: 80 },
          { layer: 'A', x: 146, y: 98, w: 80 },
          { layer: 'B', x: 214, y: 104, w: 106 }
        ],
        colors: { A: '#46e3ff', B: '#ff4fd8', sky: '#140b2e', skyLow: '#3a1a78', city: '#22134c', hero: '#ece8ff', goal: '#f4cb52', boss: '#ff6a3d' },
        boss: { floorY: 104, heroX: 40, obstacleX: 120, obstacleLayer: 'B', startX: 300, speed: 120, windowFrom: 6, windowTo: 44, hits: 3, pauseMs: 900 }
      }
    },
    process: {
      title: { en: 'How it was made', zh: '开发过程' },
      cards: [
        {
          img: '/img/projects/shimmer/process/01-layer-idea.jpg',
          title: { en: 'Day one: the layer-switch idea', zh: '起点：切换现实层' },
          text: {
            en: 'The jam theme was “BUG”. The first recording is just a bar and a triangle in Unity, proving that switching which layer you stand in works at all.',
            zh: 'Jam 主题是“BUG”。最早的录屏里只有一根白条和一个红三角，先在 Unity 里确认“切换所在的现实层”这件事能跑通。'
          }
        },
        {
          img: '/img/projects/shimmer/process/02-level-sketch.jpg',
          title: { en: 'Early level sketch', zh: '早期关卡草图' },
          text: {
            en: 'An early hand-drawn level: rooftops, balconies and clouds as platforms. The journal keeps only this one page of it.',
            zh: '早期版本的手绘关卡：楼顶、阳台和云朵都是平台。开发日志里只留了这一张。'
          }
        },
        {
          img: '/img/projects/shimmer/process/03-prototype.jpg',
          title: { en: 'Fast prototype in blocks', zh: '色块快速原型' },
          text: {
            en: 'With the genre set to 2D platformer, the layer switch was rebuilt in coloured blocks and wired to an X-Glitch post-process for the cyberpunk look. The same switch later became the way to beat the boss: bait its charge, switch, and it hits a wall from the other layer.',
            zh: '类型定成 2D 平台后，用色块搭出可玩的切层原型，并接上 X-Glitch 故障后处理，做出赛博朋克的感觉。后来这个切层也成了打 Boss 的办法：引 Boss 冲撞，切层，让它撞上另一层的墙。'
          }
        },
        {
          img: '/img/projects/shimmer/process/04-saves-ui.jpg',
          title: { en: 'Art, levels and UI', zh: '美术、关卡和 UI' },
          text: {
            en: 'Pixel-city art replaced the blocks, and the save screen got slots with a level thumbnail, a timestamp, Load and Delete.',
            zh: '像素城市美术替换掉色块；存档界面的每个存档位带关卡截图和时间，可以读取或删除。'
          }
        },
        {
          img: '/img/projects/shimmer/process/05-mobile-build.jpg',
          title: { en: 'Polish, two languages, mobile', zh: '打磨、双语和手机版' },
          text: {
            en: 'The last pass added English and Chinese and a mobile build with an on-screen stick plus jump, dash and pause buttons.',
            zh: '最后一轮做中英双语和手机版：屏幕上加了虚拟摇杆，以及跳跃、冲刺、暂停按钮。'
          }
        }
      ],
      journal: { label: { en: 'Full dev journal', zh: '完整开发日志' }, url: 'https://cyber-fender-b99.notion.site/Shimmer-Dev-Journal-29fe5e57f4ac80b7962beb6680253261?source=copy_link' }
    },
    media: [
      { kind: 'youtube', id: 'BAjvydeLg3A', title: { en: 'Shimmer gameplay', zh: 'Shimmer 游戏演示' } }
    ],
    links: [
      { label: { en: 'Play on itch.io', zh: '在 itch.io 游玩' }, url: 'https://9tchaser.itch.io/Shimmer' },
      { label: { en: 'TapTap', zh: 'TapTap 页面' }, url: 'https://www.taptap.cn/app/779566?os=pc' },
      { label: { en: 'Source code', zh: '源代码' }, url: 'https://github.com/yuxuanz777/Shimmer' },
      { label: { en: 'Development journal', zh: '开发日志' }, url: 'https://cyber-fender-b99.notion.site/Shimmer-Dev-Journal-29fe5e57f4ac80b7962beb6680253261?source=copy_link' }
    ],
    legacy: {
      listTitle: { en: 'Shimmer · Unity & C#', zh: 'Shimmer · Unity 与 C#' },
      cover: '/img/projects/shimmer-original-cover.jpg',
      accentColor: '#8068c9',
      isHigh: true,
      isWide: true
    }
  },
  {
    id: 'steam',
    level: '2-4',
    status: 'released',
    year: { en: '2025', zh: '2025' },
    role: { en: 'Solo project: design and implementation', zh: '个人作品：设计与实现' },
    engine: 'Unity',
    tags: ['Unity', 'C#', 'Game Jam', 'Solo'],
    hero: {
      title: { en: 'Steam Simulator', zh: 'Steam 模拟器' },
      pitch: {
        en: 'Solo, in Unity. Buy, sell or keep games whose value drifts with a procedural market to grow your collection; different genres add up to different builds.',
        zh: 'Unity个人开发。买入、卖出或收藏价值随程序化市场浮动的游戏丰富自己的库存；不同游戏种类凑出不同构筑。'
      },
      media: { kind: 'image', src: '/img/projects/steam-simulator-icon.webp', title: { en: 'Steam Simulator title screen', zh: 'Steam 模拟器标题画面' } }
    },
    genre: { en: 'Strategy sim', zh: '策略模拟' },
    kind: { en: 'Solo strategy sim roguelike, Ludum Dare 58 on “Collector”', zh: '个人作品，策略模拟 Roguelike，Ludum Dare 58「收藏家」' },
    intro: {
      en: 'Steam Simulator is a strategy, simulation, and roguelike prototype made for Ludum Dare 58 under the theme “Collector.” Players trade games and shape a library whose value changes with an unpredictable market.',
      zh: 'Steam 模拟器是为 Ludum Dare 58 制作的策略、模拟与 Roguelike 原型，主题为“收藏家”。玩家需要买卖游戏，并经营一个价值会随市场不断变化的游戏库。'
    },
    myWorkTitle: { en: 'Core systems', zh: '核心系统' },
    myWork: [
      { en: 'Buy, sell, or store games with individual fluctuating values', zh: '买入、卖出或收藏拥有独立波动价值的游戏' },
      { en: 'Procedurally generated catalogs, genres, and base prices', zh: '程序化生成游戏目录、类型与基础价格' },
      { en: 'Random events, sales, transfers, and genre-specific market behavior', zh: '随机事件、折扣、资金变化与类型特有的市场行为' },
      { en: 'Readable strategy decisions within a compact game-jam scope', zh: '在紧凑的 Game Jam 规模内提供清晰的策略决策' }
    ],
    pillars: [
      { id: 'jam', from: 'intro', title: { en: 'The jam', zh: '这场 Jam' }, badge: 'steam-jam' },
      { id: 'trading', from: 0, title: { en: 'Trading', zh: '买卖交易' }, badge: 'steam-market' },
      { id: 'catalog', from: 1, title: { en: 'Procedural catalog', zh: '程序化目录' }, badge: 'steam-proc' },
      { id: 'events', from: 2, title: { en: 'Market events', zh: '市场事件' } },
      { id: 'scope', from: 3, title: { en: 'Scope for a jam', zh: 'Jam 范围内的取舍' } }
    ],
    toy: {
      pillar: 'trading',
      what: {
        en: 'Fluctuating value and random events: prices move every round, and when you buy or sell decides what your collection is worth at the end.',
        zh: '波动价值和随机事件：每一回合价格都会变，什么时候买、什么时候卖，决定最后的收藏价值。'
      },
      params: {
        kind: 'market',
        balance: 500,
        rounds: 10,
        tickMs: 1500,
        genres: [
          { id: 'rpg', name: { en: 'RPG', zh: '角色扮演' } },
          { id: 'puzzle', name: { en: 'Puzzle', zh: '解谜' } },
          { id: 'sim', name: { en: 'Simulation', zh: '模拟' } },
          { id: 'horror', name: { en: 'Horror', zh: '恐怖' } },
          { id: 'strategy', name: { en: 'Strategy', zh: '策略' } }
        ],
        games: [
          // Names come from the jam build's own generator (Assets/Scripts/GameElements/NamesGenerator.cs in LudumDare58):
          // one A part + one B part, sometimes a roman numeral or a suffix. Spellings kept as the game has them.
          { id: 'g1', name: { en: 'Elden Mario II', zh: 'Elden Mario II' }, genre: 'rpg', color: '#b8643a', price: 180 },
          { id: 'g2', name: { en: 'Baba Is Knight', zh: 'Baba Is Knight' }, genre: 'puzzle', color: '#5f7fd6', price: 60 },
          { id: 'g3', name: { en: 'Stardrew Punk Deluxe', zh: 'Stardrew Punk Deluxe' }, genre: 'sim', color: '#6fa83a', price: 95 },
          { id: 'g4', name: { en: 'Silent Hunter Remastered', zh: 'Silent Hunter Remastered' }, genre: 'horror', color: '#8a3a5c', price: 120 },
          { id: 'g5', name: { en: 'Elden Civilization', zh: 'Elden Civilization' }, genre: 'strategy', color: '#c9a640', price: 140 }
        ],
        volatility: 0.12,
        trendBoost: 0.14,
        events: {
          sale: { chance: 0.12, factor: 0.6 },
          hot: { chance: 0.1, factor: 1.35 },
          transfer: { chance: 0.1, amount: 200 }
        }
      }
    },
    process: {
      title: { en: 'How it was made', zh: '开发过程' },
      cards: [
        {
          img: '/img/projects/steam/process/01-day-one.jpg',
          title: { en: 'Day-one prototype', zh: '第一天的原型' },
          text: {
            en: 'The core loop ran on day one: buy on the left, sell on the right, money and total value on top, and random events already firing (+200$).',
            zh: 'Jam 第一天就跑通了核心循环：左边买、右边卖，顶部是现金和库存总价，随机事件已经会弹出（+200$）。'
          }
        },
        {
          img: '/img/projects/steam/process/02-login-screen.jpg',
          title: { en: 'Dressed as a game client', zh: '包装成游戏客户端' },
          text: {
            en: 'The title screen became a client login box, so the “Collector” theme lands on an interface players already know.',
            zh: '标题画面做成客户端登录框的样子，把“收藏家”主题落在玩家熟悉的界面上。'
          }
        },
        {
          img: '/img/projects/steam/process/03-genre-perks.jpg',
          title: { en: 'Every genre has a perk', zh: '每种类型带一个特性' },
          text: {
            en: 'The genre column on the left gives each genre a perk; Simulation, for example, shows next turn’s price swing in advance.',
            zh: '左侧是游戏类型，每种类型带一个特性，比如模拟类能提前看到下一回合的价格波动。'
          }
        },
        {
          img: '/img/projects/steam/process/04-market-event.jpg',
          title: { en: 'Turn goals and market events', zh: '回合目标和市场事件' },
          text: {
            en: 'Each turn the collection’s total value has to reach a goal that rises every turn, while events move your money directly: “Who transferred this money to me? +200$”.',
            zh: '每回合收藏总价要达到目标值，目标逐回合提高；随机事件会直接改动资金，比如“谁给我转的钱？+200$”。'
          }
        }
      ]
    },
    media: [
      { kind: 'youtube', id: '8P-lxZszKMw', title: { en: 'Steam Simulator gameplay', zh: 'Steam 模拟器游戏演示' } }
    ],
    links: [
      { label: { en: 'Play or download', zh: '游玩或下载' }, url: 'https://9tchaser.itch.io/steam-simulator' },
      { label: { en: 'Source code', zh: '源代码' }, url: 'https://github.com/yuxuanz777/LudumDare58' }
    ],
    legacy: {
      listTitle: { en: 'Steam Simulator · Unity & C#', zh: 'Steam 模拟器 · Unity 与 C#' },
      cover: '/img/projects/steam-simulator-icon.webp',
      accentColor: '#3e9f79',
      isHigh: false,
      isWide: false
    }
  },
  {
    id: 'magnetwin',
    level: '2-1',
    status: 'in-development',
    // The page body is MagnetwinPage (copy in magnetwin.ts); these fields feed the lobby and the result panel.
    year: { en: '2026', zh: '2026' },
    role: { en: 'Design and engineering, solo', zh: '设计与实现，个人项目' },
    engine: 'Unreal Engine 5',
    tags: ['Unreal Engine 5', 'C++'],
    hero: {
      title: { en: 'Magnetwin', zh: 'Magnetwin 磁生双刃' },
      pitch: {
        en: 'A solo UE5 prototype, looking for a team and investment. Left click is the positive pole, right click the negative. Like repels, unlike attracts: one simple magnet rule drives the whole system, from combat and levels to puzzles and items.',
        zh: 'UE5个人开发原型中，寻找团队和投资机会。左键正极、右键负极，同斥异吸——一句简单的磁力机制推导出整个系统，包括战斗、关卡、解谜和物品。'
      },
      media: { kind: 'loop', src: '/media/magnetwin/hero-loop', poster: '/media/magnetwin/hero-loop.jpg', title: { en: 'Bare-hand magnet combat, 10-second loop', zh: '空手控磁，10 秒循环' } }
    },
    genre: { en: 'ARPG exploring new kinds of combat', zh: '探索创新型战斗的ARPG' },
    kind: { en: 'Magnet-punk action, experimental learning project', zh: '磁力朋克动作，实验性学习项目' },
    intro: { en: 'Magnet combat: like repels, unlike attracts.', zh: '磁力战斗：同斥异吸。' },
    myWorkTitle: { en: 'The road so far', zh: '探索之路' },
    myWork: [],
    pillars: [],
    toy: {
      pillar: 'toy',
      what: {
        en: 'Like repels, unlike attracts: use a pole to move the nearest block. Like poles push it away, unlike poles pull it to you.',
        zh: '同斥异吸：按极性操控离你最近的方块。同极弹开，异极吸到身边。'
      },
      params: {
        kind: 'magnet',
        view: { w: 320, h: 104 },
        floorY: 82,
        playerX: 36,
        range: 220,
        wallX: 306,
        blocks: [{ pol: '+', x: 112 }, { pol: '-', x: 160 }],
        enemies: [{ x: 222 }, { x: 258 }],
        pullSpeed: 240,
        pushSpeed: 150,
        launchSpeed: 320,
        friction: 140,
        killSpeed: 60,
        grains: { normal: 14, wall: 34 },
        hitstop: 3,
        colors: { pos: '#d8443a', neg: '#3a6fd8', floor: '#1d1d1e', wall: '#4a4a4c', enemy: '#cfcfcf', sand: '#b9ab92', player: '#f2f2f2' }
      }
    },
    extraReads: [
      { id: 'toy', badge: 'mag-magnet' },
      { id: 'journey', badge: 'mag-iter' }
    ],
    media: [],
    links: []
  },
  {
    id: 'mage',
    slug: 'trading-as-a-mage',
    level: '2-3',
    status: 'in-development',
    // The page body is MagePage (copy in mage.ts); these fields feed the lobby and the result panel.
    year: { en: '2026', zh: '2026' },
    role: { en: 'Design and production, solo', zh: '设计与制作，个人项目' },
    engine: 'Unity 6',
    tags: ['Unity 6', 'C#'],
    hero: {
      title: { en: 'Trading as a Mage', zh: '老实学魔法，很枯燥吧？' },
      pitch: {
        en: 'Made in Unity. A magic apprentice who can’t pay tuition uses what the academy taught to trade fantasy stocks, and turn the tables.',
        zh: 'Unity开发。一个交不起学费的魔法学徒，决定用学到的魔法来买卖奇幻世界的股票，以此翻身做主人。'
      }
    },
    genre: { en: 'Strategy, stock-trading sim', zh: '策略、股市交易模拟' },
    kind: { en: 'Trading sim / information deduction / build-crafting', zh: '交易模拟 / 信息推理 / 构筑' },
    intro: { en: '', zh: '' },
    myWorkTitle: { en: 'How it was made', zh: '开发过程' },
    myWork: [],
    pillars: [],
    extraReads: [
      { id: 'omen', badge: 'mage-omen' },
      { id: 'process', badge: 'mage-ledger' }
    ],
    media: [],
    links: []
  },
  {
    id: 'nsh',
    level: '1-1',
    status: 'released',
    year: { en: 'Mar – Aug 2026', zh: '2026 年 3 月 – 8 月' },
    role: { en: 'Combat Design Intern', zh: '战斗策划实习生' },
    engine: '',
    studio: { en: 'NetEase Leihuo', zh: '网易雷火' },
    tags: ['MMO'],
    game: { en: 'Justice Online Mobile', zh: '《逆水寒》手游' },
    hero: {
      title: { en: 'Justice Online Mobile', zh: '《逆水寒》手游' },
      subtitle: { en: 'NetEase Leihuo · Combat Design Intern', zh: '网易雷火 · 战斗策划实习生' },
      pitch: {
        en: 'This season I made 4 skills (two Chengying Bow skills have shipped, two are unreleased), the 3C for a new off-hand weapon, and a rework of a large batch of legacy skills.',
        zh: '新赛年我做了 4 个技能（两个承影弓技能已上线，两个未上线），新的副武器角色3C，外加一大批旧江湖技能的翻新。'
      }
    },
    genre: { en: 'MMO combat design', zh: 'MMO 战斗策划' },
    kind: { en: 'Industry internship', zh: '行业实习' },
    intro: { en: '', zh: '' },
    myWorkTitle: { en: 'What I was responsible for', zh: '我负责的' },
    // Source: Seven's 11-28 corrections and the NetEase entry of the updated Seven_CV.pdf (English follows the résumé wording).
    myWork: [
      {
        en: 'Designed 4 general skills for all classes in the 4.1.1 “New World” expansion: two shipped Chengying Bow skills (a tracking arc-shot arrow rain and a 5-step dash-and-shoot) and two unreleased.',
        zh: '为 4.1.1「新世界」资料片设计 4 个全职业通用技能：两个已上线的承影弓技能，两个未上线（保密）。'
      },
      {
        en: 'Reworked the control, numbers, and mechanics of many legacy skills for the season’s combat overhaul (global scale-down, new block-counter core); joined the discussions, then did the work myself as a task “well suited to an intern for practice”.',
        zh: '新赛年战斗系统大改、整体缩模，配合新的「格挡反击」核心，翻新大量旧江湖技能的控制、数值和机制效果——参与讨论，并作为“很适合实习生练手”的任务亲手执行。'
      },
      {
        en: 'Coordinated animation, VFX, audio, and technical integration end to end; tuned frame data and hit-stop through internal and core-player playtests.',
        zh: '端到端协调动画、特效、音频和技术接入，通过内部和核心玩家测试调帧数据和打击停顿。'
      },
      {
        en: 'Built a 3C system for sub-weapon mechanics.',
        zh: '为副武器机制搭了一套新的 3C。'
      }
    ],
    myWorkList: { badge: 'nsh-rework' },
    pillars: [],
    skills: [
      {
        id: 'yeyu',
        name: { en: '叶雨穿云 (Yeyu Chuanyun)', zh: '叶雨穿云' },
        type: { en: 'Hundred Schools skill · Chengying Bow', zh: '百家技能 · 承影弓' },
        summary: {
          en: 'Sweep up fallen leaves, leap and loose an arrow at the sky, and a rain of homing arrows wrapped in leaves falls on the target. The rain deals damage over time and breaks shields; after the Chengying breakthrough, an afterimage fires alongside you.',
          zh: '扫起落叶、跃起朝天射出一箭，目标位置随即降下落叶纷飞、会追踪目标的箭雨。箭雨造成持续伤害并能碎盾；承影破境后，残影会一起射箭。'
        },
        icon: '/img/projects/nishuihan/icon-yeyuchuanyun.png',
        video: { label: { en: 'Watch in game (1:10)', zh: '看实机（1:10）' }, url: 'https://www.bilibili.com/video/BV1oLjA62Egf/?t=70' },
        badge: 'nsh-yeyu'
      },
      {
        id: 'qingshi',
        name: { en: '青矢鸣涧 (Qingshi Mingjian)', zh: '青矢鸣涧' },
        type: { en: 'Hundred Schools skill · Chengying Bow', zh: '百家技能 · 承影弓' },
        summary: {
          en: 'Spend Qinggong to slide-step up to five times, firing at the target on every step; the Chengying breakthrough adds extra arrows. A PVP-facing skill built around nimble movement.',
          zh: '消耗轻功连续滑步位移，最多 5 次，每次都朝目标射出一箭；承影破境后追加箭矢。这是一个面向 PVP、强调灵活位移的技能。'
        },
        icon: '/img/projects/nishuihan/icon-qingshimingjian.png',
        video: { label: { en: 'Watch in game (1:35)', zh: '看实机（1:35）' }, url: 'https://www.bilibili.com/video/BV1oLjA62Egf/?t=95' },
        badge: 'nsh-qingshi'
      }
    ],
    lockedSkills: [
      { id: 'locked-1', locked: true },
      { id: 'locked-2', locked: true }
    ],
    skillsSource: {
      label: { en: 'Skill descriptions summarised from the official update notes', zh: '技能说明概括自官方更新公告' },
      url: 'https://ds.163.com/article/6a3d77b1a4127e4b97fced4d/'
    },
    media: [],
    links: []
  }
,
  {
    // P14 §4: USC Games team project. The page body is TeamProjectPage (copy in teamProjects.ts).
    id: 'dreamcatcher',
    level: '1-2',
    status: 'in-development',
    year: { en: '2026 – present', zh: '2026 年至今' },
    role: { en: 'Combat Designer', zh: '战斗策划' },
    engine: 'Unreal Engine 5',
    studio: { en: 'USC Games · Advanced Game Project', zh: 'USC Games · AGP' },
    tags: ['Unreal Engine 5', 'Blueprint', 'C++', 'Team'],
    hero: {
      title: { en: 'The Dreamcatchers', zh: 'The Dreamcatchers' },
      subtitle: { en: 'USC Games · Combat Designer', zh: 'USC Games · 战斗策划' },
      pitch: { en: 'A two-player online co-op horror adventure: light the dream with your voice, fight by passing the ball.', zh: '两人在线合作恐怖冒险，用声音照明探索，靠传接球战斗。' },
      media: { kind: 'image', src: '/media/team/dreamcatcher/cover.webp', title: { en: 'The Dreamcatchers key art', zh: 'The Dreamcatchers 主视觉' } }
    },
    genre: { en: 'Co-op horror adventure', zh: '合作恐怖冒险' },
    kind: { en: 'Co-op horror adventure · USC Games team project', zh: '合作恐怖冒险 · USC Games 团队项目' },
    intro: { en: '', zh: '' },
    myWorkTitle: { en: 'What I did', zh: '我做了什么' },
    myWork: [],
    pillars: [],
    media: [],
    links: []
  },
  {
    id: 'zero',
    slug: 'zero-conspiracies',
    level: '1-3',
    status: 'in-development',
    year: { en: 'Fall 2026', zh: '2026 秋' },
    role: { en: 'Combat Designer / Producer', zh: '战斗策划 / 制作人' },
    engine: 'Unreal Engine 5',
    studio: { en: 'USC Games · GLO', zh: 'USC Games · GLO' },
    tags: ['Unreal Engine 5', 'Mobile', 'Team'],
    hero: {
      title: { en: 'Zero Conspiracies', zh: 'Zero Conspiracies' },
      subtitle: { en: 'USC Games · Combat Designer / Producer', zh: 'USC Games · 战斗策划 / 制作人' },
      pitch: { en: 'A mobile strategy game: run a base, train agents and take nodes on the map, with 3v3 turn-based battles.', zh: '经营基地、训练特工、占领地图节点的手机策略游戏，配 3v3 回合制战斗。' },
      media: { kind: 'image', src: '/media/team/zero/cover.webp', title: { en: 'Zero Conspiracies main menu', zh: 'Zero Conspiracies 主菜单' } }
    },
    genre: { en: 'Mobile strategy, 3v3 turn-based battles', zh: '手机策略，3v3 回合制战斗' },
    kind: { en: 'Mobile strategy · USC Games team project', zh: '手机策略 · USC Games 团队项目' },
    intro: { en: '', zh: '' },
    myWorkTitle: { en: 'What I did', zh: '我做了什么' },
    myWork: [],
    pillars: [],
    media: [],
    links: []
  },
  {
    // P14b: Engine & Tech, its own lobby section (graphics, animation and tech-art work will join it later). Copy from
    // the side-quest note it used to be (sideQuests.ts) and the résumé line on the stress test.
    id: 'engine',
    level: '3-1',
    status: 'released',
    year: { en: 'Aug – Dec 2025', zh: '2025 年 8 月 – 12 月' },
    role: { en: 'Engine programmer, course project', zh: '引擎程序，课程项目' },
    engine: 'Prime Engine (C++)',
    tags: ['C++', 'Engine', 'Graphics'],
    hero: {
      title: { en: 'Game Engine Optimization', zh: '游戏引擎优化' },
      subtitle: { en: 'C++ · Prime Engine architecture', zh: 'C++ · Prime Engine 架构' },
      pitch: {
        en: 'A custom C++ engine on the Prime Engine architecture, extended with new systems and performance work: AI, culling, physics, animation, particles.',
        zh: '基于 Prime Engine 架构的自定义 C++ 引擎，新增多个系统并做性能优化：AI、剔除、物理、动画、粒子。'
      },
      media: { kind: 'image', src: '/img/projects/side/engine-cover.webp', title: { en: 'Game engine optimization', zh: '游戏引擎优化' } }
    },
    genre: { en: 'Engine programming', zh: '引擎开发' },
    kind: { en: 'Engine programming · C++ course project', zh: '引擎开发 · C++ 课程项目' },
    intro: {
      en: 'Game Engine Optimization extended a custom C++ engine based on Prime Engine architecture with new systems and performance-focused improvements. The code is integrated into a private engine fork; focused code samples are available on request.',
      zh: '游戏引擎优化项目基于 Prime Engine 架构扩展自定义 C++ 引擎，新增多个系统并进行性能优化。代码已集成到私有引擎分支，可根据需要提供针对性的代码示例。'
    },
    myWorkTitle: { en: 'Contributions', zh: '主要贡献' },
    myWork: [
      { en: 'Improved NPC decision logic for more adaptive behavior', zh: '改进 NPC 决策逻辑，使行为更具适应性' },
      { en: 'Built a culling strategy that improved frame rate in the test level', zh: '设计剔除策略，提高测试关卡的运行帧率' },
      { en: 'Added a physics component for collision and object interaction', zh: '添加物理组件，实现碰撞与物体交互' },
      { en: 'Extended the animation pipeline with full-body, partial, and additive layer blending', zh: '扩展动画管线，支持全身、局部与叠加动画层混合' },
      { en: 'Completed a fully functional particle system that runs smoothly in real time', zh: '完成可完整、流畅实时运行的粒子系统' }
    ],
    myWorkList: {},
    pillars: [],
    media: [{ kind: 'youtube', id: 'Jj7uD8xdJgc', title: { en: 'Game engine development demo', zh: '游戏引擎开发演示' } }],
    links: [{ label: { en: 'Engine development series (YouTube)', zh: '游戏引擎开发系列（YouTube）' }, url: 'https://www.youtube.com/playlist?list=PL7QmU5jsTP9ZOtcPFmtNszqU58M-maprN' }]
  }
]

export const badges: Badge[] = [
  { id: 'rta-dodge', world: 'rta', label: 'ROLL', name: { en: 'Combos and dodge rolls', zh: '连招与翻滚闪避' } },
  { id: 'rta-bp', world: 'rta', label: 'BP', name: { en: 'Systems hand-built in Blueprints', zh: '蓝图手搓系统' } },
  { id: 'rta-systems', world: 'rta', label: 'SYS', name: { en: 'Level, item and skill systems', zh: '关卡 / 物品 / 技能系统' } },
  { id: 'rta-northshire', world: 'rta', label: 'MINE', name: { en: 'Cleared Northshire Mine', zh: '北郡矿洞通关' } },
  { id: 'rta-boss', world: 'rta', label: 'AI', name: { en: 'Behavior and State Tree bosses', zh: '行为树 / 状态树 Boss' } },
  { id: 'shimmer-jam', world: 'shimmer', label: '21D', name: { en: 'Shipped in a 21-day jam', zh: '21 天 Game Jam 交付' } },
  { id: 'shimmer-layer', world: 'shimmer', label: 'LYR', name: { en: 'Jump, dash and layer switch', zh: '跳跃、冲刺与位面切换' } },
  { id: 'shimmer-encounter', world: 'shimmer', label: 'ENC', name: { en: 'Cross-layer encounters', zh: '跨位面遭遇设计' } },
  { id: 'steam-jam', world: 'steam', label: 'LD', name: { en: 'Shipped for Ludum Dare', zh: 'Ludum Dare 交付' } },
  { id: 'steam-market', world: 'steam', label: 'MKT', name: { en: 'Economy and market systems', zh: '经济 / 市场系统' } },
  { id: 'steam-proc', world: 'steam', label: 'GEN', name: { en: 'Procedural generation', zh: '程序化生成' } },
  { id: 'mag-iter', world: 'magnetwin', label: 'ITR', name: { en: 'Combat rule iteration', zh: '战斗规则迭代' } },
  { id: 'mag-magnet', world: 'magnetwin', label: 'MAG', name: { en: 'Magnet mechanic', zh: '磁力机制' } },
  { id: 'mage-omen', world: 'mage', label: 'OMEN', name: { en: 'Trading stocks with magic!', zh: '用魔法来交易股票！' } },
  { id: 'mage-ledger', world: 'mage', label: 'LDG', name: { en: 'Profit & loss review', zh: '盈亏复盘' } },
  { id: 'nsh-yeyu', world: 'nsh', label: '叶雨', name: { en: 'Skill: 叶雨穿云', zh: '技能：叶雨穿云' }, image: '/img/projects/nishuihan/icon-yeyuchuanyun-px20.png' },
  { id: 'nsh-qingshi', world: 'nsh', label: '青矢', name: { en: 'Skill: 青矢鸣涧', zh: '技能：青矢鸣涧' }, image: '/img/projects/nishuihan/icon-qingshimingjian-px20.png' },
  { id: 'nsh-rework', world: 'nsh', label: '翻新', name: { en: 'Legacy skill rework', zh: '旧技能翻新' } },
  { id: 'coop-found', world: 'coop', label: 'RAID', name: { en: 'USC Games team projects', zh: 'USC Games 团队项目' }, hidden: true }
]

/** P14: nothing is hidden any more (Justice Online and the team projects are ordinary levels). Kept for the codex code. */
export const hiddenGroups: { id: 'nsh' | 'coop'; badges: string[] }[] = []

export const visibleBadges = badges.filter((badge) => !badge.hidden)
export const hiddenBadges = badges.filter((badge) => badge.hidden)
export const badgesOf = (world: WorldId) => badges.filter((badge) => badge.world === world)
export const caseOf = (id: string) => caseStudies.find((c) => c.id === id || c.slug === id)
/** The level page's address. */
export const levelPath = (id: WorldId) => `/games/${caseOf(id)?.slug ?? id}`
export const L = (value: Localized, locale: 'en' | 'zh') => value[locale]

/** P14: lobby order. World 1 = Professional & Team, world 2 = Solo Projects, world 3 = Engine & Tech (P14b). */
export const mainLevels: WorldId[] = ['nsh', 'dreamcatcher', 'zero', 'shimmer', 'magnetwin', 'rta', 'mage', 'steam', 'engine']
export const clearableLevels: WorldId[] = ['rta', 'shimmer', 'steam']
export const worldNames: Record<WorldId, Localized> = {
  nsh: { en: 'Professional & Team', zh: '行业与团队项目' },
  dreamcatcher: { en: 'Professional & Team', zh: '行业与团队项目' },
  zero: { en: 'Professional & Team', zh: '行业与团队项目' },
  shimmer: { en: 'Professional & Team', zh: '行业与团队项目' },
  magnetwin: { en: 'Solo Projects', zh: '个人项目' },
  rta: { en: 'Solo Projects', zh: '个人项目' },
  mage: { en: 'Solo Projects', zh: '个人项目' },
  steam: { en: 'Solo Projects', zh: '个人项目' },
  engine: { en: 'Engine & Tech', zh: '引擎与技术' }
}
