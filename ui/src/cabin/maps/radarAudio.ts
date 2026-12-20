/**
 * Synthesized classic Aegis (神盾) warning chimes via Web Audio API (100% available without system voice packs)
 * paired with optional Web Speech API multi-language announcements.
 */

let ctx: AudioContext | null = null

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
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
