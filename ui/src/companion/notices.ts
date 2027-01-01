// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Pure locale helpers for MarkPlay's official free/open-source legal notice (GPL-3.0 Sections 5(d), 7(b), 7(e))
 * and the seasonal New Year greeting banner on the update sheets (Dec 31 – Jan 3).
 * Kept DOM-free so Vitest runs cleanly in Node without `window` and without touching the 43-locale `words.test.ts` schema.
 */

export const OFFICIAL_REPO_URL = 'https://github.com/markliao9453-pixelneon/markplayforets2baseonwestplay'
export const OFFICIAL_X_HANDLE = '@MarkPlayForETS2'
export const OFFICIAL_CONTACT_EMAIL = 'markplaytheplugin@gmail.com'

export interface OfficialNoticeCopy {
  title: string
  detail: string
  action: string
  trademark: string
}

export interface OfficialContactCopy {
  xTitle: string
  xDetail: string
  emailTitle: string
  emailDetail: string
  emailCopied: string
}

export interface NewYearGreetingCopy {
  badge: string
  title: string
  message: string
}

type NoticeLang = 'zh-tw' | 'zh-cn' | 'ja' | 'en'

function noticeLangOf(locale: string): NoticeLang {
  const lower = locale.toLowerCase().replace('_', '-')
  if (lower.startsWith('zh-hans') || lower.startsWith('zh-cn') || lower.startsWith('zh-sg')) return 'zh-cn'
  if (lower.startsWith('zh')) return 'zh-tw'
  if (lower.startsWith('ja')) return 'ja'
  return 'en'
}

/** Official free & open-source / anti-resell notice shown on the companion About page (GPL-3.0 §5(d), §7(b), §7(e)). */
export function officialNoticeCopy(locale: string): OfficialNoticeCopy {
  switch (noticeLangOf(locale)) {
    case 'zh-tw':
      return {
        title: '免費開源與官方來源（GPL-3.0）',
        detail:
          'MarkPlay 為永久免費開源專案，唯一官方發布來源為 GitHub；切勿購買任何付費打包版，衍生分支請依 GPL-3.0 保留版權並更名。',
        action: '前往官方 GitHub',
        trademark: 'Copyright © 2026 MarkPlay (Based on WestPlay v2.4.1) · 商標與 Logo 不授權第三方冒用',
      }
    case 'zh-cn':
      return {
        title: '免费开源与官方来源（GPL-3.0）',
        detail:
          'MarkPlay 为永久免费开源项目，唯一官方发布来源为 GitHub；切勿购买任何付费打包版，衍生分支请按 GPL-3.0 保留版权并更名。',
        action: '前往官方 GitHub',
        trademark: 'Copyright © 2026 MarkPlay (Based on WestPlay v2.4.1) · 商标与 Logo 不授权第三方冒用',
      }
    case 'ja':
      return {
        title: '無料オープンソース・公式配布元（GPL-3.0）',
        detail:
          'MarkPlay は完全無料のオープンソースプロジェクトです。公式配布元は GitHub のみのため、有料再配布版は購入しないでください（フォーク時は GPL-3.0 に従い著作権表示を保持し名称を変更してください）。',
        action: '公式 GitHub を開く',
        trademark: 'Copyright © 2026 MarkPlay (Based on WestPlay v2.4.1) · 名称・ロゴの無断使用禁止',
      }
    default:
      return {
        title: 'Free & Open Source · Official Source (GPL-3.0)',
        detail:
          'MarkPlay is permanently free and open source, published exclusively on GitHub. Never buy paid repacks; forks must preserve copyright notices and rename under GPL-3.0 §7(b)/(e).',
        action: 'Open Official GitHub',
        trademark: 'Copyright © 2026 MarkPlay (Based on WestPlay v2.4.1) · Name & logo trademarks reserved',
      }
  }
}

/** Localized Official X (@MarkPlayForETS2) and Contact Email copy for the companion About page. */
export function officialContactCopy(locale: string): OfficialContactCopy {
  switch (noticeLangOf(locale)) {
    case 'zh-tw':
      return {
        xTitle: '官方 X（Twitter）',
        xDetail: '追蹤最新更新、預告與公告',
        emailTitle: '聯絡信箱',
        emailDetail: '點擊複製官方聯絡信箱',
        emailCopied: '已複製聯絡信箱',
      }
    case 'zh-cn':
      return {
        xTitle: '官方 X（Twitter）',
        xDetail: '关注最新更新、预告与公告',
        emailTitle: '联系邮箱',
        emailDetail: '点击复制官方联系邮箱',
        emailCopied: '已复制联系邮箱',
      }
    case 'ja':
      return {
        xTitle: '公式 X（Twitter）',
        xDetail: '最新アップデートやお知らせをチェック',
        emailTitle: 'お問い合わせメール',
        emailDetail: 'クリックしてメールアドレスをコピー',
        emailCopied: 'メールアドレスをコピーしました',
      }
    default:
      return {
        xTitle: 'Official X (Twitter)',
        xDetail: 'Follow release updates and announcements',
        emailTitle: 'Contact Email',
        emailDetail: 'Click to copy the official contact email',
        emailCopied: 'Contact email copied',
      }
  }
}

/**
 * Whether `date` (local calendar date) falls inside the seasonal New Year greeting window:
 * December 31 through January 3 inclusive.
 */
export function isNewYearWindow(date: Date = new Date()): boolean {
  const month = date.getMonth() // 0 = Jan, 11 = Dec
  const day = date.getDate()
  return (month === 11 && day === 31) || (month === 0 && day >= 1 && day <= 3)
}

/**
 * Returns localized New Year greeting copy during Dec 31 – Jan 3, or `null` outside that window so
 * the banner automatically disappears once the holiday passes.
 */
export function newYearGreeting(locale: string, date: Date = new Date()): NewYearGreetingCopy | null {
  if (!isNewYearWindow(date)) return null
  switch (noticeLangOf(locale)) {
    case 'zh-tw':
      return {
        badge: '🎆 新年快樂',
        title: '新年快樂！感謝這一年一路同行',
        message: '祝所有司機朋友新的一年平安順行、趟趟滿載、一路綠燈！',
      }
    case 'zh-cn':
      return {
        badge: '🎆 新年快乐',
        title: '新年快乐！感谢这一年一路同行',
        message: '祝所有司机朋友新的一年平安顺行、趟趟满载、一路绿灯！',
      }
    case 'ja':
      return {
        badge: '🎆 新年のお祝い',
        title: 'あけましておめでとうございます！',
        message: 'いつも MarkPlay をご利用いただきありがとうございます。新しい一年も安全運転で楽しい旅を！',
      }
    default:
      return {
        badge: '🎆 Happy New Year',
        title: 'Happy New Year! Thanks for riding with MarkPlay',
        message: 'Wishing every driver safe miles, smooth hauls, and green lights all year ahead!',
      }
  }
}
