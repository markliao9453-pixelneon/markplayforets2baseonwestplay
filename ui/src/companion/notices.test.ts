// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import {
  isNewYearWindow,
  newYearGreeting,
  OFFICIAL_CONTACT_EMAIL,
  OFFICIAL_X_HANDLE,
  officialContactCopy,
  officialNoticeCopy,
} from './notices'

describe('official notice copy', () => {
  it('localizes official free/open-source and trademark notices for zh-TW, zh-CN, ja, and en fallback', () => {
    expect(officialNoticeCopy('zh-Hant-TW').title).toContain('免費開源')
    expect(officialNoticeCopy('zh_CN').title).toContain('免费开源')
    expect(officialNoticeCopy('ja-JP').title).toContain('無料オープンソース')
    expect(officialNoticeCopy('de-DE').title).toContain('Free & Open Source')
  })

  it('localizes official X and contact email rows with fixed handles', () => {
    expect(OFFICIAL_X_HANDLE).toBe('@MarkPlayForETS2')
    expect(OFFICIAL_CONTACT_EMAIL).toBe('markplaytheplugin@gmail.com')
    expect(officialContactCopy('zh-Hant-TW').emailTitle).toContain('聯絡信箱')
    expect(officialContactCopy('zh-CN').xTitle).toContain('官方 X')
    expect(officialContactCopy('ja-JP').emailCopied).toContain('コピー')
    expect(officialContactCopy('en-US').xTitle).toContain('Official X')
  })
})

describe('seasonal New Year greeting window', () => {
  it('activates only on Dec 31 through Jan 3 inclusive', () => {
    expect(isNewYearWindow(new Date(2026, 11, 30, 23, 59))).toBe(false)
    expect(isNewYearWindow(new Date(2026, 11, 31, 0, 0))).toBe(true)
    expect(isNewYearWindow(new Date(2027, 0, 1, 12, 0))).toBe(true)
    expect(isNewYearWindow(new Date(2027, 0, 3, 23, 59))).toBe(true)
    expect(isNewYearWindow(new Date(2027, 0, 4, 0, 0))).toBe(false)
  })

  it('returns localized copy inside the window and null outside it', () => {
    const dec31 = new Date(2026, 11, 31, 18, 0)
    expect(newYearGreeting('zh-Hant-TW', dec31)?.title).toContain('新年快樂')
    expect(newYearGreeting('zh-Hans-CN', dec31)?.title).toContain('新年快乐')
    expect(newYearGreeting('ja', dec31)?.title).toContain('あけましておめでとう')
    expect(newYearGreeting('en-US', dec31)?.title).toContain('Happy New Year')
    expect(newYearGreeting('zh-Hant-TW', new Date(2026, 11, 29, 12, 0))).toBeNull()
  })
})
