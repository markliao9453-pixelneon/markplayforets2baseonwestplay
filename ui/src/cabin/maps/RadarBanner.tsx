import { useEffect, useMemo, useRef, useState } from 'react'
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
import { playApproachChime, playClearChime, playOverspeedBeep, speakRadar } from './radarAudio'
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

function kindEmoji(kind: ActiveAlert['kind']): string {
  switch (kind) {
    case 'camera':
      return '📸'
    case 'weigh':
      return '⚖️'
    case 'toll':
      return '🛣️'
    case 'border':
      return '🛂'
    case 'overspeed':
      return '⚠️'
  }
}

/**
 * Floating Aegis-style road warning banner (speed cameras, weigh stations, toll gates, borders, overspeed)
 * rendered inside the cabin shell so alerts remain visible across Maps, Dashboard, and media apps.
 */
export function RadarBanner() {
  const map = useMapData()
  const radar = useCabin((s) => s.radar)
  const truckScreen = useCabin((s) => s.truckScreen)
  const telemetry = useLive((s) => s.telemetry)
  const imperial = useLive((s) => s.mph)
  const lang = useLanguage()
  const [hazards, setHazards] = useState<MapHazard[]>([])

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

  const alert = useMemo(() => {
    if (!telemetry || truckScreen) return null
    return scanForwardAlert(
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
  }, [hazards, telemetry, radar, truckScreen])

  const lastId = useRef<string | null>(null)
  const lastBeepAt = useRef<number>(0)

  useEffect(() => {
    const prev = lastId.current
    const curr = alert?.id ?? null

    if (prev && prev !== 'overspeed' && prev !== curr) {
      if (radar.mode !== 'visual') playClearChime()
    }

    if (alert && curr !== prev) {
      lastId.current = curr
      if (radar.mode !== 'visual') {
        if (alert.overspeed) {
          playOverspeedBeep()
          lastBeepAt.current = Date.now()
        } else {
          playApproachChime()
        }
      }
      if (radar.mode === 'voice') {
        speakRadar(radarAnnouncement(alert, lang, imperial), radarStrings(lang).speechLang)
      }
      return
    }

    if (!alert) {
      lastId.current = null
      return
    }

    if (alert.overspeed && radar.mode !== 'visual') {
      const now = Date.now()
      const cadence = alert.kind === 'overspeed' ? 3500 : Math.max(900, Math.min(2400, alert.distanceMetres * 4))
      if (now - lastBeepAt.current >= cadence) {
        lastBeepAt.current = now
        playOverspeedBeep()
      }
    }
  }, [alert, lang, imperial, radar.mode])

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

  return (
    <div
      className={alert.overspeed ? 'radar-banner radar-banner-over' : 'radar-banner'}
      role="status"
      aria-live="polite"
    >
      <span className="radar-banner-icon" aria-hidden>
        {kindEmoji(alert.kind)}
      </span>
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
