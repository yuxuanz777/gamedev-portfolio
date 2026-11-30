/**
 * Magnetwin world page (P6 §6.7), reviewed by Seven 11-29: spoilers are fine.
 * Sources: claude/combat-three-systems-1122.md "叙事" (current canon), design/narrative/narrative-bible.md (October
 * details, read-only) and Docs/enemy-roster.md. Where they disagree, 11-22 wins: the hero is "the most perfect product,
 * thrown away by mistake", and the 双磁人 are "almost extinct". Names: 双磁人 / 磁公民 (never 双极者 / 单极者).
 * Left out on purpose: the map and regions, the three endings, the side quests.
 * Images are art-review candidates (W-xx); what ships is what Seven ticks.
 */
import type { Localized } from './caseStudies'

const W = '/img/projects/magnetwin/world/'

export interface Monster {
  id: string
  name: Localized
  family: Localized
  role: Localized
  play: Localized
  done: boolean
  img?: string
  /** Show the image mirrored (the Conjugate Twin is the hero, mirrored). */
  mirror?: boolean
  /** The image is an in-game frame, not design art (tagged "in game"). */
  ingame?: boolean
  /** A design candidate, not settled (tagged "candidate"). */
  candidate?: boolean
  /** What opens when the card is clicked: the same subject, whole body; an in-game frame may follow as a second picture. */
  big?: BigImg[]
  /** Something about this card still needs Seven's check. */
  check?: Localized
}

export interface BigImg { src: string; mirror?: boolean; ingame?: boolean; caption?: Localized }

const F = {
  block: { en: 'Blockform', zh: '砌块体' },
  spliced: { en: 'The Spliced', zh: '拼合者' },
  twin: { en: 'Magnet-born twins', zh: '磁生双子' },
  ring: { en: 'Ringbearer', zh: '掌环者' },
  dipole: { en: 'Dipole', zh: '双磁人' },
  star: { en: 'The twin stars', zh: '双磁星' }
}

export const world = {
  back: { en: 'Back to Magnetwin', zh: '返回 Magnetwin' },
  kicker: { en: 'Magnetwin · the world', zh: 'Magnetwin · 世界观' },
  title: { en: 'Two stars, closer every second', zh: '两颗星，每一秒都在靠近' },
  opening: {
    en: 'A red magnet star and a blue one hang in the sky: the source of every magnetic force in this world. They draw closer every second. If they ever become one, the world is annihilated.',
    zh: '天上一红一蓝的两颗磁星，是这个世界一切磁力的本源。它们每一秒都在靠近。它们若是合二为一，这个世界就会湮灭。'
  },
  heroImg: { src: W + 'w-01.webp', alt: { en: 'A floating gothic-industrial city under the two stars', zh: '双星下悬浮的哥特工业城' } },

  worldTitle: { en: 'This world', zh: '这个世界' },
  worldPoints: [
    { en: 'There are no humans. The people are artificial bodies with porcelain shells and magnet cores, called magnet citizens; each carries only one pole.', zh: '没有人类。居民是瓷壳磁芯的人造体，叫磁公民，每个磁公民只带一种极性。' },
    { en: 'The city floats on magnetism: like poles hold it up, unlike poles pin it in place.', zh: '城市靠磁力悬浮：相斥托起，相吸固定。' },
    { en: 'The dead are sent to the disassembly factory, split by pole, and rebuilt into part of the city. Every block of the city was once someone, and still has a number.', zh: '死去的居民被送进分解工厂，按正负极拆开，再造成城市的一部分。城里的每一块砌块都曾是某个居民，都带着编号。' }
  ],
  worldImgs: [
    { src: W + 'w-04.webp', alt: { en: 'The magnetic disassembly factory', zh: '磁力分解工厂' } },
    { src: W + 'w-06.webp', alt: { en: 'Magnet citizens', zh: '磁公民' } }
  ],

  starsTitle: { en: 'The twin stars and the Dipoles', zh: '双磁星与双磁人' },
  starsPoints: [
    { en: 'The twin stars are where magnetism comes from. The power of the Dipoles, mighty beings who hold both poles at once, keeps them balanced and apart.', zh: '双磁星是磁力的本源，靠双磁人的力量维持平衡、把它们撑开。双磁人是同时拥有两极磁力的强者。' },
    { en: 'The Dipoles are almost extinct. The last one is still holding on, as the final boss.', zh: '双磁人几乎灭绝，最后一个双磁人还在苦苦支撑，作为关底BOSS。' }
  ],
  starsImg: { src: W + 'w-03.webp', alt: { en: 'The red and blue stars over the city', zh: '城市上空的红蓝双星' } },

  heroTitle: { en: 'The protagonist', zh: '主角' },
  heroPoints: [
    { en: 'An imitation Dipole, made by joining a positive pole and a negative pole: the most perfect product yet, thrown into the recycling factory by mistake.', zh: '用正负两极合成的仿双磁人，迄今最完美的产品，却被误扔进了回收工厂。' },
    { en: 'Both halves have lost their memories, and set out to find the other half of their bodies.', zh: '两人都失去了各自的记忆，踏上找回各自身体另一半的路。' }
  ],
  halves: [
    { id: 'pos', name: { en: 'Positive: “No-Brainer”', zh: '正极：“没头脑”' }, text: { en: 'He; the left half, red. Cheerful, kind, a bit daft.', zh: '男，左半身，红。乐观善良，有点蠢萌。' } },
    { id: 'neg', name: { en: 'Negative: “Not-Happy”', zh: '负极：“不高兴”' }, text: { en: 'She; the right half, blue. Cold and striking.', zh: '女，右半身，蓝。冷酷美丽。' } }
  ],
  blades: { en: 'Their weapon: the magnet-born twin blades.', zh: '他们的武器：磁生双刃。' },
  // P-04 only (P8): the porcelain face, half red, half blue.
  // P9b: the whole figure (r7-t1 front view), opening to the turnaround; the porcelain head shot sits in the corner.
  heroImg2: { src: W + 'hero-front.webp', alt: { en: 'The protagonist, front view: left half red, right half blue', zh: '主角正面：左半红，右半蓝' }, big: [{ src: W + 'hero-turnaround.webp', caption: { en: 'Turnaround', zh: '四视图' } }] as BigImg[] },
  heroFace: { src: W + 'avatar-c-porcelain.webp', alt: { en: 'The porcelain face, half red, half blue', zh: '半红半蓝的瓷脸' } },

  factionsTitle: { en: 'Three factions, one question', zh: '三派，一个问题' },
  factionsLead: { en: 'Each faction’s answer to “the stars are going to close”:', zh: '每一派对“双星要合上了”的回答：' },
  factions: [
    { id: 'mega', name: { en: 'The Megastructurists', zh: '巨构派' }, answer: { en: 'Imitate the Dipoles’ power with enormous magnetic machines.', zh: '用巨大的磁力装置模仿双磁人的力量。' }, enemies: { en: 'Giant bosses', zh: '巨型 Boss' } },
    { id: 'imit', name: { en: 'The Imitators', zh: '仿双磁人派' }, answer: { en: 'Take magnet citizens apart and experiment on them, at scale, until a Dipole’s power can be reproduced.', zh: '大量拆解磁公民做实验，复现双磁人的能力。' }, enemies: { en: 'Regular enemies, humanoid bosses', zh: '小怪、人形 Boss' } },
    { id: 'fusion', name: { en: 'The Fusionists', zh: '融合派' }, answer: { en: 'Do not interfere: push the stars to merge, and the end with them.', zh: '不该干预双星合并，极力推动这场毁灭。' }, enemies: { en: 'Humanoid bosses', zh: '人形 Boss' } }
  ],
  enemiesLabel: { en: 'Enemies', zh: '对应敌人' },

  castesTitle: { en: 'Castes', zh: '阶级' },
  castes: [
    { id: 'dipole', name: { en: 'Dipole', zh: '双磁人' }, text: { en: 'The few mighty ones whose two poles are truly one. Nearly extinct; only the last remains.', zh: '两极真正合一的少数强者，濒临灭绝，如今只剩最后一个。' } },
    { id: 'ring', name: { en: 'Ringbearer', zh: '掌环者' }, text: { en: 'Run the coils and fields and lead the Spliced; through their rings they borrow a Dipole’s field, and obey it.', zh: '掌管线圈和磁场，领导拼合者；靠“环”借用双磁人的场，也听命于它。' } },
    { id: 'spliced', name: { en: 'The Spliced', zh: '拼合者' }, text: { en: 'The warrior caste, each made of two halves joined.', zh: '两个半身拼成的战士阶级。' } },
    { id: 'citizen', name: { en: 'Magnet citizen', zh: '磁公民' }, text: { en: 'Ordinary people: a whole body, a single pole.', zh: '普通居民：完整的身体，只带一种极性。' } }
  ],
  castesImg: { src: W + 'w-09.webp', alt: { en: 'The four castes', zh: '四个阶级' } },

  bestiaryTitle: { en: 'Bestiary', zh: '怪物图鉴' },
  bestiaryLead: { en: 'Built ones are in the project; planned ones are designed but not built yet.', zh: '“已做”是工程里已经有的；“计划中”是设计了、还没做的。' },
  labels: {
    family: { en: 'Family', zh: '所属' },
    role: { en: 'Role', zh: '定位' },
    play: { en: 'How to fight it', zh: '打法' },
    done: { en: 'Built', zh: '已做' },
    planned: { en: 'Planned', zh: '计划中' },
    noArt: { en: 'No art yet', zh: '还没有图' },
    ingame: { en: 'In game', zh: '实机' },
    open: { en: 'Open larger', zh: '看大图' },
    close: { en: 'Close', zh: '关闭' },
    toCheck: import.meta.env.DEV ? { en: 'to check', zh: '待你核' } : { en: '', zh: '' },
    design: { en: 'Design art', zh: '设计图' },
    candidate: { en: 'Candidate', zh: '候选' },
    turnaround: { en: 'Turnaround', zh: '四视图' }
  },
  monsters: [
    { id: 'dismantler', name: { en: 'Dismantler', zh: '拆解工' }, family: F.block, role: { en: 'Melee grunt', zh: '近战小怪' }, play: { en: 'A melee minion from the magnet-citizen caste; works at the sorting plant.', zh: '磁公民阶级的近战小怪，工作于分拣工厂。' }, done: true, img: W + 'dismantler-front.webp', big: [{ src: W + 'dismantler-sheet.webp', caption: { en: 'Turnaround', zh: '四视图' } }] },
    { id: 'sorter', name: { en: 'Sorter', zh: '分拣工' }, family: F.block, role: { en: 'Ranged grunt', zh: '远程小怪' }, play: { en: 'A ranged minion from the magnet-citizen caste; works at the sorting plant.', zh: '磁公民阶级的远程小怪，工作于分拣工厂。' }, done: true, img: W + 'sorter-front.webp', big: [{ src: W + 'sorter-sheet.webp', caption: { en: 'Turnaround', zh: '四视图' } }] },
    { id: 'elite', name: { en: 'Melee elite', zh: '近战精英' }, family: F.block, role: { en: 'Elite', zh: '精英' }, play: { en: 'An enemy prototype with attacks of both poles, made to test the combat system. Not much story behind it.', zh: '带两种极性攻击的敌人原型，用于验证战斗系统，没什么叙事背景。' }, done: true, img: W + 'elite-attack-states.webp', big: [{ src: W + 'elite-attack-states.webp', caption: { en: 'Design art', zh: '设计图' } }, { src: W + 'ingame-melee-elite.webp', ingame: true, caption: { en: 'In game', zh: '实机' } }] },
    { id: 'shieldguard', name: { en: 'Field shield guard', zh: '磁场盾卫' }, family: F.block, role: { en: 'Shield elite', zh: '持盾精英' }, play: { en: 'Shield dog. It takes no damage from the front: pull its shield away with a magnet pole in the environment, then get behind it.', zh: '盾狗，正面不吃伤害，必须用环境的磁极吸附它的盾牌，再绕后打败。' }, done: true, img: W + 'shieldguard-turnaround.webp', big: [{ src: W + 'shieldguard-turnaround.webp', caption: { en: 'Design art', zh: '设计图' } }, { src: W + 'ingame-shield-guard.webp', ingame: true, caption: { en: 'In game', zh: '实机' } }] },
    { id: 'thousand', name: { en: 'The Thousand Shells', zh: '千壳（巨像）' }, family: F.block, role: { en: 'Colossus boss', zh: '巨构 Boss' }, play: { en: 'A giant boss prototype: a colossus the Colossists pieced together from the bodies of countless magnet citizens.', zh: '巨型BOSS原型，巨像派用千万磁公民的躯体拼合而成的巨人。' }, done: true, img: W + 'ingame-thousand-shells.webp', ingame: true, big: [{ src: W + 'ingame-thousand-shells.webp', ingame: true, caption: { en: 'In game', zh: '实机' } }] },
    { id: 'shellsoldier', name: { en: 'Shell soldier', zh: '瓷壳兵' }, family: F.block, role: { en: 'Grunt', zh: '小怪' }, play: { en: 'An iron core in a porcelain shell: a prototype for breaking the white shell first.', zh: '铁芯外包瓷壳，先砍碎白壳的原型验证。' }, done: false },
    { id: 'heavy', name: { en: 'Heavy', zh: '重甲兵' }, family: F.block, role: { en: 'Grunt (mid weight)', zh: '小怪（中重量）' }, play: { en: 'A prototype heavy enemy that magnetism can’t pull or push.', zh: '无法用磁力吸引、推开的重型敌人原型验证。' }, done: false },
    { id: 'shellheavy', name: { en: 'Shell heavy', zh: '瓷壳重甲' }, family: F.block, role: { en: 'Elite', zh: '精英' }, play: { en: 'A prototype combining the porcelain-shell soldier and the heavy.', zh: '瓷壳兵和重甲兵结合的原型验证。' }, done: false },
    { id: 'twins', name: { en: 'Bound pair', zh: '双生兵' }, family: F.block, role: { en: 'Elite', zh: '精英' }, play: { en: 'A prototype red-and-blue twin pair: hit one until it matches the other’s colour, they push each other apart, then take them one at a time.', zh: '一红一蓝的双子敌人原型验证；连砍一只成同色，它们就互相推开，再各个击破。' }, done: false },
    { id: 'swarm', name: { en: 'Loose-part swarm', zh: '散件群' }, family: F.block, role: { en: 'Fodder', zh: '杂兵' }, play: { en: 'The lowest blockform tier; not designed yet.', zh: '砌块体最低的一层；打法还没设计。' }, done: false },
    { id: 'railblock', name: { en: 'Rail blockform', zh: '巡轨砌块体' }, family: F.block, role: { en: 'Grunt', zh: '小怪' }, play: { en: 'A ranged enemy patrolling the rails.', zh: '在岗巡轨的远程敌人。' }, done: false },
    { id: 'hub', name: { en: 'The roused rail hub', zh: '被唤起的轨道枢纽' }, family: F.block, role: { en: 'Colossus boss', zh: '巨构 Boss' }, play: { en: 'A megastructure woken by the coils, one of the Colossists’ prototypes.', zh: '被线圈唤起的巨构，巨像派制造的原型之一。' }, done: false, img: W + 'hub-candidate.webp', candidate: true, big: [{ src: W + 'hub-orthographic.webp', caption: { en: 'Candidate: the rail-hub megaconstruct, orthographic', zh: '候选：轨道枢纽巨构，正交图' } }] },
    { id: 'inspector', name: { en: 'The Inspector', zh: '验收官' }, family: F.spliced, role: { en: 'Boss', zh: 'Boss' }, play: { en: 'Break the white porcelain armour first; it switches straight between ranged and melee phases and reshapes the arena. The boss test for the original blade-combat system.', zh: '先打白瓷甲，在远程和近战阶段直接转换同时改变地形，是原版剑戟战斗系统的BOSS验证。' }, done: true, img: W + 'w-14.webp', big: [{ src: W + 'w-14.webp', caption: { en: 'Turnaround', zh: '四视图' } }] },
    { id: 'hunters', name: { en: 'Pursuers / guards', zh: '追捕队 / 卫队' }, family: F.spliced, role: { en: 'Elite squad', zh: '精英小队' }, play: { en: 'One pole per attack, but they can switch poles mid-combo. They hunt the hero.', zh: '一招一极，连招里可以换极性，是追捕主角的敌人。' }, done: false },
    { id: 'conjugate', name: { en: 'Conjugate Twin', zh: '共轭双子' }, family: F.twin, role: { en: 'Nemesis', zh: '宿敌' }, play: { en: 'Twins assembled from the other halves of the hero’s body: a mirror image with the opposite temperament, and the same moveset.', zh: '主角身躯的另一半拼合成的磁生双子：外观和主角对称，性格相反，攻击模组和主角相同。' }, done: false, img: W + 'hero-front.webp', mirror: true, big: [{ src: W + 'hero-turnaround.webp', mirror: true, caption: { en: 'The hero’s turnaround, mirrored', zh: '主角四视图，左右镜像' } }] },
    { id: 'runaway', name: { en: 'Runaway Twin', zh: '失控双子' }, family: F.twin, role: { en: 'Boss', zh: 'Boss' }, play: { en: 'Magnet-born twins that briefly worked, then broke. Field lines pour out of the cracks in its armour and red-blue energy wraps the whole body; fast, frenzied attacks.', zh: '曾短暂成功、后来破损失败的磁生双子。护甲破损处满溢出大量磁感线，浑身被红蓝能量包围；招式快、疯癫。' }, done: false, img: W + 'runaway-twin.webp', big: [{ src: W + 'runaway-twin.webp', caption: { en: 'Design art', zh: '设计图' } }] },
    { id: 'ringbearer', name: { en: 'Ringbearer', zh: '掌环者' }, family: F.ring, role: { en: 'Commander boss', zh: '指挥型 Boss' }, play: { en: 'No melee moveset: he fights by changing the arena, flipping a patch of blocks’ poles, rousing megastructures, discharging the coils. The key is cutting him off from the coils.', zh: '无近战模组，通过改场地来战斗：翻转一片砌块的极性、唤起巨构、让线圈放电。核心是断开他和线圈的联系。' }, done: false, img: W + 'w-10.webp', big: [{ src: W + 'w-10.webp', caption: { en: 'Design art', zh: '设计图' } }] },
    { id: 'lastdipole', name: { en: 'The last Dipole', zh: '最后的双磁人' }, family: F.dipole, role: { en: 'Final boss', zh: '最终 Boss' }, play: { en: 'Attacks with both poles at once, which needs a new set of answer rules.', zh: '同时用两极攻击，需要一套新的应对规则。' }, done: false, img: W + 'w-11.webp', big: [{ src: W + 'w-11.webp', caption: { en: 'Design art', zh: '设计图' } }] },
    { id: 'avatar', name: { en: 'Avatar of the Twin Stars', zh: '双磁星的化身' }, family: F.star, role: { en: 'Hidden boss', zh: '隐藏 Boss' }, play: { en: 'Iron filings line up along the field lines into a human shape; the twin stars become its eyes (red on the left, blue on the right), and it carries two swords. The hidden boss after you defeat the last Dipole: a true ending unlocked only by finishing the side quests.', zh: '铁屑沿磁感线排成人形，双磁星成了它的一双眼睛（左红右蓝），手持双剑。是击败最后双磁人后的隐藏BOSS，完成支线才可解锁的真结局。' }, done: false, img: W + 'r13-v1-avatar-with-swords.webp', big: [{ src: W + 'r13-v1-avatar-with-swords.webp', caption: { en: 'Design art', zh: '设计图' } }] }
  ] as Monster[]
}
