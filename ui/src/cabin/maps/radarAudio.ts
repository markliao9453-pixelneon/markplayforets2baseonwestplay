import { isInHost } from '../../shared/host'
import { radarAnnouncement, radarStrings, type AlertKind } from './radar'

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

async function playCustomClip(name: string): Promise<boolean> {
  const url = await resolveCustomClip(name)
  if (!url || typeof Audio === 'undefined') return false
  try {
    if (activeClip) {
      activeClip.pause()
      activeClip.currentTime = 0
    }
    const audio = new Audio(url)
    audio.volume = 0.95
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

function tone(freq: number, startOffset: number, duration: number, gainPeak: number, type: OscillatorType = 'sine'): void {
  const audio = audioContext()
  if (!audio) return
  const now = audio.currentTime + startOffset
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/** Pleasant two-tone "ding-dong" when entering a hazard alert zone within the speed limit. */
export function playApproachChime(): void {
  tone(880, 0, 0.18, 0.16, 'sine')
  tone(659.25, 0.16, 0.28, 0.14, 'sine')
}

/** Urgent double-beep when exceeding speed limit near a camera or while overspeeding. */
export function playOverspeedBeep(): void {
  tone(1318.5, 0, 0.09, 0.18, 'triangle')
  tone(1318.5, 0.12, 0.09, 0.18, 'triangle')
}

/** Soft ascending release chime when passing cleanly out of a hazard zone. */
export function playClearChime(): void {
  tone(587.33, 0, 0.12, 0.11, 'sine')
  tone(880, 0.11, 0.2, 0.12, 'sine')
}

/** Speaks a road alert via Web Speech API if available; silently no-ops when unsupported. */
export function speakRadar(text: string, lang: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    utter.rate = 1.05
    utter.volume = 0.9
    synth.speak(utter)
  } catch {
    // Gracefully fall back to chime + visual banner when system TTS is unavailable.
  }
}

export function playApproach(customPack: boolean): void {
  if (!customPack) {
    playApproachChime()
    return
  }
  void playCustomClip('approach').then((played) => {
    if (!played) playApproachChime()
  })
}

export function playOverspeed(customPack: boolean): void {
  if (!customPack) {
    playOverspeedBeep()
    return
  }
  void playCustomClip('beep').then((played) => {
    if (!played) playOverspeedBeep()
  })
}

export function playClear(customPack: boolean): void {
  if (!customPack) {
    playClearChime()
    return
  }
  void playCustomClip('clear').then((played) => {
    if (!played) playClearChime()
  })
}

export function playVoiceAlert(kind: AlertKind, text: string, lang: string, customPack: boolean): void {
  if (!customPack) {
    speakRadar(text, lang)
    return
  }
  void playCustomClip(kind).then((played) => {
    if (!played) speakRadar(text, lang)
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
): Promise<'custom' | 'builtin'> {
  clearCustomVoiceCache()
  if (customPack && (await playCustomClip(slot))) {
    return 'custom'
  }
  if (slot === 'approach') {
    playApproachChime()
    return 'builtin'
  }
  if (slot === 'beep') {
    playOverspeedBeep()
    return 'builtin'
  }
  if (slot === 'clear') {
    playClearChime()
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
  speakRadar(radarAnnouncement(sample, locale, imperial), strings.speechLang)
  return 'builtin'
}
