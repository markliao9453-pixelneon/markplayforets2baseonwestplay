// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { isSplitLyricsSize, lyricsSourceFor, plainTextToLyrics } from './lyricsCard'

describe('dashboard lyrics card helpers', () => {
  it('enables lyrics only for Spotify, Apple Music, and YouTube Music — never YouTube video or Player', () => {
    expect(lyricsSourceFor('spotify')).toBe('spotify')
    expect(lyricsSourceFor('appleMusic')).toBe('appleMusic')
    expect(lyricsSourceFor('youtubeMusic')).toBe('youtubeMusic')
    expect(lyricsSourceFor('video')).toBeNull()
    expect(lyricsSourceFor('player')).toBeNull()
    expect(lyricsSourceFor(null)).toBeNull()
  })

  it('uses combined split lyrics layout for M, L, and XL Now Playing cards (S uses compact toggle)', () => {
    expect(isSplitLyricsSize('S')).toBe(false)
    expect(isSplitLyricsSize('M')).toBe(true)
    expect(isSplitLyricsSize('L')).toBe(true)
    expect(isSplitLyricsSize('XL')).toBe(true)
  })

  it('converts multiline plain-text lyrics with stanza breaks into Lyrics lines', () => {
    const parsed = plainTextToLyrics('Line one\r\nLine two\r\n\r\nChorus one\n  \nChorus two', '  Musixmatch  ')
    expect(parsed.synced).toBe(false)
    expect(parsed.provider).toBe('Musixmatch')
    expect(parsed.lines).toEqual([
      { start: 0, end: 0, text: 'Line one' },
      { start: 0, end: 0, text: 'Line two' },
      { start: 0, end: 0, text: 'Chorus one', stanza: true },
      { start: 0, end: 0, text: 'Chorus two', stanza: true },
    ])

    expect(plainTextToLyrics('   \n\n  ').lines).toEqual([])
  })
})
