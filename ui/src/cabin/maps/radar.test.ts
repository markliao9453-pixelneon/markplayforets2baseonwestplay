// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import {
  DEFAULT_RADAR_CONFIG,
  forwardVector,
  radarAnnouncement,
  radarVolumeScale,
  sanitizeRadarConfig,
  scanForwardAlert,
  type MapHazard,
} from './radar'

describe('radar forward scanning', () => {
  it('computes ETS2/ATS forward vectors for cardinal headings', () => {
    const [nx, nz] = forwardVector(0)
    expect(nx).toBeCloseTo(0, 5)
    expect(nz).toBeCloseTo(-1, 5)
    const [ex, ez] = forwardVector(0.75)
    expect(ex).toBeCloseTo(1, 5)
    expect(ez).toBeCloseTo(0, 5)
  })

  it('detects approaching forward hazards and ignores opposite/behind/off-corridor ones', () => {
    const hazards: MapHazard[] = [
      { kind: 'camera', at: [10, -320] }, // 320m ahead north, 10m right -> matches
      { kind: 'toll', at: [0, 120] }, // behind truck -> ignored
      { kind: 'weigh', at: [120, -200] }, // 120m lateral offset -> ignored
    ]
    const alert = scanForwardAlert(
      hazards,
      { x: 0, z: 0, heading: 0, speedKmh: 88, limitKmh: 80 },
      DEFAULT_RADAR_CONFIG,
    )
    expect(alert).not.toBeNull()
    expect(alert?.kind).toBe('camera')
    expect(alert?.distanceMetres).toBe(320)
    expect(alert?.overspeed).toBe(true)
  })

  it('does not trigger standalone overspeed by default, and triggers only when overspeed option is enabled', () => {
    const defaultAlert = scanForwardAlert(
      [],
      { x: 0, z: 0, heading: 0, speedKmh: 92, limitKmh: 80 },
      { ...DEFAULT_RADAR_CONFIG, toleranceKmh: 5 },
    )
    expect(defaultAlert).toBeNull()

    const alert = scanForwardAlert(
      [],
      { x: 0, z: 0, heading: 0, speedKmh: 92, limitKmh: 80 },
      { ...DEFAULT_RADAR_CONFIG, overspeed: true, toleranceKmh: 5 },
    )
    expect(alert?.kind).toBe('overspeed')
    expect(alert?.overspeed).toBe(true)

    const within = scanForwardAlert(
      [],
      { x: 0, z: 0, heading: 0, speedKmh: 84, limitKmh: 80 },
      { ...DEFAULT_RADAR_CONFIG, overspeed: true, toleranceKmh: 5 },
    )
    expect(within).toBeNull()
  })

  it('sanitizes persisted config and formats multi-language announcements', () => {
    expect(sanitizeRadarConfig({ distanceMetres: 800, voiceEnabled: false }).voiceEnabled).toBe(false)
    expect(sanitizeRadarConfig({ mode: 'chime' }).voiceEnabled).toBe(false)
    expect(sanitizeRadarConfig({ mode: 'chime' }).chimeEnabled).toBe(true)
    expect(sanitizeRadarConfig({ distanceMetres: 9999 }).distanceMetres).toBe(500)
    expect(DEFAULT_RADAR_CONFIG.volume).toBe(80)
    expect(sanitizeRadarConfig({ enabled: true }).volume).toBe(80)
    expect(sanitizeRadarConfig({ volume: 0 }).volume).toBe(0)
    expect(sanitizeRadarConfig({ volume: -25 }).volume).toBe(0)
    expect(sanitizeRadarConfig({ volume: 150 }).volume).toBe(100)
    expect(sanitizeRadarConfig({ volume: 64.6 }).volume).toBe(65)
    expect(radarVolumeScale(0)).toBe(0)
    expect(radarVolumeScale(80)).toBeCloseTo(0.8, 5)
    expect(radarVolumeScale(100)).toBe(1)
    expect(radarVolumeScale(-10)).toBe(0)
    expect(radarVolumeScale(200)).toBe(1)
    expect(radarVolumeScale(Number.NaN)).toBeCloseTo(0.8, 5)
    const text = radarAnnouncement(
      { id: 'c', kind: 'camera', distanceMetres: 420, speedKmh: 80, limitKmh: 70, overspeed: true },
      'zh-Hant-TW',
      false,
    )
    expect(text).toContain('400')
    expect(text).toContain('70')
  })
})
