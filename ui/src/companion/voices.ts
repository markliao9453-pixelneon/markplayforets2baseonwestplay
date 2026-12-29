// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { VoiceSlot } from '../cabin/maps/radarAudio'
import { call } from './bridge'

export interface VoiceSlotInfo {
  key: VoiceSlot
  /** Active custom audio filename (e.g. `camera.mp3`), or `null` when using the built-in voice/chime. */
  file: string | null
}

export interface VoicesInfo {
  /** Full path to the custom voice pack folder (`Documents\WestPlay\voices`). */
  folder: string
  slots: VoiceSlotInfo[]
}

/** Reads the custom voice pack folder path and active files for each slot. */
export function voicesInfo(): Promise<VoicesInfo> {
  return call<VoicesInfo>('voices_info')
}

/** Opens the custom voice pack folder in Windows Explorer. */
export function openVoicesFolder(): Promise<void> {
  return call<void>('open_voices_folder')
}

/** Opens a Windows file picker to import an audio file into `slot`; returns `null` if cancelled. */
export function importVoiceFile(slot: VoiceSlot, title: string, kinds: string): Promise<VoicesInfo | null> {
  return call<VoicesInfo | null>('import_voice_file', { slot, title, kinds })
}

/** Removes any custom audio file for `slot` so it returns to the built-in voice/chime. */
export function removeVoiceFile(slot: VoiceSlot): Promise<VoicesInfo> {
  return call<VoicesInfo>('remove_voice_file', { slot })
}
