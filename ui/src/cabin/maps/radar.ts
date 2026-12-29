// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { bearingOf } from './camera'

export type HazardKind = 'camera' | 'weigh' | 'toll' | 'border'
export type AlertKind = HazardKind | 'overspeed'

export interface MapHazard {
  kind: HazardKind
  /** World coordinates `[x, z]` in metres (x east, z south). */
  at: [number, number]
}

export interface RadarConfig {
  /** Master on/off toggle for the entire speed-alert system. */
  enabled: boolean
  /** Spoken voice announcements on/off (TTS or custom voice pack). */
  voiceEnabled: boolean
  /** Synthesized or custom alert chimes on/off. */
  chimeEnabled: boolean
  /** Prefer audio files placed in `Documents\WestPlay\voices\` when present. */
  customVoicePack: boolean
  camera: boolean
  weigh: boolean
  toll: boolean
  border: boolean
  overspeed: boolean
  distanceMetres: 300 | 500 | 800
  toleranceKmh: 0 | 5 | 10
  /** Master volume percentage for speed-alert chimes and voice announcements (`0`..`100`, default `80`). */
  volume: number
}

export const DEFAULT_RADAR_CONFIG: RadarConfig = {
  enabled: true,
  voiceEnabled: true,
  chimeEnabled: true,
  customVoicePack: true,
  camera: true,
  weigh: true,
  toll: true,
  border: true,
  overspeed: false,
  distanceMetres: 500,
  toleranceKmh: 5,
  volume: 80,
}

/** Clamps a speed-alert volume percentage (`0`..`100`) and converts it to an outer gain multiplier (`0`..`1`). */
export function radarVolumeScale(volume: number): number {
  if (!Number.isFinite(volume)) return DEFAULT_RADAR_CONFIG.volume / 100
  return Math.max(0, Math.min(100, Math.round(volume))) / 100
}

export interface RadarTelemetry {
  x: number
  z: number
  heading: number
  /** Speed in km/h (positive forward). */
  speedKmh: number
  /** Road speed limit in km/h (`0` when unknown). */
  limitKmh: number
  paused?: boolean
}

export interface ActiveAlert {
  id: string
  kind: AlertKind
  distanceMetres: number
  speedKmh: number
  limitKmh: number
  overspeed: boolean
}

/** Max lateral offset from our heading corridor (metres) to trigger a forward hazard alert. */
const CORRIDOR_HALF_WIDTH = 45
/** Keep alert active briefly until 15 m past the point, then trigger release chime. */
const PASS_BEHIND = -15

/**
 * Forward unit vector `[fx, fz]` in ETS2/ATS world space (x east, z south) from SDK heading (turns 0..1).
 */
export function forwardVector(heading: number): [number, number] {
  const rad = (bearingOf(heading) * Math.PI) / 180
  return [Math.sin(rad), -Math.cos(rad)]
}

/**
 * Scans `hazards` ahead of the truck along its current heading corridor and returns the highest-priority
 * active road warning, or a live overspeed alert if exceeding the road speed limit + tolerance.
 */
export function scanForwardAlert(
  hazards: readonly MapHazard[],
  telemetry: RadarTelemetry | null,
  config: RadarConfig,
): ActiveAlert | null {
  if (!config.enabled || !telemetry || telemetry.paused) return null
  const speedKmh = Math.abs(telemetry.speedKmh)
  const limitKmh = telemetry.limitKmh > 0 ? telemetry.limitKmh : 0
  const isOver = limitKmh > 0 && speedKmh > limitKmh + config.toleranceKmh

  const [fx, fz] = forwardVector(telemetry.heading)
  let best: { hazard: MapHazard; along: number } | null = null

  if (speedKmh >= 5) {
    for (const h of hazards) {
      if (!kindEnabled(h.kind, config)) continue
      const dx = h.at[0] - telemetry.x
      const dz = h.at[1] - telemetry.z
      const along = dx * fx + dz * fz
      if (along < PASS_BEHIND || along > config.distanceMetres) continue
      const across = Math.abs(dx * -fz + dz * fx)
      if (across > CORRIDOR_HALF_WIDTH) continue
      if (!best || along < best.along) {
        best = { hazard: h, along }
      }
    }
  }

  if (best) {
    const { hazard, along } = best
    const id = `${hazard.kind}:${Math.round(hazard.at[0])},${Math.round(hazard.at[1])}`
    return {
      id,
      kind: hazard.kind,
      distanceMetres: Math.max(0, Math.round(along)),
      speedKmh: Math.round(speedKmh),
      limitKmh: Math.round(limitKmh),
      overspeed: isOver,
    }
  }

  if (config.overspeed && isOver && speedKmh >= 20) {
    return {
      id: 'overspeed',
      kind: 'overspeed',
      distanceMetres: 0,
      speedKmh: Math.round(speedKmh),
      limitKmh: Math.round(limitKmh),
      overspeed: true,
    }
  }

  return null
}

function kindEnabled(kind: HazardKind, config: RadarConfig): boolean {
  switch (kind) {
    case 'camera':
      return config.camera
    case 'weigh':
      return config.weigh
    case 'toll':
      return config.toll
    case 'border':
      return config.border
  }
}

export function sanitizeRadarConfig(raw: unknown): RadarConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_RADAR_CONFIG }
  const r = raw as Record<string, unknown>
  const dist = r.distanceMetres === 300 || r.distanceMetres === 500 || r.distanceMetres === 800 ? r.distanceMetres : 500
  const tol = r.toleranceKmh === 0 || r.toleranceKmh === 5 || r.toleranceKmh === 10 ? r.toleranceKmh : 5
  const rawVolume =
    typeof r.volume === 'number' && Number.isFinite(r.volume) ? Math.round(r.volume) : DEFAULT_RADAR_CONFIG.volume
  const volume = Math.max(0, Math.min(100, rawVolume))
  // Backward compatibility with early `mode: 'voice' | 'chime' | 'visual'`.
  const legacyMode = r.mode
  const defaultVoice = legacyMode === 'chime' || legacyMode === 'visual' ? false : DEFAULT_RADAR_CONFIG.voiceEnabled
  const defaultChime = legacyMode === 'visual' ? false : DEFAULT_RADAR_CONFIG.chimeEnabled
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : DEFAULT_RADAR_CONFIG.enabled,
    voiceEnabled: typeof r.voiceEnabled === 'boolean' ? r.voiceEnabled : defaultVoice,
    chimeEnabled: typeof r.chimeEnabled === 'boolean' ? r.chimeEnabled : defaultChime,
    customVoicePack:
      typeof r.customVoicePack === 'boolean' ? r.customVoicePack : DEFAULT_RADAR_CONFIG.customVoicePack,
    camera: typeof r.camera === 'boolean' ? r.camera : DEFAULT_RADAR_CONFIG.camera,
    weigh: typeof r.weigh === 'boolean' ? r.weigh : DEFAULT_RADAR_CONFIG.weigh,
    toll: typeof r.toll === 'boolean' ? r.toll : DEFAULT_RADAR_CONFIG.toll,
    border: typeof r.border === 'boolean' ? r.border : DEFAULT_RADAR_CONFIG.border,
    overspeed: typeof r.overspeed === 'boolean' ? r.overspeed : DEFAULT_RADAR_CONFIG.overspeed,
    distanceMetres: dist,
    toleranceKmh: tol,
    volume,
  }
}

export interface RadarStrings {
  section: string
  enable: string
  enableFooter: string
  voiceEnabled: string
  chimeEnabled: string
  customVoicePack: string
  customVoiceFooter: string
  volume: string
  testButton: string
  testStatus: string
  camera: string
  weigh: string
  toll: string
  border: string
  overspeed: string
  distance: string
  tolerance: string
  speechLang: string
}

export function radarStrings(locale: string): RadarStrings {
  const lower = locale.toLowerCase()
  if (lower.startsWith('zh-hant') || lower.startsWith('zh-tw') || lower.startsWith('zh_tw')) {
    return {
      section: '測速系統',
      enable: '啟用測速系統',
      enableFooter: '行駛時自動掃描前方固定測速照相、地磅站、收費站、邊境檢查與即時超速，單位自動跟隨遊戲設定。',
      voiceEnabled: '語音播報',
      chimeEnabled: '警示音效',
      customVoicePack: '優先使用自訂語音包',
      customVoiceFooter:
        '將 camera.mp3、weigh.mp3、toll.mp3、border.mp3、overspeed.mp3（或 .wav/.ogg）放入 Documents\\WestPlay\\voices\\ 即可套用，未放入項目自動使用系統語音。',
      volume: '測速音量',
      testButton: '試聽測速語音與警示音',
      testStatus: '已播放測試提示',
      camera: '固定測速照相',
      weigh: '地磅站',
      toll: '收費站',
      border: '邊境檢查站',
      overspeed: '即時超速提醒',
      distance: '預警距離',
      tolerance: '超速容許值',
      speechLang: 'zh-TW',
    }
  }
  if (lower.startsWith('zh')) {
    return {
      section: '测速系统',
      enable: '启用测速系统',
      enableFooter: '行驶时自动扫描前方固定测速照相、地磅站、收费站、边境检查与实时超速，单位自动跟随游戏设置。',
      voiceEnabled: '语音播报',
      chimeEnabled: '警示音效',
      customVoicePack: '优先使用自定义语音包',
      customVoiceFooter:
        '将 camera.mp3、weigh.mp3、toll.mp3、border.mp3、overspeed.mp3（或 .wav/.ogg）放入 Documents\\WestPlay\\voices\\ 即可生效，未放入项目自动使用系统语音。',
      volume: '测速音量',
      testButton: '试听测速语音与警示音',
      testStatus: '已播放测试提示',
      camera: '固定测速照相',
      weigh: '地磅站',
      toll: '收费站',
      border: '边境检查站',
      overspeed: '实时超速提醒',
      distance: '预警距离',
      tolerance: '超速容许值',
      speechLang: 'zh-CN',
    }
  }
  if (lower.startsWith('ja')) {
    return {
      section: 'オービス・速度警報システム',
      enable: '速度警報システムを有効にする',
      enableFooter: '前方の固定式オービス・計量所・料金所・国境検問および速度超過を自動通知します（単位はゲーム設定に連動）。',
      voiceEnabled: '音声案内',
      chimeEnabled: '警報音',
      customVoicePack: 'カスタム音声パックを優先',
      customVoiceFooter:
        'Documents\\WestPlay\\voices\\ に camera.mp3 等（.wav/.ogg 可）を配置すると優先再生され、未配置項目はシステム音声にフォールバックします。',
      volume: '警報音量',
      testButton: '音声・警報音をテスト再生',
      testStatus: 'テスト再生中',
      camera: '固定式オービス',
      weigh: '計量所',
      toll: '料金所',
      border: '国境検問所',
      overspeed: '速度超過警告',
      distance: '警報距離',
      tolerance: '許容超過速度',
      speechLang: 'ja-JP',
    }
  }
  return {
    section: 'Speed Alert System',
    enable: 'Enable Speed Alert System',
    enableFooter:
      'Scans ahead for fixed speed cameras, weigh stations, toll gates, border crossings, and overspeed (units follow game settings).',
    voiceEnabled: 'Voice Announcements',
    chimeEnabled: 'Warning Chimes',
    customVoicePack: 'Use Custom Voice Pack',
    customVoiceFooter:
      'Place camera.mp3, weigh.mp3, toll.mp3, border.mp3, or overspeed.mp3 (.wav/.ogg) in Documents\\WestPlay\\voices\\ to override built-in TTS.',
    volume: 'Alert Volume',
    testButton: 'Test Alert Sound & Voice',
    testStatus: 'Test alert played',
    camera: 'Speed Camera',
    weigh: 'Weigh Station',
    toll: 'Toll Gate',
    border: 'Border Crossing',
    overspeed: 'Overspeed Alert',
    distance: 'Alert Distance',
    tolerance: 'Overspeed Tolerance',
    speechLang: 'en-US',
  }
}

export function alertLabel(kind: AlertKind, locale: string): string {
  const s = radarStrings(locale)
  switch (kind) {
    case 'camera':
      return s.camera
    case 'weigh':
      return s.weigh
    case 'toll':
      return s.toll
    case 'border':
      return s.border
    case 'overspeed':
      return s.overspeed
  }
}

export function radarAnnouncement(alert: ActiveAlert, locale: string, imperial: boolean): string {
  const lower = locale.toLowerCase()
  const distText = imperial
    ? `${Math.max(100, Math.round((alert.distanceMetres * 3.28084) / 100) * 100)}`
    : `${Math.max(50, Math.round(alert.distanceMetres / 50) * 50)}`
  const limitVal = imperial ? Math.round(alert.limitKmh * 0.621371) : alert.limitKmh
  const label = alertLabel(alert.kind, locale)

  if (alert.kind === 'overspeed') {
    if (lower.startsWith('zh-hant') || lower.startsWith('zh-tw') || lower.startsWith('zh_tw')) {
      return `已超速，路段限速 ${limitVal}`
    }
    if (lower.startsWith('zh')) {
      return `已超速，路段限速 ${limitVal}`
    }
    if (lower.startsWith('ja')) {
      return `速度超過です。制限速度 ${limitVal}`
    }
    return `Over speed limit, limit ${limitVal}`
  }

  if (lower.startsWith('zh-hant') || lower.startsWith('zh-tw') || lower.startsWith('zh_tw')) {
    const unit = imperial ? '英尺' : '公尺'
    const limitPart = limitVal > 0 ? `，限速 ${limitVal}` : ''
    return `前方 ${distText} ${unit}有${label}${limitPart}`
  }
  if (lower.startsWith('zh')) {
    const unit = imperial ? '英尺' : '米'
    const limitPart = limitVal > 0 ? `，限速 ${limitVal}` : ''
    return `前方 ${distText} ${unit}有${label}${limitPart}`
  }
  if (lower.startsWith('ja')) {
    const unit = imperial ? 'フィート' : 'メートル'
    const limitPart = limitVal > 0 ? `、制限速度 ${limitVal}` : ''
    return `${distText}${unit}先、${label}があります${limitPart}`
  }
  const unit = imperial ? 'feet' : 'metres'
  const limitPart = limitVal > 0 ? `, speed limit ${limitVal}` : ''
  return `${label} in ${distText} ${unit}${limitPart}`
}
