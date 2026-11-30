/**
 * Trading as a Mage (《老实学魔法，很枯燥吧？》) level page (P8 §4). Source: the Magic Exchange session's handoff (11-29),
 * with Seven's decisions applied: no wording about tools or how the code / art / music were produced, no simulator
 * figures, no chapter-1 story beats or endings, no chapter 2. The whole give-up wall is public.
 */
const I = '/img/projects/mage/'

export const mage = {
  titleZh: '老实学魔法，很枯燥吧？',
  titleEn: 'Trading as a Mage',
  logo: I + 'title-logo-zh.webp',
  line: {
    en: 'Made in Unity. A magic apprentice who can’t pay tuition uses what the academy taught to trade fantasy stocks, and turn the tables.',
    zh: 'Unity开发。一个交不起学费的魔法学徒，决定用学到的魔法来买卖奇幻世界的股票，以此翻身做主人。'
  },
  tags: ['2026', 'Unity 6', 'C#'],
  soloTag: { en: 'Solo project', zh: '个人项目' },

  playTitle: { en: 'Ahead of the paper', zh: '比报纸早一步' },
  playLead: {
    en: 'Watch the crystal ball and place your order before the owl brings the news. Then make money!',
    zh: '盯着水晶球，在猫头鹰送来号外之前下单。然后赚钱！'
  },

  loopTitle: { en: 'One trading day', zh: '一个交易日' },
  loop: [
    { id: 'morning', thumb: I + 'morning-paper.webp', name: { en: 'Morning', zh: '清晨' }, text: { en: 'Read the morning paper, check the schedule.', zh: '读晨报、看日程。' } },
    { id: 'open', thumb: I + 'trade-screen.webp', name: { en: 'Market open', zh: '开盘' }, text: { en: 'About 90 seconds in real time, and a Time Stop spell pauses it: watch the omens in the crystal ball and trade before the news breaks. Put every spell you’ve learned to work!', zh: '约 90 秒实时，可用时停魔法来暂停：盯水晶球里的前兆，抢在号外之前下单。活用各种学到的魔法！' } },
    { id: 'close', thumb: I + 'ledger.webp', name: { en: 'Close', zh: '收盘' }, text: { en: 'The ledger explains every gain and loss, and how far ahead of the paper you were.', zh: '账本逐条归因：这笔钱为什么赚 / 亏，你比报纸早了多久。' } },
    { id: 'night', thumb: I + 'night-street.webp', name: { en: 'Night', zh: '夜晚' }, text: { en: 'Learn spells, buy items, ask around at the tavern, wash dishes for coin.', zh: '学法术、买道具、去酒馆打听、洗盘子打工。' } }
  ],
  loopGoal: {
    en: 'Spend the nights on better ways to know things first, and trade bigger the next day. Chapter goal: pay the tuition within 20 trading days.',
    zh: '夜里换来更强的信息手段，第二天赚得更多。第一章的目标：20 个交易日内凑齐学费。'
  },

  systemsTitle: { en: 'The systems', zh: '代表性系统' },
  systems: [
    {
      id: 'market',
      // Main shot (the English page shows the English build), with the day-1 news curve as a small inset.
      media: { main: { src: I + 'trade-screen.webp', srcEn: I + 'trade-screen-en.webp', alt: { en: 'The market screen', zh: '看盘界面' } }, inset: { src: I + 'news-curve.webp', alt: { en: 'Day 1: price around the dragon-egg news', zh: '第 1 天：龙蛋号外前后的价格' } } },
      name: { en: 'An event-driven market', zh: '事件驱动的行情' },
      what: { en: 'Behind every price is a chain of events, not a random number. Each event runs in stages: an omen appears, informed money buys first, the news breaks and the price jumps, then late buyers pile in and it falls back. Rumours have no omen.', zh: '价格背后不是随机数，而是一串事件。每个事件分几段：前兆出现 → 知情的钱先买 → 号外公布、价格跳 → 追高的人进场、回落。谣言没有前兆。' },
      why: { en: 'Trading games where you win without knowing why.', zh: '交易游戏里“赢了不知道为什么”。' },
      status: { en: 'Built in Unity, and playtested as intuitive and fun.', zh: 'Unity 已实现，验证过符合直觉并且好玩。' }
    },
    {
      id: 'ledger',
      media: { main: { src: I + 'ledger.webp', alt: { en: 'The closing ledger', zh: '收盘账本' } } },
      name: { en: 'The closing ledger', zh: '收盘账本 · 逐笔归因' },
      what: { en: 'After the close, one card per event: what you made or lost on it, and the timeline from omen to “you knew” to the paper.', zh: '收盘后每个事件一张卡：你在这件事上赚亏多少、前兆 → 你知道 → 登报的时间线。' },
      why: { en: 'Readability and teaching: players can see why a mistake cost them, and every gain and loss can be traced.', zh: '可读性与教学：玩家失误能看懂为什么，每笔盈亏的来源算得清。' },
      status: { en: 'Done in both the web and Unity builds.', zh: '网页版与 Unity 版都已完成。' }
    },
    {
      id: 'spells',
      // A set: the crystal ball, the news owl, and an omen (the dragon eggs).
      media: { set: [
        { src: I + 'prop-crystal-ball.webp', alt: { en: 'Far Sight: the crystal ball', zh: '千里眼：水晶球' } },
        { src: I + 'prop-news-owl.webp', alt: { en: 'The news owl', zh: '送号外的猫头鹰' } },
        { src: I + 'omen-dragon-eggs.webp', alt: { en: 'An omen: the dragon eggs', zh: '前兆：龙蛋' } }
      ] },
      name: { en: 'Information magic', zh: '信息魔法' },
      what: { en: 'Far Sight: a crystal ball always in the lower-left corner, showing omens all session. Time Stop: freeze the news owl and pull out the paper before it’s read. Thread of Fate: draws where the price could fork; combine it with volume, other spells or items to work out where the price is really going!', zh: '千里眼：左下角常驻的水晶球，开盘时一直能看前兆。时停：停住送报的猫头鹰，提前抽出还没念的号外。命运之线：画出未来价格的分叉，搭配交易量、其他魔法或道具来看出价格到底怎么走！' },
      why: { en: 'Make “trading with magic” a move with a cost, real risk, lots of combinations and a very high skill ceiling.', zh: '把“用魔法来交易”做成有代价、有风险、搭配丰富、上限极高的操作。' },
      status: { en: 'Built. Thread of Fate was too strong early on and now only shows the fork.', zh: '已实现。命运之线早期太强，重做成只给分叉。' }
    },
    {
      id: 'build',
      media: { main: { src: I + 'night-street.webp', alt: { en: 'The street at night, where builds would be put together', zh: '夜晚的街：构筑在这里凑齐' } } },
      name: { en: 'Build-crafting', zh: '构筑系统' },
      what: { en: 'Spells, items and wagers that combine into ever stranger setups and let profits snowball, along three archetypes.', zh: '法术、道具、赌约自由拼出越来越离谱的组合，让交易利润滚雪球，分三个流派。' },
      why: { en: 'In open-ended management games, money stops being a challenge late on. Builds keep things changing.', zh: '开放式经营后期“钱多了就没难度”。用构筑提供持续的变化和更大的挑战。' },
      status: { en: 'Designed, to be built.', zh: '设计完成，待实现。' },
      pending: true
    },
    {
      id: 'tuition',
      media: { main: { src: I + 'dorm-roommate.webp', alt: { en: 'The dorm and the roommate', zh: '宿舍和室友' } } },
      name: { en: 'Tuition pressure', zh: '学费压力' },
      what: { en: 'A poor apprentice sees the exchange across from the academy and decides trading beats studying magic. Fail to raise the tuition in 20 days and you drop out. But who says dropping out is always a bad thing?', zh: '穷学徒看见学院对面的交易所，觉得炒股比学魔法有意思多了。20 天凑不齐学费就退学。但谁说退学就一定是坏事呢？' },
      why: { en: 'Gives trading an emotional reason and a clear deadline, and makes chapter 1 the tutorial too.', zh: '给交易一个情绪上的理由和明确的时限，让第一章同时是教学关。' },
      status: { en: 'Chapter 1 built.', zh: '第一章已实现。' }
    }
  ],
  labels: {
    what: { en: 'What it is', zh: '是什么' },
    why: { en: 'Problem it solves', zh: '解决的问题' },
    status: { en: 'Status', zh: '进度' },
    problem: { en: 'The problem', zh: '当时的问题' },
    tried: { en: 'What I did', zh: '做了什么' },
    result: { en: 'What came of it', zh: '结果' },
    abandoned: { en: 'Dropped', zh: '放弃的' },
    reason: { en: 'Why', zh: '为什么' },
    instead: { en: 'Now', zh: '换成了' }
  },

  processTitle: { en: 'How it was made', zh: '开发过程' },
  outcomeLabel: {
    kept: { en: 'Kept', zh: '保留' },
    ongoing: { en: 'In progress', zh: '进行中' },
    testing: { en: 'Still testing', zh: '还在验证' },
    pending: { en: 'To be built', zh: '待实现' }
  },
  process: [
    { num: '01', title: { en: 'Is it just stock trading in a wizard hat?', zh: '魔法换皮炒股，会不会只是换皮？' }, problem: { en: 'A fantasy coat on a stock market might be just a reskinned trading sim.', zh: '奇幻外衣套在股市上，可能就只是换皮交易模拟。' }, tried: { en: 'Compared it against other trading games and settled the selling point as knowing first, not rigging the market; prices became an information-diffusion model: truth → signals → beliefs → price.', zh: '对照竞品，把卖点定成“信息差”而不是“能做局”；价格改为“真相层 → 信号层 → 信念层 → 价格”的信息扩散模型。' }, result: { en: 'Became the core of the price system.', zh: '成为价格系统的核心。' }, outcome: 'kept' },
    { num: '02', title: { en: 'Watching the chart vs reading clues', zh: '实时行情和读信息打架' }, problem: { en: 'While the market is live there is no time to read the clues.', zh: '盯盘时没空去读线索。' }, tried: { en: 'Split each day into a market session and a night of actions.', zh: '拆成“白天开盘 / 夜晚行动”的交易日结构。' }, result: { en: 'Became the rhythm of a game day.', zh: '成为一个游戏日的节奏。' }, outcome: 'kept' },
    { num: '03', title: { en: 'A playable prototype first', zh: '先做可玩原型' }, img: I + 'abandoned-v1-town-map-2026-11-10.webp', imgAlt: { en: 'The first prototype’s town map (later dropped)', zh: '第一版原型的小镇地图（后来放弃）' }, problem: { en: 'Would it be fun at all?', zh: '到底好不好玩？' }, tried: { en: 'A stick-figure prototype built straight in the browser. Playtesters said it was a lot of fun, but there were plenty of problems: you couldn’t see the map edges, it moved too fast, and people wanted to pause.', zh: '直接在浏览器里做了一个简笔画风的原型。试玩反馈“很好玩”，但问题也很多：地图边缘看不到、节奏太快、想暂停。' }, result: { en: 'Pause and Time Stop were separated: pause anytime but no trading; Time Stop is a scarce ability.', zh: '暂停和时停拆开：暂停随时可用但不能下单，时停是稀缺能力。' }, outcome: 'kept' },
    { num: '04', title: { en: 'Into Unity', zh: '转 Unity 正式开发' }, problem: { en: 'The prototype had to become a real game without drifting off course.', zh: '原型要变成正式游戏，但不能走偏。' }, tried: { en: 'Stage by stage: kick-off, toolchain, sixteen system design docs, then implementation in batches, with a review stop after each stage.', zh: '按阶段推进：立项 → 工具链 → 16 个系统的设计文档 → 分批实现，每阶段停下验收。' }, result: { en: 'Chapter 1 playable through day 5–6 and beyond in an internal build.', zh: '第一章内部构建可以玩到第 5–6 天以后。' }, outcome: 'ongoing' },
    { num: '05', title: { en: 'The web remake of chapter 1', zh: '网页翻新版第一章' }, img: I + 'trade-screen.webp', imgAlt: { en: 'The market screen of the web remake', zh: '网页翻新版的看盘界面' }, problem: { en: 'Thread of Fate was too strong, the market screen too bare, the writing too smug.', zh: '命运之线太强、看盘界面太简陋、文字腔调不对。' }, tried: { en: 'The second web version rebuilt every skill, turned the market screen into a fantasy TradingView (candles and volume), and rewrote the text.', zh: '第二版把技能全部重做，看盘改成“奇幻世界的 TradingView”（K 线 + 成交柱），文本重写。' }, result: { en: 'The Unity build now follows the web version on the surface, with Unity’s deeper simulation underneath.', zh: 'Unity 版向网页版看齐，底层仍用 Unity 更深的模拟。' }, outcome: 'kept' },
    { num: '06', title: { en: 'Testing the numbers with bots', zh: '用模拟器机器人验证数值' }, problem: { en: 'Do the numbers actually hold up? How do you tune balance quickly?', zh: '数值到底合不合理？怎么快速调整平衡性？' }, tried: { en: 'Bot simulations of whole runs.', zh: '用机器人模拟整局。' }, result: { en: 'Found that chasing the news still paid, dishwashing paid too much, and the blood pact was a trap for low-net-worth players. Problems like these can’t be found by playtesting bit by bit; it takes simulations.', zh: '发现“追号外居然赚钱”、洗盘子收入过大、血契对低净值玩家是陷阱。各种问题没法手动试玩一点点试，必须跑模拟。' }, outcome: 'testing' },
    { num: '07', title: { en: 'Art and music direction', zh: '美术与音乐方向' }, problem: { en: 'The placeholder look and sound did not fit.', zh: '占位的画面和声音和风格不搭。' }, tried: { en: 'Art set to quill-and-wash (pen and ink with watercolour), UI in paper, ink and wood; music became a Celtic, 7/4 hypnotic loop that every track derives from.', zh: '精细美术定为“羽毛笔淡彩”（钢笔线 + 水彩），UI 用纸 / 墨 / 木材质；配乐定成凯尔特 + 7/4 迷幻循环，一条母带派生所有曲目。' }, result: { en: 'The game’s look and sound now.', zh: '成为现在的画面和声音。' }, outcome: 'kept' },
    { num: '08', title: { en: 'Seals → wagers → builds', zh: '咒印 → 赌约 → 构筑系统' }, problem: { en: 'Seals were stop-loss and take-profit orders: useful, but not trading with magic.', zh: '咒印本质是止损止盈：有用，但不像“用魔法交易”。' }, tried: { en: 'Turned down “omens trigger seals”; moved to wagers, then grew them into a three-archetype build system.', zh: '否掉了“前兆触发咒印”的提案；方向转向赌约，并扩成三流派构筑系统。' }, result: { en: 'Design document done, to be built.', zh: '设计文档完成，待实现。' }, outcome: 'pending' }
  ],

  wallTitle: { en: 'The give-up wall', zh: '放弃墙' },
  wall: [
    { what: { en: 'Stick-figure line art with a jittery boil', zh: '简笔画抖动线美术' }, why: { en: 'Not expressive enough for detailed content', zh: '精细内容表现力不够' }, now: { en: 'Quill-and-wash art', zh: '羽毛笔淡彩风格' }, img: I + 'abandoned-v1-town-map-2026-11-10.webp' },
    { what: { en: 'Procedurally synthesised music and sound', zh: '程序合成的配乐和音效' }, why: { en: 'The music wasn’t good enough and the sounds felt fake', zh: '配乐不够好，音效太假，和风格不搭' }, now: { en: 'Composed music and recorded sound effects', zh: '成品配乐和音效' } },
    { what: { en: 'A flowing oil-paint background', zh: '流动油画背景' }, why: { en: 'Too close to Balatro, not enough medieval fantasy', zh: '太像 Balatro，缺少奇幻中世纪感' }, now: { en: 'Shelved until the UI is final', zh: '搁置，UI 定稿后再决定' } },
    { what: { en: 'A serif typeface', zh: '衬线字体' }, why: { en: 'Wanted the original cute, odd lettering back', zh: '想要原来可爱、古怪的字感' }, now: { en: 'Back to ZCOOL KuaiLe', zh: '换回站酷快乐体' } },
    { what: { en: 'Thread of Fate v1 (draws the future price)', zh: '命运之线 v1（直接画出未来价格）' }, why: { en: 'Too strong', zh: '太强' }, now: { en: 'Only the fork; the direction comes from reading the clues', zh: '只画分叉，方向要靠线索合成' } },
    { what: { en: 'Seals (stop-loss / take-profit orders)', zh: '咒印（止损 / 止盈挂单）' }, why: { en: 'Just a trading-app feature, not trading with magic', zh: '只是交易软件自带功能，不像“用魔法交易”' }, now: { en: 'Wagers → the build system', zh: '赌约 → 构筑系统' } },
    { what: { en: 'Omens that trigger seals', zh: '“前兆触发咒印”的改法' }, why: { en: 'Not imaginative enough; the depth shows at a glance', zh: '想象力不够，深度一眼看穿' }, now: { en: 'Same as above', zh: '同上' } },
    { what: { en: 'A single line chart on a blackboard', zh: '黑板上的单条折线行情' }, why: { en: 'Ugly, and says too little', zh: '难看、信息少' }, now: { en: 'Candles and volume', zh: 'K 线 + 成交柱的看盘界面' } },
    { what: { en: 'The first text (quips and parallel lines)', zh: '第一版文本（俏皮话、对仗句）' }, why: { en: 'Trying too hard, not funny, sometimes unclear', zh: '腔调太刻意、不好笑、有时看不懂' }, now: { en: 'Rewritten, finally by my own hand', zh: '重写；最终由我亲自改写' } },
    { what: { en: 'A third round of simulator tuning', zh: '第三轮模拟器校准' }, why: { en: 'Getting the whole flow running came first', zh: '优先让游戏流程尽早跑通' }, now: { en: 'Postponed', zh: '暂缓' } }
  ],

  galleryTitle: { en: 'Screens', zh: '截图' },
  // Only what isn't already beside the text above.
  gallery: [
    { src: I + 'title-screen.webp', alt: { en: 'Title screen', zh: '标题画面' } },
    { src: I + 'story-card.webp', alt: { en: 'A story card', zh: '剧情卡' } }
  ],

  demoTitle: { en: 'Play chapter 1 in the browser', zh: '在浏览器里玩第一章' },
  demoText: {
    en: 'The web remake of chapter 1: 20 trading days, playable start to finish.',
    zh: '第一章的网页翻新版：20 个交易日，可以从头玩到尾。'
  },
  demoButton: { en: 'Open the demo', zh: '打开 demo' },
  demoUrl: '/demos/trading-as-a-mage/index.html',
  demoNote: { en: 'In Chinese. Mouse and keyboard; best full-screen with sound on.', zh: '中文。鼠标键盘操作；建议全屏、开声音。' }
}
