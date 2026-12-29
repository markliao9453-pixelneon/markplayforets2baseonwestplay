// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { useMemo } from 'react'
import type { Lyrics } from '../../shared/host'
import {
  currentTrack as currentAppleMusicTrack,
  positionOf as positionOfAppleMusic,
  seek as seekAppleMusic,
  useAppleMusic,
  useAsked as useAskedAppleMusic,
  useNow,
} from '../apps/music/appleMusic'
import {
  currentTrack as currentSpotifyTrack,
  positionOf as positionOfSpotify,
  seek as seekSpotify,
  useAsked as useAskedSpotify,
  useSpotify,
} from '../apps/spotify/spotify'
import { useAsked as useAskedYouTubeMusic, useYouTubeMusic } from '../apps/youtubeMusic/youtubeMusic'
import { go } from '../state/store'
import { type LyricsSourceKind, lyricsSourceFor, plainTextToLyrics } from './lyricsCard'
import { useNowPlaying } from './useNowPlaying'

export interface DashboardLyricsState {
  /** Which lyrics-capable music service is active (`null` for YouTube video, local Player, or idle). */
  kind: LyricsSourceKind | null
  /** Whether the current track can fetch/display lyrics (never true for YouTube video, podcasts, or ads). */
  available: boolean
  trackKey: string
  title: string
  artist: string
  artwork: string | null
  accentColor: string | null
  lyrics: Lyrics | null
  loading: boolean
  failed: boolean
  retry(): void
  position: number
  onSeek(seconds: number): void
  onOpenApp(): void
}

/** Whether a lyrics-capable song (never YouTube video, local Player, podcast episode, or ad) is active. */
export function useHasDashboardLyrics(): boolean {
  const { showing } = useNowPlaying()
  const kind = lyricsSourceFor(showing)
  const spPlayback = useSpotify((state) => state.playback)
  const amPlayback = useAppleMusic((state) => state.playback)
  const ytmPlayback = useYouTubeMusic((state) => state.playback)
  if (kind === 'spotify') {
    const track = currentSpotifyTrack(spPlayback)
    return Boolean(spPlayback && track && !track.episode && !track.uri.startsWith('spotify:episode:'))
  }
  if (kind === 'appleMusic') {
    const track = currentAppleMusicTrack(amPlayback)
    return Boolean(amPlayback && track && track.id)
  }
  if (kind === 'youtubeMusic') {
    return Boolean(ytmPlayback && !ytmPlayback.ad && ytmPlayback.track.video)
  }
  return false
}

/**
 * Live lyrics data for Dashboard widgets (both Now Playing inline/split lyrics and the standalone Lyrics card).
 * Never queries lyrics when `enabled` is false or when YouTube Video (`showing === 'video'`) is active.
 */
export function useDashboardLyrics(enabled: boolean): DashboardLyricsState {
  const { showing } = useNowPlaying()
  const kind = lyricsSourceFor(showing)

  const spPlayback = useSpotify((state) => state.playback)
  const amPlayback = useAppleMusic((state) => state.playback)
  const ytmPlayback = useYouTubeMusic((state) => state.playback)

  const spTrack = kind === 'spotify' ? currentSpotifyTrack(spPlayback) : null
  const spEligible = Boolean(
    spPlayback && spTrack && !spTrack.episode && !spTrack.uri.startsWith('spotify:episode:'),
  )
  const amTrack = kind === 'appleMusic' ? currentAppleMusicTrack(amPlayback) : null
  const amEligible = Boolean(amPlayback && amTrack && amTrack.id)
  const ytmTrack = kind === 'youtubeMusic' && ytmPlayback && !ytmPlayback.ad ? ytmPlayback.track : null
  const ytmEligible = Boolean(ytmTrack && ytmTrack.video)

  const spAsked = useAskedSpotify(
    enabled && spEligible && spTrack ? { ask: 'lyrics' as const, uri: spTrack.uri } : null,
  )
  const amAsked = useAskedAppleMusic(
    enabled && amEligible && amTrack ? { ask: 'lyrics' as const, id: amTrack.id } : null,
  )
  const ytmAsked = useAskedYouTubeMusic(
    enabled && ytmEligible && ytmTrack ? { ask: 'lyrics' as const, video: ytmTrack.video } : null,
  )

  const ytmLyrics = useMemo<Lyrics | null>(() => {
    if (!ytmAsked.answer) return null
    return plainTextToLyrics(ytmAsked.answer.text, ytmAsked.answer.source)
  }, [ytmAsked.answer])

  const lyrics: Lyrics | null =
    kind === 'spotify'
      ? spAsked.answer
      : kind === 'appleMusic'
        ? amAsked.answer
        : kind === 'youtubeMusic'
          ? ytmLyrics
          : null

  const playingSynced = Boolean(
    enabled &&
      lyrics?.synced &&
      ((kind === 'spotify' && spPlayback?.playing) || (kind === 'appleMusic' && amPlayback?.playing)),
  )
  const now = useNow(playingSynced)

  if (kind === 'spotify' && spEligible && spPlayback && spTrack) {
    return {
      kind,
      available: true,
      trackKey: spTrack.uri,
      title: spTrack.name,
      artist: spTrack.artists.map((a) => a.name).join(', '),
      artwork: spTrack.image,
      accentColor: spTrack.color,
      lyrics: spAsked.answer,
      loading: enabled && !spAsked.answer && !spAsked.failed,
      failed: spAsked.failed,
      retry: spAsked.retry,
      position: positionOfSpotify(spPlayback, now),
      onSeek: seekSpotify,
      onOpenApp: () => {
        useSpotify.setState({ nowPlaying: true, lyrics: true, queue: false })
        go({ type: 'openApp', app: 'spotify' })
      },
    }
  }

  if (kind === 'appleMusic' && amEligible && amPlayback && amTrack) {
    return {
      kind,
      available: true,
      trackKey: amTrack.id,
      title: amTrack.name,
      artist: amTrack.artist,
      artwork: amTrack.image,
      accentColor: amTrack.color,
      lyrics: amAsked.answer,
      loading: enabled && !amAsked.answer && !amAsked.failed,
      failed: amAsked.failed,
      retry: amAsked.retry,
      position: positionOfAppleMusic(amPlayback, now),
      onSeek: seekAppleMusic,
      onOpenApp: () => {
        useAppleMusic.setState({ nowPlaying: true, lyrics: true, queue: false })
        go({ type: 'openApp', app: 'music' })
      },
    }
  }

  if (kind === 'youtubeMusic' && ytmEligible && ytmTrack) {
    return {
      kind,
      available: true,
      trackKey: ytmTrack.video,
      title: ytmTrack.title,
      artist: ytmTrack.artists,
      artwork: ytmTrack.image ?? null,
      accentColor: null,
      lyrics: ytmLyrics,
      loading: enabled && !ytmAsked.answer && !ytmAsked.failed,
      failed: ytmAsked.failed,
      retry: ytmAsked.retry,
      position: 0,
      onSeek: () => {},
      onOpenApp: () => {
        useYouTubeMusic.setState({ nowPlaying: true, panel: 'lyrics' })
        go({ type: 'openApp', app: 'youtubeMusic' })
      },
    }
  }

  return {
    kind: null,
    available: false,
    trackKey: '',
    title: '',
    artist: '',
    artwork: null,
    accentColor: null,
    lyrics: null,
    loading: false,
    failed: false,
    retry: () => {},
    position: 0,
    onSeek: () => {},
    onOpenApp: () => {},
  }
}
