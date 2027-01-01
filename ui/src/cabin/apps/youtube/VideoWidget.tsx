import { useEffect, useRef, useState } from 'react'
import type { WidgetSize } from '../../dashboard/gridLayout'
import { resolveVideoWidgetLayout, toggleVideoFitMode, type VideoFitMode } from '../../dashboard/videoFit'
import { go } from '../../state/store'
import { useText } from '../../state/text'
import { FullScreenGlyph, NextGlyph, PauseGlyph, PlayGlyph, PreviousGlyph } from './glyphs'
import { OverVideo, VideoHole } from './VideoHole'
import { comingUp, command, nextVideo, play, positionNow, previousVideo, useYouTube } from './youtube'

/** How long the controls stay after the last press, ms. */
const CONTROLS_MS = 3000

function FitToggleGlyph({ cropped }: { cropped: boolean }) {
  // When cropped (cover): show arrows pointing inward (fit original aspect); when contained: outward (fill card).
  return cropped ? (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 14h6v6M20 10h-6V4M14 10l6-6M10 14l-6 6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  )
}

/**
 * The Dashboard's Now Playing while a YouTube video plays:
 * - Adapts its aspect ratio & layout to each widget size (`S`/`M`/`L`/`XL`) and container aspect ratio:
 *   on squarish `L` cards, places an uncropped 16:9 frame on top with title + direct playback controls below;
 *   on wide/compact cards (`S`/`M`/`XL`), auto-selects `contain` vs `cover` by container ratio.
 * - Includes a 1-tap fit/fill aspect toggle so the driver can switch between original ratio and full-bleed on any size.
 */
export function VideoWidget({ size = 'M' }: { size?: WidgetSize }) {
  const text = useText()
  const isZh = text.locale.toLowerCase().startsWith('zh')
  const current = useYouTube((store) => store.current)
  const playing = useYouTube((store) => store.state?.state === 1 && store.state.video === store.current?.video)
  const hasNext = useYouTube((store) => comingUp(store).length > 0)
  const [controls, setControls] = useState(false)
  const [touched, setTouched] = useState(0)
  const [fitMode, setFitMode] = useState<VideoFitMode>('auto')
  const [boxAspect, setBoxAspect] = useState<number | null>(null)
  const cardRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        const next = Math.round((rect.width / rect.height) * 100) / 100
        setBoxAspect((prev) => (prev === next ? prev : next))
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [size])

  const resolved = resolveVideoWidgetLayout(size, boxAspect, fitMode)
  const split = resolved.layout === 'split'
  const fitLabel = resolved.crop ? (isZh ? '原始比例' : 'Fit video') : isZh ? '滿版裁切' : 'Fill card'

  const touch = () => {
    setControls(true)
    setTouched((n) => n + 1)
  }
  useEffect(() => {
    if (!controls || !playing || split) return
    const timer = setTimeout(() => setControls(false), CONTROLS_MS)
    return () => clearTimeout(timer)
  }, [controls, playing, touched, split])

  const onPrevious = () => {
    touch()
    const before = previousVideo()
    if (positionNow() > 5 || !before) command({ action: 'seek', seconds: 0 })
    else play(before, false)
  }
  const onPlayPause = () => {
    touch()
    command({ action: playing ? 'pause' : 'play' })
  }
  const onNext = () => {
    touch()
    const next = nextVideo()
    if (next) play(next, false)
  }
  const onFullScreen = () => {
    useYouTube.setState({ returnToPlayer: true })
    go({ type: 'openApp', app: 'youtube' })
  }
  const onToggleFit = () => {
    touch()
    setFitMode(toggleVideoFitMode(resolved))
  }

  return (
    <article
      ref={cardRef}
      className={`widget now-playing yt-widget${split ? ' split' : ''}`}
      data-size={size}
      aria-label={current?.title}
    >
      <div className="yt-widget-stage">
        <VideoHole className="yt-widget-video" crop={resolved.crop} />
        <OverVideo>
          {split ? (
            <div
              className="yt-widget-over split-hit"
              onPointerDown={(event) => {
                if (event.target !== event.currentTarget) return
                onFullScreen()
              }}
            />
          ) : (
            <div
              className={controls ? 'yt-widget-over shown' : 'yt-widget-over'}
              onPointerDown={(event) => {
                // A press on the picture brings the controls up, or puts them away.
                if (event.target !== event.currentTarget) return
                if (controls) setControls(false)
                else touch()
              }}
            >
              {controls && current && (
                <>
                  <span className="yt-widget-title">{current.title}</span>
                  <div className="yt-widget-controls">
                    <button type="button" aria-label={text.previous} onClick={onPrevious}>
                      <PreviousGlyph />
                    </button>
                    <button type="button" className="main" aria-label={playing ? text.pause : text.play} onClick={onPlayPause}>
                      {playing ? <PauseGlyph /> : <PlayGlyph />}
                    </button>
                    <button type="button" aria-label={text.next} disabled={!hasNext} onClick={onNext}>
                      <NextGlyph />
                    </button>
                  </div>
                  <div className="yt-widget-top-actions">
                    <button type="button" className="yt-widget-fit" aria-label={fitLabel} onClick={onToggleFit}>
                      <FitToggleGlyph cropped={resolved.crop} />
                    </button>
                    <button type="button" className="yt-widget-full" aria-label={text.youtube.fullScreen} onClick={onFullScreen}>
                      <FullScreenGlyph />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </OverVideo>
      </div>
      {split && current && (
        <div className="yt-widget-bar">
          <div className="yt-widget-bar-meta">
            <span className="yt-widget-bar-title">{current.title}</span>
            {current.channel && <span className="yt-widget-bar-sub">{current.channel}</span>}
          </div>
          <div className="yt-widget-bar-controls">
            <button type="button" aria-label={text.previous} onClick={onPrevious}>
              <PreviousGlyph />
            </button>
            <button type="button" className="main" aria-label={playing ? text.pause : text.play} onClick={onPlayPause}>
              {playing ? <PauseGlyph /> : <PlayGlyph />}
            </button>
            <button type="button" aria-label={text.next} disabled={!hasNext} onClick={onNext}>
              <NextGlyph />
            </button>
            <button type="button" aria-label={fitLabel} onClick={onToggleFit}>
              <FitToggleGlyph cropped={resolved.crop} />
            </button>
            <button type="button" aria-label={text.youtube.fullScreen} onClick={onFullScreen}>
              <FullScreenGlyph />
            </button>
          </div>
        </div>
      )}
    </article>
  )
}
