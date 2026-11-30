import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import collectorVii from './assets/vii-collector-v05.png'

export type V3Locale = 'en' | 'zh'
export type WorldId = 'rta' | 'shimmer' | 'steam' | 'magnetwin'

interface Localized { en: string; zh: string }

export interface ViiArt {
  src: string
  /** The collector icon is larger than the other two; set `opaque` for art with a solid backdrop. */
  opaque?: boolean
}

export interface V3Project {
  id: WorldId
  level: string
  title: Localized
  kind: Localized
  year: Localized
  engine: string
  focus: Localized
  blurb: Localized
  image?: string
  vii?: ViiArt
  /** Each world's own colour, only shown while that world is selected. */
  world: string
  status: 'released' | 'in-development'
}

export const v3Projects: V3Project[] = [
  {
    id: 'rta',
    level: '1-1',
    title: { en: 'Return to Azeroth', zh: '重返艾泽拉斯' },
    kind: { en: 'Souls-like action RPG, Warcraft fan project', zh: '类魂动作 RPG，魔兽同人' },
    year: { en: '2026 —', zh: '2026 —' },
    engine: 'Unreal Engine 5 / Blueprint',
    focus: { en: 'Combat 3C, dodge rolls, boss AI', zh: '战斗 3C、翻滚闪避、Boss AI' },
    blurb: {
      en: 'Responsive 3C, combo attacks and multidirectional dodge rolls, all hand-built in Blueprints. Boss phases run on Behavior Trees and State Trees.',
      zh: '灵敏的 3C、连招与多方向翻滚闪避，全部用蓝图手搓；Boss 阶段由行为树和状态树驱动。'
    },
    image: '/img/projects/return-to-azeroth-cover-v2.jpg',
    vii: { src: '/img/brand/vii-stormwind-v2.png' },
    world: '#3A63D8',
    status: 'in-development'
  },
  {
    id: 'shimmer',
    level: '1-2',
    title: { en: 'Shimmer', zh: 'Shimmer' },
    kind: { en: '2D platformer, TapTap 21-day jam on “BUG”', zh: '2D 平台冒险，TapTap 21 天 Game Jam「BUG」' },
    year: { en: '2025', zh: '2025' },
    engine: 'Unity / C#',
    focus: { en: 'Layer-switch movement, encounters, save and settings', zh: '位面切换移动、遭遇设计、存档与设置' },
    blurb: {
      en: 'Jumping and dashing carry the player between layers of reality. The same move that crosses a layer is how you slip past an attack.',
      zh: '跳跃和冲刺让玩家在现实层之间穿梭；穿越位面的那一下，也是躲开攻击的那一下。'
    },
    image: '/img/projects/shimmer-original-cover.jpg',
    vii: { src: '/img/brand/vii-shimmer-color.png' },
    world: '#7B4DFF',
    status: 'released'
  },
  {
    id: 'steam',
    level: '1-3',
    title: { en: 'Steam Simulator', zh: 'Steam 模拟器' },
    kind: { en: 'Strategy sim roguelike, Ludum Dare 58 on “Collector”', zh: '策略模拟 Roguelike，Ludum Dare 58「收藏家」' },
    year: { en: '2025', zh: '2025' },
    engine: 'Unity / C#',
    focus: { en: 'Procedural market, trading, random events', zh: '程序化市场、买卖交易、随机事件' },
    blurb: {
      en: 'Buy, sell or keep games whose value drifts with a procedural market. Sales and random events force a decision every turn.',
      zh: '买入、卖出或收藏价值随程序化市场浮动的游戏；折扣和随机事件让每一回合都要做决定。'
    },
    image: '/img/projects/steam-simulator-icon.png',
    vii: { src: collectorVii },
    world: '#66C0F4',
    status: 'released'
  },
  {
    id: 'magnetwin',
    level: '2-1',
    title: { en: 'Magnetwin', zh: 'Magnetwin' },
    kind: { en: 'Magnet-punk action, in development', zh: '磁力朋克动作，开发中' },
    year: { en: 'In development', zh: '开发中' },
    engine: 'Unreal Engine',
    focus: { en: 'Magnet combat: like repels, unlike attracts', zh: '磁力战斗：同斥异吸' },
    blurb: {
      en: 'A combat system rebuilt several times around one rule. Its page and its VII are still being made.',
      zh: '一个围绕同一条规则被反复推翻重做的战斗系统。页面和 VII 图标都还在做。'
    },
    world: '#D8443A',
    status: 'in-development'
  }
]

export const v3Copy = {
  en: {
    name: 'Seven Zhang',
    altName: '张宇瑄',
    role: 'Combat designer and game engineer',
    headline: 'Combat designer who builds the systems too.',
    draft: 'Positioning line is a draft',
    lead: 'I design combat, levels, items and skills, then build them myself in Unreal and Unity. Currently an MSCS student at USC.',
    industryLabel: 'Industry',
    industryStudio: 'NetEase Leihuo',
    industryRole: 'Combat Designer Intern',
    industryProject: 'Justice Online Mobile, MMO',
    industryDate: 'Feb – Aug 2026',
    industryBody: 'Designed and configured two combat skills for an upcoming release, and tuned 3C, frame data and hit-stop through internal and core-player tests.',
    seeGames: 'See the games',
    resume: 'Resume',
    contact: 'Contact',
    games: 'Games',
    language: '中文',
    languageLabel: 'Switch to Chinese',
    noVii: 'VII icon in progress',
    viiAlt: (title: string) => `VII emblem rebuilt as the world of ${title}`,
    viiFrameAlt: 'VII emblem, wireframe',
    released: 'Released',
    inDevelopment: 'In development'
  },
  zh: {
    name: '张宇瑄',
    altName: 'Seven Zhang',
    role: '战斗策划，也写游戏代码',
    headline: '做战斗设计，也把系统亲手做出来。',
    draft: '定位句为草稿',
    lead: '我设计战斗、关卡、物品和技能，并在 Unreal 和 Unity 里亲手实现。目前在南加州大学读计算机科学硕士。',
    industryLabel: '行业经历',
    industryStudio: '网易雷火',
    industryRole: '战斗策划实习生',
    industryProject: '《逆水寒》手游，MMO',
    industryDate: '2026 年 2 月 – 8 月',
    industryBody: '为后续版本设计并配置两项战斗技能，通过内部和核心玩家测试打磨 3C、帧数据与打击停顿。',
    seeGames: '看作品',
    resume: '简历',
    contact: '联系',
    games: '游戏作品',
    language: 'EN',
    languageLabel: '切换到英文',
    noVii: 'VII 图标制作中',
    viiAlt: (title: string) => `VII 标志，变成了「${title}」的世界`,
    viiFrameAlt: 'VII 标志线框',
    released: '已发布',
    inDevelopment: '开发中'
  }
}

export function pick(value: Localized, locale: V3Locale) {
  return value[locale]
}

const fontLinks = {
  a: 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap',
  b: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600;700&family=Pixelify+Sans:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap',
  c: 'https://fonts.googleapis.com/css2?family=Alegreya:wght@500;600;700&family=Alegreya+Sans:wght@400;500;700&family=Noto+Serif+SC:wght@500;700&display=swap'
}

/** Injects the direction's web fonts once; design-lab only, so nothing reaches the production HTML. */
export function useLabFonts(direction: keyof typeof fontLinks) {
  onMounted(() => {
    const id = `v3-lab-fonts-${direction}`
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = fontLinks[direction]
    document.head.appendChild(link)
  })
}

/**
 * Hover, keyboard focus and tap all drive the same selection, so touch screens get the effect too.
 * `?world=rta` preselects a world (used for review screenshots).
 */
export function useWorldSelection(options: { sticky?: boolean } = {}) {
  const route = useRoute()
  const fromQuery = v3Projects.find((project) => project.id === route.query.world)?.id ?? null
  const pinned: Ref<WorldId | null> = ref(fromQuery)
  const previewed: Ref<WorldId | null> = ref(null)
  const activeId = computed(() => previewed.value ?? pinned.value)
  const active = computed(() => v3Projects.find((project) => project.id === activeId.value) ?? null)

  function preview(id: WorldId) {
    if (options.sticky) pinned.value = id
    else previewed.value = id
  }
  function endPreview() {
    previewed.value = null
  }
  function toggle(id: WorldId) {
    previewed.value = null
    pinned.value = options.sticky || pinned.value !== id ? id : null
  }

  return { pinned, activeId, active, preview, endPreview, toggle }
}

/** Mirrors prefers-reduced-motion for logic that cannot live in CSS (e.g. hit-stop timers). */
export function useReducedMotion() {
  const reduced = ref(false)
  let query: MediaQueryList | null = null
  const update = () => { reduced.value = Boolean(query?.matches) }
  onMounted(() => {
    query = window.matchMedia('(prefers-reduced-motion: reduce)')
    update()
    query.addEventListener('change', update)
  })
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return reduced
}
