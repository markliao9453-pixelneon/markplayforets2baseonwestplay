// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { isInHost } from '../../shared/host'
import { DEFAULT_RADAR_CONFIG, radarAnnouncement, radarStrings, radarVolumeScale, type AlertKind } from './radar'

/**
 * Road-alert audio engine: supports optional custom voice packs in `Documents\WestPlay\voices\`
 * (`https://westplay.voices/<name>.{mp3,wav,ogg}` in cabin WebView2, or
 * `http://westplay-voices.localhost/<name>.{mp3,wav,ogg}` in the Tauri companion window)
 * with seamless fallback to Web Audio synthesized chimes and Web Speech API multi-language announcements.
 */

const CABIN_VOICES_HOST = 'https://westplay.voices'
const COMPANION_VOICES_HOST = 'http://westplay-voices.localhost'
const EXTENSIONS = ['mp3', 'wav', 'ogg'] as const

export type VoiceSlot = 'camera' | 'weigh' | 'toll' | 'border' | 'overspeed' | 'approach' | 'beep' | 'clear'

let ctx: AudioContext | null = null
const resolvedClip = new Map<string, string | null>()
let activeClip: HTMLAudioElement | null = null
let cacheGeneration = 1

function voicesBaseUrl(): string | null {
  if (typeof window === 'undefined') return null
  if (isInHost()) return CABIN_VOICES_HOST
  if ('__TAURI_INTERNALS__' in window) return COMPANION_VOICES_HOST
  return null
}

/** Immediately stops any active custom voice clip or system TTS utterance (e.g. when switching to exterior camera). */
export function stopRadarAudio(): void {
  if (activeClip) {
    try {
      activeClip.pause()
      activeClip.currentTime = 0
    } catch {
      // Ignore media element errors.
    }
    activeClip = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Ignore TTS cancel errors.
    }
  }
}

/** Clears the cached clip lookup so newly dropped or imported files in `Documents\WestPlay\voices\` take effect immediately. */
export function clearCustomVoiceCache(): void {
  resolvedClip.clear()
  cacheGeneration += 1
}

async function resolveCustomClip(name: string): Promise<string | null> {
  const base = voicesBaseUrl()
  if (!base) return null
  if (resolvedClip.has(name)) return resolvedClip.get(name) ?? null
  for (const ext of EXTENSIONS) {
    const url = `${base}/${name}.${ext}?v=${cacheGeneration}`
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-store' })
      if (res.ok) {
        resolvedClip.set(name, url)
        return url
      }
    } catch {
      // Ignore network/host errors and try next extension.
    }
  }
  resolvedClip.set(name, null)
  return null
}

async function playCustomClip(name: string, volume = DEFAULT_RADAR_CONFIG.volume): Promise<boolean> {
  const scale = radarVolumeScale(volume)
  if (scale <= 0) return false
  const url = await resolveCustomClip(name)
  if (!url || typeof Audio === 'undefined') return false
  try {
    if (activeClip) {
      activeClip.pause()
      activeClip.currentTime = 0
    }
    const audio = new Audio(url)
    audio.volume = Math.min(1, 0.95 * scale)
    activeClip = audio
    await audio.play()
    return true
  } catch {
    return false
  }
}

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      ctx = new Ctor()
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {})
  }
  return ctx
}

function tone(
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine',
  scale = 1,
): void {
  const scaledPeak = gainPeak * scale
  if (scaledPeak <= 0.0001) return
  const audio = audioContext()
  if (!audio) return
  const now = audio.currentTime + startOffset
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/** Pleasant two-tone "ding-dong" when entering a hazard alert zone within the speed limit. */
export function playApproachChime(volume = DEFAULT_RADAR_CONFIG.volume): void {
  const scale = radarVolumeScale(volume)
  if (scale <= 0) return
  tone(880, 0, 0.18, 0.16, 'sine', scale)
  tone(659.25, 0.16, 0.28, 0.14, 'sine', scale)
}

/** Urgent double-beep when exceeding speed limit near a camera or while overspeeding. */
export function playOverspeedBeep(volume = DEFAULT_RADAR_CONFIG.volume): void {
  const scale = radarVolumeScale(volume)
  if (scale <= 0) return
  tone(1318.5, 0, 0.09, 0.18, 'triangle', scale)
  tone(1318.5, 0.12, 0.09, 0.18, 'triangle', scale)
}

/** Soft ascending release chime when passing cleanly out of a hazard zone. */
export function playClearChime(volume = DEFAULT_RADAR_CONFIG.volume): void {
  const scale = radarVolumeScale(volume)
  if (scale <= 0) return
  tone(587.33, 0, 0.12, 0.11, 'sine', scale)
  tone(880, 0.11, 0.2, 0.12, 'sine', scale)
}

/** Speaks a road alert via Web Speech API if available; silently no-ops when unsupported. */
export function speakRadar(text: string, lang: string, volume = DEFAULT_RADAR_CONFIG.volume): void {
  const scale = radarVolumeScale(volume)
  if (scale <= 0) return
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    utter.rate = 1.05
    utter.volume = Math.min(1, 0.9 * scale)
    synth.speak(utter)
  } catch {
    // Gracefully fall back to chime + visual banner when system TTS is unavailable.
  }
}

export function playApproach(customPack: boolean, volume = DEFAULT_RADAR_CONFIG.volume): void {
  if (radarVolumeScale(volume) <= 0) return
  if (!customPack) {
    playApproachChime(volume)
    return
  }
  void playCustomClip('approach', volume).then((played) => {
    if (!played) playApproachChime(volume)
  })
}

export function playOverspeed(customPack: boolean, volume = DEFAULT_RADAR_CONFIG.volume): void {
  if (radarVolumeScale(volume) <= 0) return
  if (!customPack) {
    playOverspeedBeep(volume)
    return
  }
  void playCustomClip('beep', volume).then((played) => {
    if (!played) playOverspeedBeep(volume)
  })
}

export function playClear(customPack: boolean, volume = DEFAULT_RADAR_CONFIG.volume): void {
  if (radarVolumeScale(volume) <= 0) return
  if (!customPack) {
    playClearChime(volume)
    return
  }
  void playCustomClip('clear', volume).then((played) => {
    if (!played) playClearChime(volume)
  })
}

export function playVoiceAlert(
  kind: AlertKind,
  text: string,
  lang: string,
  customPack: boolean,
  volume = DEFAULT_RADAR_CONFIG.volume,
): void {
  if (radarVolumeScale(volume) <= 0) return
  if (!customPack) {
    speakRadar(text, lang, volume)
    return
  }
  void playCustomClip(kind, volume).then((played) => {
    if (!played) speakRadar(text, lang, volume)
  })
}

/**
 * Previews any of the 8 voice/chime slots directly (e.g. from the companion window): plays the custom clip if
 * enabled & present, otherwise plays the built-in chime or TTS speech.
 */
export async function previewVoiceSlot(
  slot: VoiceSlot,
  customPack: boolean,
  locale: string,
  imperial = false,
  volume = DEFAULT_RADAR_CONFIG.volume,
): Promise<'custom' | 'builtin'> {
  clearCustomVoiceCache()
  if (radarVolumeScale(volume) <= 0) return 'builtin'
  if (customPack && (await playCustomClip(slot, volume))) {
    return 'custom'
  }
  if (slot === 'approach') {
    playApproachChime(volume)
    return 'builtin'
  }
  if (slot === 'beep') {
    playOverspeedBeep(volume)
    return 'builtin'
  }
  if (slot === 'clear') {
    playClearChime(volume)
    return 'builtin'
  }
  const strings = radarStrings(locale)
  const sample = {
    id: `preview-${slot}`,
    kind: slot,
    distanceMetres: slot === 'overspeed' ? 0 : 400,
    speedKmh: slot === 'overspeed' ? 98 : 80,
    limitKmh: 80,
    overspeed: slot === 'overspeed',
  }
  speakRadar(radarAnnouncement(sample, locale, imperial), strings.speechLang, volume)
  return 'builtin'
}
