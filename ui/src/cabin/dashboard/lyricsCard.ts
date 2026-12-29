// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Lyrics } from '../../shared/host'
import type { WidgetSize } from './gridLayout'
import type { NowPlayingSource } from './nowPlaying'

/** Music sources that can supply lyrics to Dashboard cards (never YouTube video or local Player). */
export const LYRICS_SUPPORTED_SOURCES = ['spotify', 'appleMusic', 'youtubeMusic'] as const
export type LyricsSourceKind = (typeof LYRICS_SUPPORTED_SOURCES)[number]

/** Returns the lyrics-capable source for the current Now Playing source, or `null` (including YouTube video). */
export function lyricsSourceFor(showing: NowPlayingSource | null): LyricsSourceKind | null {
  if (showing === 'spotify' || showing === 'appleMusic' || showing === 'youtubeMusic') {
    return showing
  }
  return null
}

/** Whether Now Playing has enough room to show cover/controls alongside scrolling lyrics in one card. */
export function isSplitLyricsSize(size: WidgetSize): boolean {
  return size === 'M' || size === 'L' || size === 'XL'
}

/** Converts YouTube Music's plain multiline lyrics text into the shared `Lyrics` structure (unsynced). */
export function plainTextToLyrics(text: string, provider = ''): Lyrics {
  const lines: Lyrics['lines'] = []
  let stanzaBreak = false
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const trimmed = raw.trim()
    if (!trimmed) {
      if (lines.length > 0) stanzaBreak = true
      continue
    }
    lines.push({
      start: 0,
      end: 0,
      text: trimmed,
      ...(stanzaBreak ? { stanza: true } : {}),
    })
    stanzaBreak = false
  }
  return {
    synced: false,
    lines,
    provider: provider.trim(),
    writers: [],
    rtl: false,
  }
}
