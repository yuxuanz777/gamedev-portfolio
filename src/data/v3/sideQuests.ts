/**
 * Side quests (P9 §8), carried over from the old site's src/data/OtherProjectsData.ts sentence by sentence, with its
 * images, video, YouTube demo and links. Pictures are webp copies of the old PNGs (public/img/projects/side/); the old
 * files stay where they were.
 */
import type { Localized } from './caseStudies'

export type QuestBlock =
  | { kind: 'text'; text: Localized; lead?: Localized }
  | { kind: 'list'; title: Localized; items: Localized[] }
  | { kind: 'youtube'; id: string; poster: string; title: Localized; before?: Localized; link?: { label: Localized; url: string } }
  | { kind: 'video'; src: string; poster: string; alt: Localized }
  | { kind: 'images'; items: { src: string; alt: Localized; w: number; h: number }[] }
  | { kind: 'notice'; text: Localized; links?: { label: Localized; url: string }[] }

export interface SideQuest {
  id: string
  /** The old site's project id. */
  oldId: string
  name: Localized
  date: Localized
  tags: string[]
  /** The photo pinned above the note on the board. */
  pin: { src: string; alt: Localized }
  /** One line on the note. */
  blurb: Localized
  colour: string
  blocks: QuestBlock[]
}

const S = '/img/projects/side/'

export const sideQuests: SideQuest[] = [
  // P14b: Game Engine Optimization moved to its own lobby section, Engine & Tech (/games/engine; caseStudies.ts).
  {
    id: 'mri',
    oldId: 'ai-mri-recon',
    name: { en: 'AI MRI Reconstruction', zh: 'AI 磁共振图像重建' },
    date: { en: '2024 — 2026', zh: '2024 — 2026' },
    tags: ['AI', 'Python', 'Research'],
    pin: { src: S + 'mri-cover.webp', alt: { en: 'AI MRI reconstruction', zh: 'AI 磁共振图像重建' } },
    blurb: { en: 'Self-supervised, dual-domain MRI reconstruction; published in IEEE TNNLS, 2026.', zh: '自监督、双域的 MRI 重建；2026 年发表于 IEEE TNNLS。' },
    colour: '#7b61b5',
    blocks: [
      {
        kind: 'text',
        lead: { en: 'AI MRI Reconstruction', zh: 'AI 磁共振图像重建' },
        text: {
          en: 'is a deep-learning pipeline for accelerated MRI reconstruction, trained on a remote Linux server.',
          zh: '是用于快速 MRI 重建的深度学习管线，在远程 Linux 服务器上完成训练。'
        }
      },
      {
        kind: 'list',
        title: { en: 'Approach', zh: '研究方法' },
        items: [
          { en: 'Self-supervised learning based on an unrolled diffusion model', zh: '基于展开扩散模型的自监督学习' },
          { en: 'Dual-domain processing across frequency and image space', zh: '在频域与图像域进行双域处理' },
          { en: 'Evaluation with PSNR, SSIM, and MAE', zh: '使用 PSNR、SSIM 和 MAE 评估结果' },
          { en: 'Large-scale TensorFlow training on an NVIDIA RTX 4090 GPU', zh: '使用 NVIDIA RTX 4090 GPU 进行 TensorFlow 训练' }
        ]
      },
      {
        kind: 'images',
        items: [
          { src: S + 'mri-architecture.webp', alt: { en: 'MRI reconstruction model architecture', zh: 'MRI 重建模型架构' }, w: 1400, h: 1006 },
          { src: S + 'mri-results.webp', alt: { en: 'MRI reconstruction results', zh: 'MRI 重建结果' }, w: 1200, h: 1189 }
        ]
      },
      {
        kind: 'notice',
        text: {
          en: 'Published in IEEE Transactions on Neural Networks and Learning Systems (TNNLS), 2026. Code access is available on request.',
          zh: '论文已发表于 IEEE Transactions on Neural Networks and Learning Systems（TNNLS），2026 年。可根据需要提供代码访问。'
        },
        links: [
          { label: { en: 'Read the published paper', zh: '阅读正式论文' }, url: 'https://ieeexplore.ieee.org/abstract/document/11514111' },
          { label: { en: 'Visit the research website', zh: '访问项目网页' }, url: 'https://yuxuanz777.github.io/DMSM_Page/' }
        ]
      }
    ]
  },
  {
    id: 'minigames',
    oldId: 'mini-games',
    name: { en: 'Mini Games Collection', zh: '迷你游戏合集' },
    date: { en: '2024 — 2025', zh: '2024 — 2025' },
    tags: ['C++', 'Java', 'Gameplay'],
    pin: { src: S + 'minesweeper-cover.webp', alt: { en: 'Java Minesweeper', zh: 'Java 扫雷' } },
    blurb: { en: 'Breakout, Minesweeper, Snake and more, with as few dependencies as possible.', zh: '打砖块、扫雷、贪吃蛇等，尽量少用外部依赖。' },
    colour: '#3c9b76',
    blocks: [
      {
        kind: 'text',
        lead: { en: 'Mini Games Collection', zh: '迷你游戏合集' },
        text: {
          en: 'is a set of classic games—including Breakout, Minesweeper, and Snake—implemented with minimal external dependencies to strengthen fundamentals in architecture, debugging, and iteration.',
          zh: '包含打砖块、扫雷和贪吃蛇等经典游戏。我尽量减少外部依赖，通过重复实现来强化架构、调试和快速迭代的基本功。'
        }
      },
      {
        kind: 'list',
        title: { en: 'Focus', zh: '关注重点' },
        items: [
          { en: 'Reusable game loops and state management', zh: '可复用的游戏循环与状态管理' },
          { en: 'Grid logic, collision, input, and UI feedback', zh: '网格逻辑、碰撞、输入与 UI 反馈' },
          { en: 'Comparable implementations across C++, Java, and lightweight frameworks', zh: '使用 C++、Java 和轻量框架进行对照实现' }
        ]
      },
      { kind: 'video', src: '/img/projects/java-mini-minesweeper.mp4', poster: S + 'minesweeper-cover.webp', alt: { en: 'Java Minesweeper, played', zh: 'Java 扫雷实机' } },
      { kind: 'images', items: [{ src: S + 'cpp-mini-games.webp', alt: { en: 'C++ mini games collection', zh: 'C++ 迷你游戏合集' }, w: 795, h: 634 }] },
      { kind: 'notice', text: { en: '', zh: '' }, links: [{ label: { en: 'View the C++ repository', zh: '查看 C++ 仓库' }, url: 'https://github.com/yuxuanz777/MyCPP_MiniGame' }] }
    ]
  }
]

export const questOf = (id: string) => sideQuests.find((q) => q.id === id)

export const sq = {
  board: { en: 'Side-quest board', zh: '支线任务板' },
  boardLead: { en: 'Smaller projects off the main road: a research paper and a handful of classic games.', zh: '主线之外的小项目：一篇论文和几个经典小游戏。' },
  open: { en: 'Open the quest', zh: '打开任务' },
  back: { en: 'Back to the board', zh: '回任务板' },
  play: { en: 'Play the video', zh: '播放视频' },
  links: { en: 'Links', zh: '链接' },
  notFound: { en: 'No quest by that name on the board.', zh: '任务板上没有这一项。' }
}
