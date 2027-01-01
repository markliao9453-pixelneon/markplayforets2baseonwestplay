// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../state/text'
import { useCabin, useLive } from '../state/store'
import { useMapData } from './mapData'
import {
  alertLabel,
  radarAnnouncement,
  radarStrings,
  scanForwardAlert,
  type ActiveAlert,
  type MapHazard,
} from './radar'
import { playApproach, playClear, playOverspeed, playVoiceAlert, stopRadarAudio } from './radarAudio'
import './radar.css'

const hazardsCache = new Map<string, Promise<MapHazard[]>>()

function loadHazards(url: string): Promise<MapHazard[]> {
  let cached = hazardsCache.get(url)
  if (!cached) {
    cached = fetch(url, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => (Array.isArray(data) ? (data as MapHazard[]) : []))
      .catch(() => [])
    hazardsCache.set(url, cached)
  }
  return cached
}

function AlertIcon({ kind }: { kind: ActiveAlert['kind'] }) {
  switch (kind) {
    case 'camera':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3.2" />
        </svg>
      )
    case 'weigh':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3v17" />
          <path d="M5 7h14" />
          <path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z" />
          <path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z" />
          <path d="M8 20h8" />
        </svg>
      )
    case 'toll':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="11" width="6" height="9" rx="1" />
          <path d="M9 14l12-4" />
          <path d="M3 20h18" />
        </svg>
      )
    case 'border':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 21V4" />
          <path d="M4 5h14l-2.5 4L18 13H4" />
        </svg>
      )
    case 'overspeed':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M10.3 3.8L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0z" />
          <path d="M12 9v4" />
          <circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )
  }
}

const RADAR_SCAN_INTERVAL_MS = 120

function sameAlert(a: ActiveAlert | null, b: ActiveAlert | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return (
    a.id === b.id &&
    a.kind === b.kind &&
    a.distanceMetres === b.distanceMetres &&
    a.speedKmh === b.speedKmh &&
    a.limitKmh === b.limitKmh &&
    a.overspeed === b.overspeed
  )
}

/**
 * Floating road & speed-alert warning banner (speed cameras, weigh stations, toll gates, borders, overspeed)
 * rendered inside the cabin shell so alerts remain visible across Maps, Dashboard, and media apps.
 */
export function RadarBanner() {
  const map = useMapData()
  const radar = useCabin((s) => s.radar)
  const truckScreen = useCabin((s) => s.truckScreen)
  const route = useCabin((s) => s.navigation.route)
  const imperial = useLive((s) => s.mph)
  const cameraOutside = useLive((s) => s.cameraOutside)
  const gameShown = useLive((s) => s.gameShown)
  const audioMuted = cameraOutside || !gameShown
  const lang = useLanguage()
  const [hazards, setHazards] = useState<MapHazard[]>([])
  const [alert, setAlert] = useState<ActiveAlert | null>(null)

  useEffect(() => {
    const url = map?.hazards
    if (!url) {
      setHazards([])
      return
    }
    let active = true
    void loadHazards(url).then((list) => {
      if (active) setHazards(list)
    })
    return () => {
      active = false
    }
  }, [map?.hazards])

  useEffect(() => {
    if (truckScreen || !radar.enabled) {
      setAlert(null)
      return
    }
    let lastScanAt = -Infinity
    const evaluate = (telemetry: ReturnType<typeof useLive.getState>['telemetry'], force: boolean) => {
      const now = performance.now()
      if (!force && now - lastScanAt < RADAR_SCAN_INTERVAL_MS) return
      lastScanAt = now
      const next = telemetry
        ? scanForwardAlert(
            hazards,
            {
              x: telemetry.x,
              z: telemetry.z,
              heading: telemetry.heading,
              speedKmh: telemetry.speed * 3.6,
              limitKmh: telemetry.navigationSpeedLimit > 0 ? telemetry.navigationSpeedLimit * 3.6 : 0,
              paused: telemetry.paused,
            },
            radar,
          )
        : null
      setAlert((prev) => (sameAlert(prev, next) ? prev : next))
    }
    evaluate(useLive.getState().telemetry, true)
    return useLive.subscribe((state, previous) => {
      if (state.telemetry === previous.telemetry) return
      const urgent =
        Boolean(state.telemetry) !== Boolean(previous.telemetry) ||
        state.telemetry?.paused !== previous.telemetry?.paused
      evaluate(state.telemetry, urgent)
    })
  }, [hazards, radar, truckScreen])

  const lastId = useRef<string | null>(null)
  const lastBeepAt = useRef<number>(0)

  useEffect(() => {
    if (audioMuted) {
      stopRadarAudio()
      lastId.current = null
      return
    }
    const prev = lastId.current
    const curr = alert?.id ?? null

    if (prev && prev !== 'overspeed' && prev !== curr) {
      if (radar.chimeEnabled) playClear(radar.customVoicePack, radar.volume)
    }

    if (alert && curr !== prev) {
      lastId.current = curr
      if (radar.chimeEnabled) {
        if (alert.overspeed) {
          playOverspeed(radar.customVoicePack, radar.volume)
          lastBeepAt.current = Date.now()
        } else {
          playApproach(radar.customVoicePack, radar.volume)
        }
      }
      if (radar.voiceEnabled) {
        playVoiceAlert(
          alert.kind,
          radarAnnouncement(alert, lang, imperial),
          radarStrings(lang).speechLang,
          radar.customVoicePack,
          radar.volume,
        )
      }
      return
    }

    if (!alert) {
      lastId.current = null
      return
    }

    if (alert.overspeed && radar.chimeEnabled && alert.kind !== 'overspeed') {
      const now = Date.now()
      const cadence = Math.max(900, Math.min(2400, alert.distanceMetres * 4))
      if (now - lastBeepAt.current >= cadence) {
        lastBeepAt.current = now
        playOverspeed(radar.customVoicePack, radar.volume)
      }
    }
  }, [alert, audioMuted, lang, imperial, radar.chimeEnabled, radar.voiceEnabled, radar.customVoicePack, radar.volume])

  if (!alert) return null

  const speedDisplay = imperial ? Math.round(alert.speedKmh * 0.621371) : alert.speedKmh
  const limitDisplay = imperial ? Math.round(alert.limitKmh * 0.621371) : alert.limitKmh
  const unit = imperial ? 'mph' : 'km/h'
  const distDisplay =
    alert.distanceMetres > 0
      ? imperial
        ? `${Math.round(alert.distanceMetres * 3.28084)} ft`
        : `${alert.distanceMetres} m`
      : null

  // Keep clear of turn-by-turn guidance:
  // - Dashboard places `<GuidanceCard variant="overlay" />` in the map's top-right -> anchor radar banner top-left.
  // - Fullscreen Maps places `<GuidanceCard variant="banner" />` & search top-left -> anchor radar banner top-right.
  // - Other apps have no map guidance -> keep centered at the top edge.
  const alignClass =
    route.kind === 'dashboard'
      ? ' radar-banner-left'
      : route.kind === 'app' && route.app === 'maps'
        ? ' radar-banner-right'
        : ''

  return (
    <div
      className={`${alert.overspeed ? 'radar-banner radar-banner-over' : 'radar-banner'}${alignClass}`}
      role="status"
      aria-live="polite"
    >
      <div className={`radar-banner-badge radar-kind-${alert.kind}`} aria-hidden>
        <AlertIcon kind={alert.kind} />
      </div>
      <div className="radar-banner-body">
        <div className="radar-banner-title">{alertLabel(alert.kind, lang)}</div>
        <div className="radar-banner-sub">
          {distDisplay && <span className="radar-banner-dist">{distDisplay}</span>}
          <span className="radar-banner-speed">
            {speedDisplay} {unit}
          </span>
        </div>
      </div>
      {limitDisplay > 0 && (
        <div className="radar-banner-limit" aria-label={`Limit ${limitDisplay}`}>
          {limitDisplay}
        </div>
      )}
    </div>
  )
}
