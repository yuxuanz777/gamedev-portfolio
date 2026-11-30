/**
 * P11 §2: "Internship snapshots" on the Justice Online hidden level, a wall of pinned instant photos.
 * Photos are the intern's own, resized to webp with all metadata stripped; the QR codes in 03 and 06 are pixelated.
 * Captions are drafts (Seven edits them in the text editor).
 */
import type { Localized } from './caseStudies'

export interface Snapshot {
  id: string
  src: string
  /** Pixel size of the webp, so the frame keeps its place while it loads. */
  w: number
  h: number
  /** What is in the photo, for screen readers. */
  alt: Localized
  /** The handwritten line under the photo. */
  caption: Localized
  /** Tilt in degrees on the wall. */
  tilt: number
}

export const nshLife = {
  title: { en: 'Internship snapshots', zh: '实习剪影' },
  open: { en: 'View larger', zh: '看大图' },
  close: { en: 'Close', zh: '关闭' },
  prev: { en: 'Previous photo', zh: '上一张' },
  next: { en: 'Next photo', zh: '下一张' },
  keys: { en: '← → to switch, Esc to close', zh: '← → 切换，Esc 关闭' },
  photos: [
    {
      id: 'new-world',
      src: '/img/nsh/life/01-new-world-billboard.webp',
      w: 1600,
      h: 1200,
      alt: { en: 'A huge night-time billboard on campus for the Justice Online “New World” expansion', zh: '夜里园区中《逆水寒》“新世界”资料片的大幅海报' },
      caption: { en: 'The “New World” exhibit on campus: my skills shipped in this update.', zh: '园区里的“新世界”展览：我做的技能在这个版本上线。' },
      tilt: -2
    },
    {
      id: 'fingerprint',
      src: '/img/nsh/life/02-fingerprint-checkin.webp',
      w: 569,
      h: 567,
      alt: { en: 'A meme: a fist punching the NetEase fingerprint logo', zh: '梗图：一拳砸向网易的指纹 Logo' },
      caption: { en: 'A NetEase meme.', zh: '网易Meme。' },
      tilt: 2.5
    },
    {
      id: 'west-lake',
      src: '/img/nsh/life/03-west-lake-bridge.webp',
      w: 1200,
      h: 1600,
      alt: { en: 'Top: the real Broken Bridge at West Lake. Bottom: the same spot in Justice Online', zh: '上：真实的西湖断桥；下：游戏里的同一处' },
      caption: { en: 'After work at West Lake: the real scene and the in-game one, side by side.', zh: '下班去西湖，和游戏里的场景来一手对比。' },
      tilt: 1.5
    },
    {
      id: 'jianghu',
      src: '/img/nsh/life/04-breathing-jianghu.webp',
      w: 1600,
      h: 1200,
      alt: { en: 'A Justice Online sign on campus reading “A Jianghu that breathes”', zh: '园区里写着“会呼吸的江湖”的逆水寒标牌' },
      caption: { en: '“A Jianghu that breathes.”', zh: '“会呼吸的江湖”。' },
      tilt: -3
    },
    {
      id: 'rain',
      src: '/img/nsh/life/05-rainy-campus.webp',
      w: 1600,
      h: 1200,
      alt: { en: 'The campus in the rain, with game posters along the path', zh: '下雨天的园区，路边挂着游戏展板' },
      caption: { en: 'Campus on a rainy day.', zh: '雨天的园区。' },
      tilt: 2
    },
    {
      id: 'welcome-kit',
      src: '/img/nsh/life/06-welcome-kit.webp',
      w: 1200,
      h: 1600,
      alt: { en: 'The welcome kit: a notebook, a T-shirt and a handwritten name card', zh: '入职礼包：笔记本、文化衫和手写名牌' },
      caption: { en: 'Welcome kit.', zh: '入职礼包。' },
      tilt: -1.5
    },
    {
      id: 'diablo',
      src: '/img/nsh/life/07-diablo-iv-board.webp',
      w: 1600,
      h: 1200,
      alt: { en: 'A Diablo IV promotional board on campus', zh: '园区里《暗黑破坏神 IV》的推广展板' },
      caption: { en: 'Ran into Diablo IV on campus too.', zh: '园区里也能偶遇暗黑 4。' },
      tilt: 3
    }
  ] as Snapshot[]
} satisfies Record<string, unknown>
