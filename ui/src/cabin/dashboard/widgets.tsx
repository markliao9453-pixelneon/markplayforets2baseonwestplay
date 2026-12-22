import { type CSSProperties, useRef, useState } from 'react'
import { LyricsLines } from '../apps/Lyrics'
import { type Backdrop, type Look, useWordsOver, wordsClass } from '../apps/music/contrast'
import { Crossfade } from '../apps/music/Crossfade'
import { VideoWidget } from '../apps/youtube/VideoWidget'
import { LyricsGlyph, NextGlyph, NoteGlyph, PauseGlyph, PlayGlyph, PreviousGlyph } from '../apps/music/glyphs'
import { TrackSlide } from '../apps/music/TrackSlide'
import { useTrackTransition } from '../apps/music/useTrackTransition'
import { playOrPause, skip, useSpotify, useSpotifySource } from '../apps/spotify/spotify'
import {
  playOrPause as playOrPauseAppleMusic,
  skip as skipAppleMusic,
  useAppleMusic,
  useAppleMusicSource,
} from '../apps/music/appleMusic'
import {
  playOrPause as playOrPauseYouTubeMusic,
  skip as skipYouTubeMusic,
  useYouTubeMusic,
  useYouTubeMusicSource,
} from '../apps/youtubeMusic/youtubeMusic'
import { playOrPause as playOrPausePlayer, skip as skipPlayer, usePlayer, usePlayerSource } from '../apps/player/player'
import { countUnread, latestMessage, useMail } from '../apps/messages/mail'
import type { MediaAction, MediaSource } from '../../shared/media'
import { useLook } from '../state/hooks'
import { go, useCabin, useLive } from '../state/store'
import { useMapData } from '../maps/mapData'
import { useText } from '../state/text'
import { nearestCity } from './destination'
import type { WidgetSize } from './gridLayout'
import { isSplitLyricsSize } from './lyricsCard'
import { type DashboardLyricsState, useDashboardLyrics } from './useDashboardLyrics'
import { useNowPlaying } from './useNowPlaying'
import { weatherView } from './weather'
import { WeatherGlyph } from './WeatherGlyph'
import { EMPTY, useDestinationView } from './widgetState'
import { cabClock } from '../../shared/host'
import { clampPercent, formatDistanceKm, formatFuelEconomy, wearTone } from '../apps/vehicle/units'

export interface WidgetProps {
  size?: WidgetSize
}

/**
 * Now Playing: what plays, the video YouTube plays first (VideoWidget), then Spotify, Apple Music,
 * YouTube Music, or Player; otherwise Not Playing.
 */
export function NowPlayingWidget({ size = 'M' }: WidgetProps) {
  const { showing, spotify, appleMusic, youtubeMusic, player } = useNowPlaying()
  if (showing === 'video') return <VideoWidget />
  if (showing === 'spotify' && spotify) return <SpotifyWidget spotify={spotify} size={size} />
  if (showing === 'appleMusic' && appleMusic) return <AppleMusicWidget appleMusic={appleMusic} size={size} />
  if (showing === 'youtubeMusic' && youtubeMusic) return <YouTubeMusicWidget youtubeMusic={youtubeMusic} size={size} />
  if (showing === 'player' && player) return <PlayerWidget player={player} size={size} />
  return <MusicWidget source={null} artwork={null} size={size} onControl={() => {}} />
}

function AppleMusicWidget({
  appleMusic,
  size,
}: {
  appleMusic: NonNullable<ReturnType<typeof useAppleMusicSource>>
  size: WidgetSize
}) {
  return (
    <MusicWidget
      source={appleMusic.source}
      artwork={appleMusic.artwork}
      size={size}
      lyricsCapable
      onOpen={() => {
        useAppleMusic.setState({ nowPlaying: true })
        go({ type: 'openApp', app: 'music' })
      }}
      onControl={(action) => {
        if (action === 'playPause') playOrPauseAppleMusic()
        else if (action === 'next') skipAppleMusic(1)
        else if (action === 'previous') skipAppleMusic(-1)
      }}
    />
  )
}

function YouTubeMusicWidget({
  youtubeMusic,
  size,
}: {
  youtubeMusic: NonNullable<ReturnType<typeof useYouTubeMusicSource>>
  size: WidgetSize
}) {
  return (
    <MusicWidget
      source={youtubeMusic.source}
      artwork={youtubeMusic.artwork}
      size={size}
      lyricsCapable
      onOpen={() => {
        useYouTubeMusic.setState({ nowPlaying: true })
        go({ type: 'openApp', app: 'youtubeMusic' })
      }}
      onControl={(action) => {
        if (action === 'playPause') playOrPauseYouTubeMusic()
        else if (action === 'next') skipYouTubeMusic(1)
        else if (action === 'previous') skipYouTubeMusic(-1)
      }}
    />
  )
}

function PlayerWidget({
  player,
  size,
}: {
  player: NonNullable<ReturnType<typeof usePlayerSource>>
  size: WidgetSize
}) {
  return (
    <MusicWidget
      source={player.source}
      artwork={player.artwork}
      size={size}
      onOpen={() => {
        usePlayer.setState({ nowPlaying: true })
        go({ type: 'openApp', app: 'player' })
      }}
      onControl={(action) => {
        if (action === 'playPause') playOrPausePlayer()
        else if (action === 'next') skipPlayer(1)
        else if (action === 'previous') skipPlayer(-1)
      }}
    />
  )
}

function SpotifyWidget({
  spotify,
  size,
}: {
  spotify: NonNullable<ReturnType<typeof useSpotifySource>>
  size: WidgetSize
}) {
  return (
    <MusicWidget
      source={spotify.source}
      artwork={spotify.artwork}
      size={size}
      lyricsCapable
      onOpen={() => {
        useSpotify.setState({ nowPlaying: true })
        go({ type: 'openApp', app: 'spotify' })
      }}
      onControl={(action) => {
        if (action === 'playPause') playOrPause()
        else if (action === 'next') skip(1)
        else if (action === 'previous') skip(-1)
      }}
    />
  )
}

const WIDGET_BACKDROPS: Record<Look, Backdrop> = {
  dark: { cover: 0.55, rest: [40, 40, 42] },
  light: { cover: 0.55, rest: [248, 248, 250] },
}

function lyricsColorStyle(state: DashboardLyricsState): CSSProperties | undefined {
  const colors = state.lyrics?.colors
  if (!colors) return undefined
  return {
    '--lyrics-back': colors.background,
    '--lyrics-text': colors.text,
    '--lyrics-lit': colors.highlight,
  } as CSSProperties
}

function DashboardLyricsBody({ state, compact = false }: { state: DashboardLyricsState; compact?: boolean }) {
  const text = useText()
  if (state.failed) {
    return (
      <div className="dash-lyrics-empty">
        <span>{text.spotify.failed}</span>
        <button
          type="button"
          className="dash-lyrics-retry"
          onClick={(e) => {
            e.stopPropagation()
            state.retry()
          }}
        >
          {text.spotify.tryAgain}
        </button>
      </div>
    )
  }
  if (state.loading || !state.lyrics) {
    return <div className="dash-lyrics-wait" role="progressbar" aria-label={text.appleMusic.lyrics} />
  }
  if (state.lyrics.lines.length === 0) {
    return (
      <div className="dash-lyrics-empty">
        <span>{text.appleMusic.noLyrics}</span>
      </div>
    )
  }
  return (
    <LyricsLines
      key={state.trackKey}
      className={compact ? 'dash-lyrics-lines compact' : 'dash-lyrics-lines'}
      lyrics={state.lyrics}
      position={state.position}
      onSeek={state.onSeek}
    />
  )
}

function MusicWidget({
  source,
  artwork,
  size,
  lyricsCapable = false,
  onOpen,
  onControl,
}: {
  source: MediaSource | null
  artwork: string | null
  size: WidgetSize
  lyricsCapable?: boolean
  onOpen?(): void
  onControl(action: MediaAction): void
}) {
  const transition = useTrackTransition(source, artwork)
  const albumArt = useCabin((state) => state.albumArt)
  const details = useCabin((state) => state.dashboardLayout.details)
  const cover = albumArt ? (transition.shown?.artwork ?? null) : null
  const controls = source?.controls
  const playing = source?.status === 'playing'
  const text = useText()
  const ink = useWordsOver(cover, useLook().appearance, WIDGET_BACKDROPS)

  const splitSize = isSplitLyricsSize(size)
  const [compactLyrics, setCompactLyrics] = useState(false)
  const [splitLyrics, setSplitLyrics] = useState(true)
  const lyricsAllowed = lyricsCapable && details.nowPlayingLyrics
  const showLyrics = lyricsAllowed && (splitSize ? splitLyrics : compactLyrics)
  const lyricsState = useDashboardLyrics(showLyrics)
  const hasLyricsButton = lyricsAllowed && lyricsState.available
  const showingLyrics = showLyrics && lyricsState.available
  const colorStyle = showingLyrics ? lyricsColorStyle(lyricsState) : undefined
  const hasSpotifyColors = Boolean(showingLyrics && lyricsState.lyrics?.colors)

  const toggleLyrics = () => {
    if (splitSize) setSplitLyrics((v) => !v)
    else setCompactLyrics((v) => !v)
  }

  const classes = ['widget', 'glass', 'lg-system', 'now-playing', wordsClass(ink)]
  if (showingLyrics) classes.push(splitSize ? 'lyrics-split' : 'lyrics-inline')
  if (hasSpotifyColors) classes.push('has-lyrics-colors')

  return (
    <article className={classes.join(' ')} data-size={size} style={colorStyle}>
      <Crossfade value={cover} className="np-tint" render={(url) => url && <img src={url} alt="" aria-hidden />} />
      <div className="np-main">
        <div className="np-head">
          <button type="button" className="np-top" onClick={onOpen} disabled={!onOpen}>
            <Crossfade
              value={cover}
              className="art"
              render={(url) =>
                url ? (
                  <img src={url} alt="" />
                ) : (
                  <span className="art-placeholder" aria-hidden>
                    <NoteGlyph size={32} />
                  </span>
                )
              }
            />
            <TrackSlide
              transition={transition}
              className="track"
              layerClassName="track-lines"
              render={(track) => (
                <>
                  <span className="title">{track?.source.title ?? text.notPlaying}</span>
                  {track && details.nowPlayingArtist && <span className="artist">{track.source.artist}</span>}
                </>
              )}
            />
          </button>
          {hasLyricsButton && (
            <button
              type="button"
              className={showingLyrics ? 'np-lyrics-toggle on' : 'np-lyrics-toggle'}
              aria-label={text.appleMusic.lyrics}
              aria-pressed={showingLyrics}
              onClick={(e) => {
                e.stopPropagation()
                toggleLyrics()
              }}
            >
              <LyricsGlyph size={20} />
            </button>
          )}
        </div>
        {details.nowPlayingControls && (!showingLyrics || splitSize) && (
          <div className="controls">
            <button
              type="button"
              className="np-skip"
              aria-label={text.previous}
              disabled={!controls?.previous}
              onClick={() => onControl('previous')}
            >
              <PreviousGlyph size={30} />
            </button>
            <button
              type="button"
              className="np-play"
              aria-label={playing ? text.pause : text.play}
              disabled={!controls?.playPause}
              onClick={() => onControl('playPause')}
            >
              {playing ? <PauseGlyph size={34} /> : <PlayGlyph size={34} />}
            </button>
            <button
              type="button"
              className="np-skip"
              aria-label={text.next}
              disabled={!controls?.next}
              onClick={() => onControl('next')}
            >
              <NextGlyph size={30} />
            </button>
          </div>
        )}
      </div>
      {showingLyrics && (
        <div className="np-lyrics-pane">
          <DashboardLyricsBody state={lyricsState} compact={!splitSize} />
        </div>
      )}
    </article>
  )
}

/**
 * Dedicated standalone Dashboard Lyrics card: displays live synced lyrics (Spotify / Apple Music) or plain lyrics
 * (YouTube Music) alongside the map. Automatically stays hidden for YouTube Video and local Player.
 */
export function LyricsWidget({ size = 'L' }: WidgetProps) {
  const lyricsState = useDashboardLyrics(true)
  const albumArt = useCabin((state) => state.albumArt)
  const text = useText()
  const cover = albumArt ? lyricsState.artwork : null
  const ink = useWordsOver(cover, useLook().appearance, WIDGET_BACKDROPS)

  if (!lyricsState.available) return null

  const colorStyle = lyricsColorStyle(lyricsState)
  const hasSpotifyColors = Boolean(lyricsState.lyrics?.colors)
  const classes = ['widget', 'glass', 'lg-system', 'lyrics-widget', wordsClass(ink)]
  if (hasSpotifyColors) classes.push('has-lyrics-colors')

  return (
    <article
      className={classes.join(' ')}
      data-size={size}
      style={colorStyle}
      aria-label={text.appleMusic.lyrics}
    >
      {!hasSpotifyColors && (
        <Crossfade value={cover} className="lw-tint" render={(url) => url && <img src={url} alt="" aria-hidden />} />
      )}
      <button type="button" className="lw-head" onClick={lyricsState.onOpenApp}>
        <span className="lw-art">
          {cover ? (
            <img src={cover} alt="" />
          ) : (
            <span className="art-placeholder" aria-hidden>
              <NoteGlyph size={18} />
            </span>
          )}
        </span>
        <span className="lw-meta">
          <span className="lw-title">{lyricsState.title}</span>
          {lyricsState.artist && <span className="lw-artist">{lyricsState.artist}</span>}
        </span>
        <span className="lw-badge" aria-hidden>
          <LyricsGlyph size={16} />
        </span>
      </button>
      <div className="lw-body">
        <DashboardLyricsBody state={lyricsState} compact={size === 'S' || size === 'M'} />
      </div>
    </article>
  )
}

/**
 * Job / GPS destination summary card: clicking opens Job Info (or Maps for free-roam routes).
 */
export function DestinationWidget({ size = 'M' }: WidgetProps) {
  const view = useDestinationView()
  const job = useLive((state) => state.job)
  const telemetry = useLive((state) => state.telemetry)
  const details = useCabin((state) => state.dashboardLayout.details)

  const routeKey = view !== EMPTY ? `${view.kicker}|${view.title}|${view.subtitle ?? ''}` : ''
  const navMeters = Math.max(0, telemetry?.navigationDistance ?? 0)
  const routeOrigin = useRef<{ key: string; totalMeters: number }>({ key: '', totalMeters: 0 })
  if (routeKey !== routeOrigin.current.key) {
    routeOrigin.current = { key: routeKey, totalMeters: navMeters }
  } else if (navMeters > routeOrigin.current.totalMeters) {
    routeOrigin.current.totalMeters = navMeters
  }

  if (view === EMPTY) return null

  const hasJobTotal = Boolean(job && job.active && job.plannedDistanceKm > 0)
  const totalMeters = hasJobTotal && job ? job.plannedDistanceKm * 1000 : routeOrigin.current.totalMeters
  const hasTrack = totalMeters > 0 || navMeters > 0
  const progress =
    hasTrack && totalMeters > 0
      ? hasJobTotal && job && !job.cargoLoaded
        ? 4
        : Math.max(4, Math.min(96, Math.round(((totalMeters - navMeters) / totalMeters) * 100)))
      : 4

  return (
    <article
      role="button"
      tabIndex={0}
      className="widget glass lg-system job clickable-widget"
      data-size={size}
      onClick={() => go({ type: 'openApp', app: job?.active ? 'job' : 'maps' })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          go({ type: 'openApp', app: job?.active ? 'job' : 'maps' })
        }
      }}
    >
      <div className="dw-top">
        <span className="kicker">{view.kicker}</span>
        {hasTrack && <span className="dw-pct">{progress}%</span>}
      </div>
      <div className="dw-place-line">
        <span className="destination">{view.title}</span>
        {view.subtitle && <span className="dw-sub">{view.subtitle}</span>}
      </div>
      {hasTrack && details.destinationProgress && (
        <div className="dw-track" aria-hidden>
          <span className="dw-dot start" />
          <div className="dw-bar">
            <div className="dw-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="dw-truck" style={{ left: `${progress}%` }}>
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 7h12v9H2z" />
              <path d="M14 10h4.5L21 13v3h-7v-6z" />
              <circle cx="6.5" cy="17.5" r="2" />
              <circle cx="17.5" cy="17.5" r="2" />
            </svg>
          </span>
          <span className="dw-dot end" />
        </div>
      )}
      {details.destinationDeadline && <div className={`deadline${view.late ? ' late' : ''}`}>{view.detail}</div>}
    </article>
  )
}

/**
 * Compact Vehicle Status summary card: fuel percentage & range, average consumption, and highest wear
 * (or active warning count). Clicking opens the full Vehicle Info app.
 */
export function VehicleWidget({ size = 'M' }: WidgetProps) {
  const text = useText()
  const w = text.markplay.vehicle
  const details = useCabin((state) => state.dashboardLayout.details)
  const t = useLive((state) => state.telemetry)
  const truck = useLive((state) => state.truck)
  const mph = useLive((state) => state.mph)

  if (!t) return null

  const fuelCap = Math.max(0, truck?.fuelCapacity ?? 0)
  const fuelPct = fuelCap > 0 ? Math.min(100, Math.round((Math.max(0, t.fuel) / fuelCap) * 100)) : null
  const fuelLow = Boolean(t.warningFuel) || (fuelPct !== null && fuelPct <= 15)

  const maxWearRatio = Math.max(
    t.wearEngine ?? 0,
    t.wearTransmission ?? 0,
    t.wearCabin ?? 0,
    t.wearChassis ?? 0,
    t.wearWheels ?? 0,
  )
  const maxWearPct = clampPercent(maxWearRatio)
  const maxWearTone = wearTone(maxWearRatio)

  const warnCount = [
    t.warningFuel,
    t.warningAdblue,
    t.warningAirPressure || t.warningAirEmergency,
    t.warningOilPressure,
    t.warningWaterTemp,
    t.warningBattery,
  ].filter(Boolean).length

  return (
    <article
      role="button"
      tabIndex={0}
      className="widget glass lg-system vehicle-widget clickable-widget"
      data-size={size}
      onClick={() => go({ type: 'openApp', app: 'vehicle' })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          go({ type: 'openApp', app: 'vehicle' })
        }
      }}
    >
      <div className="vw-head">
        <span className="vw-kicker">{w.widgetTitle}</span>
        {warnCount > 0 ? (
          <span className="vw-badge critical">▲ {w.widgetWarnings(warnCount)}</span>
        ) : (
          <span className={`vw-badge ${maxWearTone}`}>
            {w.widgetMaxWear} {maxWearPct}%
          </span>
        )}
      </div>
      <div className="vw-main">
        <span className={`vw-range${fuelLow ? ' warn' : ''}`}>
          {formatDistanceKm(t.fuelRange, mph, text.locale)}
        </span>
        {details.vehicleEconomy && (
          <span className="vw-econ">{formatFuelEconomy(t.fuelAvgConsumption ?? 0, mph, text.decimal)}</span>
        )}
      </div>
      {fuelPct !== null && details.vehicleFuelBar && (
        <div className="vw-fuel-bar">
          <div className={`vw-fuel-fill${fuelLow ? ' low' : ''}`} style={{ width: `${fuelPct}%` }} />
        </div>
      )}
    </article>
  )
}

/**
 * Weather summary card: nearest city, current weather condition and glyph. Clicking opens Weather.
 */
export function WeatherWidget({ size = 'S' }: WidgetProps) {
  const text = useText()
  const labels = useMapData()?.labels
  const details = useCabin((state) => state.dashboardLayout.details)
  const weather = useLive((state) => state.weather)
  const gameTime = useLive((state) => (state.telemetry ? cabClock(state.telemetry, state.clockShift) : 0))
  const place = useLive((state) => {
    const t = state.telemetry
    return t && labels ? nearestCity([t.x, t.z], labels) : null
  })
  const view = weather ? weatherView(weather, gameTime, place, text) : null
  if (!view) return null

  return (
    <article
      role="button"
      tabIndex={0}
      className="widget glass lg-system weather clickable-widget"
      data-size={size}
      aria-label={[view.place, view.condition].filter(Boolean).join(', ')}
      onClick={() => go({ type: 'openApp', app: 'weather' })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          go({ type: 'openApp', app: 'weather' })
        }
      }}
    >
      <div className="weather-text">
        {view.place && details.weatherLocation && <div className="place">{view.place}</div>}
        <div className="condition">{view.condition}</div>
      </div>
      <WeatherGlyph symbol={view.symbol} size={64} />
    </article>
  )
}

/**
 * Messages summary card: shows unread count and the latest in-game or IMAP message.
 * Clicking opens the Messages app.
 */
export function MessagesWidget({ size = 'S' }: WidgetProps) {
  const text = useText()
  const isZh = text.locale.toLowerCase().startsWith('zh')
  const details = useCabin((state) => state.dashboardLayout.details)
  const game = useMail((state) => state.game)
  const imap = useMail((state) => state.imap)
  const localRead = useMail((state) => state.localRead)
  const unread = countUnread(game, localRead) + countUnread(imap, localRead)
  const latest = latestMessage(game, imap, localRead)

  return (
    <article
      role="button"
      tabIndex={0}
      className="widget glass lg-system messages-widget clickable-widget"
      data-size={size}
      aria-label={text.apps.messages}
      onClick={() => go({ type: 'openApp', app: 'messages' })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          go({ type: 'openApp', app: 'messages' })
        }
      }}
    >
      <div className="mw-head">
        <span className="mw-kicker">{text.apps.messages}</span>
        {unread > 0 && <span className="mw-badge">{unread > 99 ? '99+' : unread}</span>}
      </div>
      {latest ? (
        <>
          <div className="mw-sender">{latest.sender}</div>
          {details.messagesPreview && <div className="mw-subject">{latest.subject}</div>}
          {details.messagesPreview && latest.preview && <div className="mw-preview">{latest.preview}</div>}
        </>
      ) : (
        <div className="mw-empty">{isZh ? '目前沒有新訊息' : 'No new messages'}</div>
      )}
    </article>
  )
}
