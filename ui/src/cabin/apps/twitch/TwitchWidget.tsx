// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { WidgetSize } from '../../dashboard/gridLayout'
import { resolveVideoWidgetLayout, toggleVideoFitMode, type VideoFitMode } from '../../dashboard/videoFit'
import { whenTransitionEnds } from '../../state/launch'
import { go, useCabin } from '../../state/store'
import { useText } from '../../state/text'
import { FullScreenGlyph, PauseGlyph, PlayGlyph } from '../youtube/glyphs'
import { command, reopenPlayer, toggleMute, togglePlayPause, useTwitch } from './twitch'

const GROW_MS = 900
const CONTROLS_MS = 3000

function FitToggleGlyph({ cropped }: { cropped: boolean }) {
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

function MuteGlyph({ muted }: { muted: boolean }) {
  return muted ? (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M22 9l-6 6M16 9l6 6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  )
}

function followTwitchHole(place: () => void, element: HTMLElement): () => void {
  place()
  const area = document.querySelector('.carplay')
  const observer = new ResizeObserver(place)
  if (area) observer.observe(area)
  observer.observe(element)
  window.addEventListener('resize', place)
  return () => {
    observer.disconnect()
    window.removeEventListener('resize', place)
  }
}

function TwitchHole({ className, crop = false }: { className: string; crop?: boolean }) {
  const thumbnail = useTwitch((store) => store.current?.thumbnail ?? null)
  const handedOver = useCabin((state) => state.truckScreen)
  const open = useTwitch((store) => store.open)
  const frame = useRef<HTMLSpanElement>(null)
  const returning = useRef(false)

  useEffect(() => {
    const element = frame.current
    if (!element || open) return
    if (handedOver) {
      returning.current = true
      return
    }
    const slot = element.closest('.screen-slot')
    const moving = () => Boolean(slot && (slot.classList.contains('entering') || slot.classList.contains('leaving')))
    const board = element.closest('.dashboard')
    const away = () => Boolean(board?.classList.contains('map-wide') || board?.classList.contains('map-grown'))

    const place = () => {
      const area = document.querySelector('.carplay')?.getBoundingClientRect()
      const box = element.getBoundingClientRect()
      if (!area || box.width === 0 || box.height === 0) return
      const zoom = element.offsetWidth > 0 ? box.width / element.offsetWidth : 1
      const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) * zoom
      useTwitch.setState({
        hole: { x: box.left - area.left, y: box.top - area.top, width: box.width, height: box.height, radius },
      })
      const scale = window.devicePixelRatio || 1
      command({
        action: 'show',
        x: Math.round(box.left * scale),
        y: Math.round(box.top * scale),
        width: Math.round(box.width * scale),
        height: Math.round(box.height * scale),
        crop,
      })
    }

    let following: (() => void) | null = null
    let settling: ReturnType<typeof setTimeout>[] = []
    let gone = false

    const follow = () => {
      if (gone || following || moving() || away()) return
      following = followTwitchHole(place, element)
      settling = [120, 350, 700].map((ms) => setTimeout(place, ms))
    }

    const unfollow = () => {
      if (!following) return
      following()
      following = null
      settling.forEach(clearTimeout)
      settling = []
      useTwitch.setState({ hole: null })
      command({ action: 'hide' })
    }

    const stopped = slot ? new MutationObserver(follow) : null
    if (slot) stopped?.observe(slot, { attributes: true, attributeFilter: ['class'] })
    const column = board ? new MutationObserver(() => (away() ? unfollow() : follow())) : null
    if (board) column?.observe(board, { attributes: true, attributeFilter: ['class'] })

    const area = document.querySelector('.carplay')
    let grown: ReturnType<typeof setTimeout> | undefined
    const grew = (event: Event) => {
      if (event.target !== area || (event as TransitionEvent).propertyName !== 'transform') return
      area?.removeEventListener('transitionend', grew)
      clearTimeout(grown)
      follow()
    }

    if (returning.current && area) {
      returning.current = false
      area.addEventListener('transitionend', grew)
      grown = setTimeout(() => {
        area.removeEventListener('transitionend', grew)
        follow()
      }, GROW_MS)
    } else {
      returning.current = false
      whenTransitionEnds(follow)
    }

    return () => {
      gone = true
      stopped?.disconnect()
      column?.disconnect()
      area?.removeEventListener('transitionend', grew)
      clearTimeout(grown)
      settling.forEach(clearTimeout)
      if (!following) return
      following()
      useTwitch.setState({ hole: null })
      if (!useTwitch.getState().open) {
        command({ action: 'hide' })
      }
    }
  }, [crop, handedOver, open])

  return (
    <span ref={frame} className={className}>
      {thumbnail && <img src={thumbnail} alt="" />}
    </span>
  )
}

function OverTwitchVideo({ children }: { children: ReactNode }) {
  const hole = useTwitch((store) => store.hole)
  const layer = hole ? document.getElementById('video-over') : null
  if (!layer || !hole) return null
  return createPortal(
    <div
      className="over-video"
      style={{ left: hole.x, top: hole.y, width: hole.width, height: hole.height, borderRadius: hole.radius }}
    >
      <div
        className="over-video-content"
        style={{
          width: `calc(${hole.width}px / var(--ui-scale, 1))`,
          height: `calc(${hole.height}px / var(--ui-scale, 1))`,
        }}
      >
        {children}
      </div>
    </div>,
    layer,
  )
}

/**
 * Dashboard Now Playing widget for an active Twitch live stream.
 * Mirrors YouTube's Plan A adaptive aspect-ratio layout (`L` split 16:9 + bottom controls, auto contain/cover
 * by container ratio on `S`/`M`/`XL`, plus 1-tap fit/fill toggle and fullscreen return).
 */
export function TwitchWidget({ size = 'M' }: { size?: WidgetSize }) {
  const text = useText()
  const w = text.markplay.twitch
  const isZh = text.locale.toLowerCase().startsWith('zh')
  const current = useTwitch((store) => store.current)
  const state = useTwitch((store) => store.state)
  const muted = useTwitch((store) => store.muted)
  const playing = state ? state.playing || state.buffering : false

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

  if (!current) return null

  const onPlayPause = () => {
    touch()
    togglePlayPause()
  }
  const onMute = () => {
    touch()
    toggleMute()
  }
  const onToggleFit = () => {
    touch()
    setFitMode(toggleVideoFitMode(resolved))
  }
  const onFullScreen = () => {
    reopenPlayer(false)
    go({ type: 'openApp', app: 'twitch' })
  }

  return (
    <article
      ref={cardRef}
      className={`widget now-playing yt-widget tw-widget${split ? ' split' : ''}`}
      data-size={size}
      aria-label={current.title || current.name}
    >
      <div className="yt-widget-stage">
        <TwitchHole className="yt-widget-video" crop={resolved.crop} />
        <OverTwitchVideo>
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
                if (event.target !== event.currentTarget) return
                if (controls) setControls(false)
                else touch()
              }}
            >
              {controls && (
                <>
                  <span className="yt-widget-title">
                    <span className="tw-widget-live">{w.liveBadge}</span>
                    {current.name}
                  </span>
                  <div className="yt-widget-controls">
                    <button type="button" aria-label={muted ? w.unmute : w.mute} onClick={onMute}>
                      <MuteGlyph muted={muted} />
                    </button>
                    <button type="button" className="main" aria-label={playing ? w.pause : w.play} onClick={onPlayPause}>
                      {playing ? <PauseGlyph /> : <PlayGlyph />}
                    </button>
                    <button type="button" aria-label={text.youtube.fullScreen} onClick={onFullScreen}>
                      <FullScreenGlyph />
                    </button>
                  </div>
                  <div className="yt-widget-top-actions">
                    <button type="button" className="yt-widget-fit" aria-label={fitLabel} onClick={onToggleFit}>
                      <FitToggleGlyph cropped={resolved.crop} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </OverTwitchVideo>
      </div>
      {split && (
        <div className="yt-widget-bar">
          <div className="yt-widget-bar-meta">
            <span className="yt-widget-bar-title">
              <span className="tw-widget-live">{w.liveBadge}</span>
              {current.name}
            </span>
            {current.title && <span className="yt-widget-bar-sub">{current.title}</span>}
          </div>
          <div className="yt-widget-bar-controls">
            <button type="button" aria-label={muted ? w.unmute : w.mute} onClick={onMute}>
              <MuteGlyph muted={muted} />
            </button>
            <button type="button" className="main" aria-label={playing ? w.pause : w.play} onClick={onPlayPause}>
              {playing ? <PauseGlyph /> : <PlayGlyph />}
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
