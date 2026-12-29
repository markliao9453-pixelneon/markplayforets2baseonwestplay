// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { toLngLat } from './projection'

/**
 * Secret roads (ETS2 / ATS `flags.secret`): hidden until approached so nothing is spoiled, revealed as a
 * dashed line when the truck passes near an entrance (persisted locally), and switched to an explored style
 * once driven (combining live truck position with `game.sii` `discovered_items`).
 */

export interface SecretRoadSegment {
  /** Lowercase hex item UID matching `game.sii` `discovered_items`. */
  uid: string
  /** Connected secret-road network group ID. */
  group: number
  /** Approximate road width in metres. */
  width: number
  /** Polylines in world `[x, z]` metres. */
  lines: [number, number][][]
}

export interface SecretRoadEntrance {
  group: number
  /** World `[x, z]` metres. */
  at: [number, number]
}

export interface SecretRoadsData {
  segments: SecretRoadSegment[]
  entrances: SecretRoadEntrance[]
}

export interface SecretDiscoveryState {
  /** Group IDs whose entrance was approached or that have at least one explored segment. */
  revealedGroups: Set<number>
  /** Segment UIDs explored either in `game.sii` or by driving over them live. */
  exploredUids: Set<string>
}

/** Distance (world metres) from a secret road entrance that reveals its dashed outline. */
export const ENTRANCE_REVEAL_RADIUS_M = 55
/** Distance (world metres) from a secret road centerline that marks that segment as explored. */
export const SEGMENT_EXPLORE_RADIUS_M = 18

const STORAGE_PREFIX = 'westplay.secretRoads.'

export function emptySecretDiscovery(): SecretDiscoveryState {
  return { revealedGroups: new Set(), exploredUids: new Set() }
}

/** Merges `discovered_items` UIDs from the game save into `state`. Returns `true` if anything changed. */
export function mergeSaveDiscovered(
  data: SecretRoadsData,
  state: SecretDiscoveryState,
  saveUids: readonly string[],
): boolean {
  if (saveUids.length === 0) return false
  let changed = false
  const byUid = new Map<string, number>()
  for (const seg of data.segments) byUid.set(seg.uid, seg.group)
  for (const uid of saveUids) {
    const group = byUid.get(uid)
    if (group === undefined) continue
    if (!state.exploredUids.has(uid)) {
      state.exploredUids.add(uid)
      changed = true
    }
    if (!state.revealedGroups.has(group)) {
      state.revealedGroups.add(group)
      changed = true
    }
  }
  return changed
}

function pointToSegmentDistSq(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax
  const dz = bz - az
  const lenSq = dx * dx + dz * dz
  if (lenSq <= 1e-6) return (px - ax) ** 2 + (pz - az) ** 2
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq))
  const cx = ax + dx * t
  const cz = az + dz * t
  return (px - cx) ** 2 + (pz - cz) ** 2
}

function withinPolylineRadius(
  lines: readonly [number, number][][],
  x: number,
  z: number,
  radius: number,
): boolean {
  const r2 = radius * radius
  for (const line of lines) {
    if (line.length < 2) continue
    // Quick bounding-box rejection.
    let minX = Infinity
    let maxX = -Infinity
    let minZ = Infinity
    let maxZ = -Infinity
    for (const [px, pz] of line) {
      if (px < minX) minX = px
      if (px > maxX) maxX = px
      if (pz < minZ) minZ = pz
      if (pz > maxZ) maxZ = pz
    }
    if (x < minX - radius || x > maxX + radius || z < minZ - radius || z > maxZ + radius) continue
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i]
      const [bx, bz] = line[i + 1]
      if (pointToSegmentDistSq(x, z, ax, az, bx, bz) <= r2) return true
    }
  }
  return false
}

/**
 * Updates `state` for the truck at world `[truckX, truckZ]` metres:
 * - Near an entrance -> reveals that secret road group (dashed).
 * - Driving on a secret segment -> marks that segment explored (and reveals its group).
 * Returns `true` if any new group or segment was discovered.
 */
export function stepSecretDiscovery(
  data: SecretRoadsData,
  state: SecretDiscoveryState,
  truckX: number,
  truckZ: number,
): boolean {
  let changed = false
  const entranceR2 = ENTRANCE_REVEAL_RADIUS_M * ENTRANCE_REVEAL_RADIUS_M
  for (const entrance of data.entrances) {
    if (state.revealedGroups.has(entrance.group)) continue
    const dx = truckX - entrance.at[0]
    const dz = truckZ - entrance.at[1]
    if (dx * dx + dz * dz <= entranceR2) {
      state.revealedGroups.add(entrance.group)
      changed = true
    }
  }
  for (const seg of data.segments) {
    if (state.exploredUids.has(seg.uid)) continue
    if (withinPolylineRadius(seg.lines, truckX, truckZ, SEGMENT_EXPLORE_RADIUS_M)) {
      state.exploredUids.add(seg.uid)
      state.revealedGroups.add(seg.group)
      changed = true
    }
  }
  return changed
}

export interface SecretGeoJson {
  type: 'FeatureCollection'
  features: {
    type: 'Feature'
    properties: { status: 'revealed' | 'explored'; width: number }
    geometry: { type: 'MultiLineString'; coordinates: [number, number][][] }
  }[]
}

/** Builds the GeoJSON for MapLibre: undiscovered secret roads are omitted completely so nothing is spoiled. */
export function secretRoadsGeoJson(data: SecretRoadsData, state: SecretDiscoveryState): SecretGeoJson {
  const features: SecretGeoJson['features'] = []
  for (const seg of data.segments) {
    const explored = state.exploredUids.has(seg.uid)
    const revealed = explored || state.revealedGroups.has(seg.group)
    if (!revealed) continue
    const coordinates = seg.lines
      .filter((line) => line.length >= 2)
      .map((line) => line.map(([x, z]) => toLngLat(x, z)))
    if (coordinates.length === 0) continue
    features.push({
      type: 'Feature',
      properties: { status: explored ? 'explored' : 'revealed', width: seg.width },
      geometry: { type: 'MultiLineString', coordinates },
    })
  }
  return { type: 'FeatureCollection', features }
}

/** Loads persisted secret road discovery state for a map URL key. */
export function loadSecretDiscovery(mapKey: string): SecretDiscoveryState {
  if (typeof window === 'undefined' || !mapKey) return emptySecretDiscovery()
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${mapKey}`)
    if (!raw) return emptySecretDiscovery()
    const parsed = JSON.parse(raw) as { groups?: unknown; uids?: unknown }
    const revealedGroups = new Set<number>(
      Array.isArray(parsed.groups) ? parsed.groups.filter((g): g is number => typeof g === 'number') : [],
    )
    const exploredUids = new Set<string>(
      Array.isArray(parsed.uids) ? parsed.uids.filter((u): u is string => typeof u === 'string') : [],
    )
    return { revealedGroups, exploredUids }
  } catch {
    return emptySecretDiscovery()
  }
}

/** Persists secret road discovery state for a map URL key so revealed entrances survive restarts. */
export function saveSecretDiscovery(mapKey: string, state: SecretDiscoveryState): void {
  if (typeof window === 'undefined' || !mapKey) return
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${mapKey}`,
      JSON.stringify({ groups: [...state.revealedGroups], uids: [...state.exploredUids] }),
    )
  } catch {
    // Storage quota or unavailable.
  }
}

/** Fetches `secret_roads.json` from the map server; returns `null` if unavailable. */
export async function loadSecretRoads(url: string): Promise<SecretRoadsData | null> {
  try {
    const response = await fetch(url)
    if (!response.ok) return null
    const data = (await response.json()) as Partial<SecretRoadsData>
    if (!Array.isArray(data.segments) || !Array.isArray(data.entrances)) return null
    return { segments: data.segments, entrances: data.entrances }
  } catch {
    return null
  }
}
