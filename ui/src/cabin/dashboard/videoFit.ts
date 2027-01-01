// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { WidgetSize } from './gridLayout'

export type VideoFitMode = 'auto' | 'contain' | 'cover'

export interface VideoWidgetLayout {
  /**
   * `'split'`: top 16:9 uncropped video frame + sleek bottom title & control strip (used on squarish `L` cards).
   * `'full'`: video fills the entire card with tap-to-reveal overlay controls.
   */
  layout: 'split' | 'full'
  /** Whether the video WebView should use `object-fit: cover` (true) or `object-fit: contain` (false). */
  crop: boolean
}

/**
 * Aspect ratio band around 16:9 (`1.778`) where `object-fit: cover` keeps cropping subtle (< ~16%)
 * without slicing subtitles on ultra-wide strips or cutting off both sides on squarish cards.
 */
export const AUTO_COVER_MIN_ASPECT = 1.45
export const AUTO_COVER_MAX_ASPECT = 2.1

/**
 * Decides the Plan A Dashboard video layout & crop mode for a widget size (`S`/`M`/`L`/`XL`) and measured
 * container aspect ratio (`width / height`).
 *
 * - `L` (`2×2`, typically squarish on both 16:9 and ultra-wide cab screens): defaults to `'split'`
 *   (true 16:9 uncropped video on top + title & playback controls underneath) unless the user explicitly
 *   forces full-bleed `'cover'`, or the card is already wide (`aspect >= 1.48`).
 * - `XL` (`3×2`) & `M` (`2×1`): `'full'` card; auto-uses `'cover'` when close to 16:9 (`1.45..2.10`) and
 *   switches to `'contain'` on narrow or ultra-wide strips so subtitles and edges stay visible.
 * - `S` (`1×1`): `'full'` card defaulting to `'contain'` so a 16:9 video is not heavily cropped down to a square.
 */
export function resolveVideoWidgetLayout(
  size: WidgetSize,
  boxAspect: number | null,
  fitMode: VideoFitMode = 'auto',
): VideoWidgetLayout {
  const validAspect = boxAspect !== null && Number.isFinite(boxAspect) && boxAspect > 0 ? boxAspect : null

  if (size === 'L' && fitMode !== 'cover') {
    const squarish = validAspect === null || validAspect < 1.48
    if (squarish) {
      return { layout: 'split', crop: false }
    }
  }

  if (fitMode === 'cover') {
    return { layout: 'full', crop: true }
  }
  if (fitMode === 'contain') {
    return { layout: 'full', crop: false }
  }

  if (size === 'S') {
    return { layout: 'full', crop: false }
  }

  if (validAspect !== null) {
    const near16x9 = validAspect >= AUTO_COVER_MIN_ASPECT && validAspect <= AUTO_COVER_MAX_ASPECT
    return { layout: 'full', crop: near16x9 }
  }

  // Fallback before ResizeObserver measures the card: XL/M are wide (~16:9), L already returned split above.
  return { layout: 'full', crop: size === 'XL' || size === 'M' }
}

/** Toggles between uncropped full-frame (`contain`) and edge-to-edge fill (`cover`) from the current resolved state. */
export function toggleVideoFitMode(current: VideoWidgetLayout): 'contain' | 'cover' {
  return current.crop ? 'contain' : 'cover'
}
