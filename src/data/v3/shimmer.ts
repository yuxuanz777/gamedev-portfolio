/**
 * Shimmer end credits (P6): the public credits on the game's TapTap page (https://www.taptap.cn/app/779566), as
 * signed there. Studio 蓝海珊瑚工作室, 7 people, released on TapTap 2025-12-07. Seven's own line (signed "seven") is lit.
 */
import type { Localized } from './caseStudies'

export interface CreditLine { name: string; role: Localized; mine?: boolean; note?: Localized }

export const shimmerCredits = {
  title: { en: 'Credits', zh: '制作人员' },
  game: 'SHIMMER',
  studio: { en: '蓝海珊瑚工作室 (Blue Sea Coral Studio) · 7 people · on TapTap since 2025-12-07', zh: '蓝海珊瑚工作室 · 7 人 · 2025-12-07 上线 TapTap' },
  jam: { en: 'TapTap 21-day Game Jam · theme “BUG”', zh: 'TapTap 21 天 Game Jam · 主题“BUG”' },
  source: { en: 'Names as credited on the TapTap page.', zh: '署名照 TapTap 页面。' },
  replay: { en: 'Roll again', zh: '重播字幕' },
  pause: { en: 'Pause', zh: '暂停' },
  play: { en: 'Play', zh: '播放' },
  lines: [
    { name: 'TapTap sea', role: { en: 'Producer / design / operations', zh: '制作人 / 策划 / 运营' } },
    { name: '咪喵', role: { en: 'Lead artist', zh: '主美' } },
    { name: '深蓝夜行', role: { en: 'Story and writing', zh: '剧情文案' } },
    { name: '无敌冰大王', role: { en: 'Design', zh: '策划' } },
    { name: '大鸟子', role: { en: 'Art', zh: '美术' } },
    {
      name: 'seven',
      role: { en: 'Programming', zh: '程序' },
      mine: true,
      note: { en: 'Mainly combat and systems design, plus the Unity programming', zh: '主要负责战斗和系统的设计，以及 Unity 程序开发' }
    },
    { name: '李哥', role: { en: 'Music and sound', zh: '音乐音效' } }
  ] as CreditLine[],
  outro: { en: '60+ downloads in the first week', zh: '首周 60+ 下载' }
}
