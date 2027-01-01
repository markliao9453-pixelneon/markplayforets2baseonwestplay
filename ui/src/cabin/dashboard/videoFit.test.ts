// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { resolveVideoWidgetLayout, toggleVideoFitMode } from './videoFit'

describe('Dashboard adaptive video widget layout (Plan A)', () => {
  it('uses split 16:9 + bottom controls on squarish L cards by default and switches to full cover on toggle', () => {
    const autoL = resolveVideoWidgetLayout('L', 1.18, 'auto')
    expect(autoL).toEqual({ layout: 'split', crop: false })
    expect(toggleVideoFitMode(autoL)).toBe('cover')

    const coverL = resolveVideoWidgetLayout('L', 1.18, 'cover')
    expect(coverL).toEqual({ layout: 'full', crop: true })
    expect(toggleVideoFitMode(coverL)).toBe('contain')

    // Explicit contain on squarish L keeps the split 16:9 uncropped layout (no wasted black bars).
    expect(resolveVideoWidgetLayout('L', 1.18, 'contain')).toEqual({ layout: 'split', crop: false })
  })

  it('uses full cover when M or XL closely matches 16:9, and falls back to contain on ultra-wide or narrow strips', () => {
    expect(resolveVideoWidgetLayout('XL', 1.75, 'auto')).toEqual({ layout: 'full', crop: true })
    expect(resolveVideoWidgetLayout('M', 1.9, 'auto')).toEqual({ layout: 'full', crop: true })
    expect(resolveVideoWidgetLayout('M', 2.45, 'auto')).toEqual({ layout: 'full', crop: false })
    expect(resolveVideoWidgetLayout('M', 1.25, 'auto')).toEqual({ layout: 'full', crop: false })
  })

  it('defaults S cards to uncropped contain unless user toggles cover', () => {
    expect(resolveVideoWidgetLayout('S', 1.1, 'auto')).toEqual({ layout: 'full', crop: false })
    expect(resolveVideoWidgetLayout('S', 1.1, 'cover')).toEqual({ layout: 'full', crop: true })
  })
})
