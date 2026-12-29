// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Destination, DestinationKind } from './places'
import { metresBetween } from './projection'

/** Place kinds drawn as icons on the map that correspond to routable entries in `places.json`. */
const ROUTABLE_KINDS: ReadonlySet<DestinationKind> = new Set([
  'fuel',
  'service',
  'garage',
  'dealer',
  'company',
  'parking',
  'hotel',
  'recruitment',
  'weigh',
  'ferry',
  'train',
])

/** Minimum zoom levels matching `style.ts` (`TRANSIT_MIN_ZOOM`, `PLACE_MIN_ZOOM`, `COMPANY_MIN_ZOOM`). */
export const MAP_TRANSIT_MIN_ZOOM = 10
export const MAP_PLACE_MIN_ZOOM = 12
export const MAP_COMPANY_MIN_ZOOM = 13

/** Maps a vector-tile or icon kind string to a routable `DestinationKind`, or `null` if non-routable (e.g. toll/border). */
export function normalizeMapPlaceKind(raw: string | null | undefined): DestinationKind | null {
  if (!raw) return null
  const normalized = raw === 'garage-sale' ? 'garage' : raw
  return ROUTABLE_KINDS.has(normalized as DestinationKind) ? (normalized as DestinationKind) : null
}

/** Whether a `DestinationKind` icon is rendered on the map at `zoom` (matches `style.ts` place layer filter). */
export function isPlaceVisibleAtZoom(kind: DestinationKind, zoom: number): boolean {
  if (!ROUTABLE_KINDS.has(kind)) return false
  if (kind === 'ferry' || kind === 'train') return zoom >= MAP_TRANSIT_MIN_ZOOM
  if (kind === 'company') return zoom >= MAP_COMPANY_MIN_ZOOM
  return zoom >= MAP_PLACE_MIN_ZOOM
}

export interface TappedMapFeature {
  kind: string
  name?: string | null
  at: [number, number]
}

function normName(text: string | null | undefined): string {
  return (text ?? '').trim().toLowerCase()
}

/**
 * Matches a tapped vector-tile `place` feature to its corresponding `Destination` in `places.json`.
 * Prefers an exact name match among nearby candidates of the same kind, then nearest distance within `maxMetres`.
 */
export function matchTappedFeature(
  places: readonly Destination[],
  hit: TappedMapFeature,
  maxMetres = 260,
): Destination | null {
  const kind = normalizeMapPlaceKind(hit.kind)
  if (!kind) return null
  const hitName = normName(hit.name)

  let bestExact: { place: Destination; distance: number } | null = null
  let bestAny: { place: Destination; distance: number } | null = null

  for (let i = 0; i < places.length; i++) {
    const place = places[i]
    if (place.kind !== kind) continue
    const distance = metresBetween(place.at, hit.at)
    if (distance > maxMetres) continue

    if (!bestAny || distance < bestAny.distance) {
      bestAny = { place, distance }
    }
    if (hitName) {
      const matchesName = normName(place.name) === hitName || normName(place.localized) === hitName
      if (matchesName && (!bestExact || distance < bestExact.distance)) {
        bestExact = { place, distance }
      }
    }
  }

  return bestExact?.place ?? bestAny?.place ?? null
}

/**
 * Screen-space fallback: finds the nearest visible routable place within `maxPixels` of the tapped screen point.
 * Used when clicking a visible icon's edge or badge where MapLibre's rendered symbol query returns nothing.
 */
export function findNearestVisiblePlace(
  places: readonly Destination[],
  zoom: number,
  point: { x: number; y: number },
  project: (at: [number, number]) => { x: number; y: number },
  maxPixels = 28,
): Destination | null {
  let best: { place: Destination; px: number } | null = null
  const limitSq = maxPixels * maxPixels
  for (let i = 0; i < places.length; i++) {
    const place = places[i]
    if (!isPlaceVisibleAtZoom(place.kind, zoom)) continue
    const projected = project(place.at)
    const dx = projected.x - point.x
    const dy = projected.y - point.y
    const distSq = dx * dx + dy * dy
    if (distSq <= limitSq && (!best || distSq < best.px)) {
      best = { place, px: distSq }
    }
  }
  return best?.place ?? null
}
