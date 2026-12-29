// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { GeoJSONSource } from 'maplibre-gl'
import type { JobInfo, JobSpot, JobSpots } from '../../shared/host'
import { bearingOf } from './camera'
import { toLngLat } from './projection'

export type JobSpotRole = 'pickup' | 'dropoff'

export interface ActiveJobSpot {
  role: JobSpotRole
  /** World X coordinate (metres, east positive). */
  x: number
  /** World Z coordinate (metres, south positive). */
  z: number
  /** Heading in turns (`0..1`, counter-clockwise from north, matching `Telemetry.heading`). */
  heading: number
}

/** Standard trailer / parking bay dimensions in world metres. */
export const BAY_LENGTH_M = 15.0
export const BAY_WIDTH_M = 3.6

type SpotGeoJson = Parameters<GeoJSONSource['setData']>[0]

const EMPTY_COLLECTION: SpotGeoJson = { type: 'FeatureCollection', features: [] }

function isValidSpot(spot: JobSpot | null | undefined): spot is JobSpot {
  return Boolean(
    spot &&
      spot.valid &&
      Number.isFinite(spot.x) &&
      Number.isFinite(spot.z) &&
      Number.isFinite(spot.heading),
  )
}

/** Markets where SCS spawns a pre-loaded company trailer (`cargo.loaded` is always `true` in SCS SDK). */
export function isCompanyTrailerMarket(market?: string): boolean {
  return market === 'freight_market' || market === 'external_contracts'
}

/**
 * Selects which exact parking/trailer bay (if any) should be rendered on the map:
 * - While driving to pick up cargo (`!job.cargoLoaded` / `!jobSpots.trailerLoaded`, or for `freight_market` /
 *   `external_contracts` before the company trailer is coupled while `selectedTarget < 0`): green pickup bay (`source`).
 *   Note: `cargo_market` / `external_market` (including rigid trucks without a semi-trailer) rely strictly on
 *   `cargoLoaded` so rigid deliveries with `trailerConnected === false` are never misclassified as pickups.
 * - While delivering after choosing a parking difficulty (`selectedTarget >= 0`, including `3` for rigid):
 *   red delivery parking spot (`target`).
 * - Before choosing parking difficulty (`selectedTarget < 0`) or when unavailable: returns `null` so the map
 *   keeps the standard company flag without mis-marking an unselected bay.
 */
export function activeJobSpot(
  job: Pick<JobInfo, 'active' | 'cargoLoaded' | 'market'> | null,
  jobSpots: JobSpots | null,
  trailerConnected?: boolean,
): ActiveJobSpot | null {
  if (!job?.active || !jobSpots?.active) return null
  const awaitingCompanyTrailer =
    isCompanyTrailerMarket(job.market) && trailerConnected === false && jobSpots.selectedTarget < 0
  if (!job.cargoLoaded || !jobSpots.trailerLoaded || awaitingCompanyTrailer) {
    if (!isValidSpot(jobSpots.source)) return null
    return {
      role: 'pickup',
      x: jobSpots.source.x,
      z: jobSpots.source.z,
      heading: jobSpots.source.heading,
    }
  }
  if (jobSpots.selectedTarget < 0 || !isValidSpot(jobSpots.target)) return null
  return {
    role: 'dropoff',
    x: jobSpots.target.x,
    z: jobSpots.target.z,
    heading: jobSpots.target.heading,
  }
}

/** Forward `[fx, fz]` and right `[rx, rz]` unit vectors in ETS2/ATS world space (x east, z south). */
export function spotBasis(heading: number): { forward: [number, number]; right: [number, number] } {
  const rad = (bearingOf(heading) * Math.PI) / 180
  const fx = Math.sin(rad)
  const fz = -Math.cos(rad)
  return {
    forward: [fx, fz],
    right: [-fz, fx],
  }
}

function offsetWorld(
  spot: Pick<ActiveJobSpot, 'x' | 'z'>,
  forward: [number, number],
  right: [number, number],
  along: number,
  across: number,
): [number, number] {
  return [
    spot.x + forward[0] * along + right[0] * across,
    spot.z + forward[1] * along + right[1] * across,
  ]
}

/**
 * Computes the four world-space `[x, z]` corners of a rectangular bay extending forward (`0..length`) from
 * its SCS Prism rear anchor `(spot.x, spot.z)` along `spot.heading`, ordered
 * `[frontLeft, frontRight, backRight, backLeft]`.
 *
 * In ETS2/ATS company prefabs, `source_placement` and `target_placement*` locators sit at the rear (dock)
 * end of the trailer bay so trailers of varying lengths align flush with the dock wall.
 */
export function spotRectangleWorld(
  spot: Pick<ActiveJobSpot, 'x' | 'z' | 'heading'>,
  length = BAY_LENGTH_M,
  width = BAY_WIDTH_M,
): [[number, number], [number, number], [number, number], [number, number]] {
  const { forward, right } = spotBasis(spot.heading)
  const hw = width / 2
  return [
    offsetWorld(spot, forward, right, length, -hw),
    offsetWorld(spot, forward, right, length, hw),
    offsetWorld(spot, forward, right, 0, hw),
    offsetWorld(spot, forward, right, 0, -hw),
  ]
}

/**
 * Computes a forward-pointing directional nose arrow (`triangle`) and centre stem (`stem`) inside the
 * rear-anchored bay (`0..length`) so the driver can see at a glance which direction the truck nose should face.
 */
export function spotArrowWorld(
  spot: Pick<ActiveJobSpot, 'x' | 'z' | 'heading'>,
  length = BAY_LENGTH_M,
  width = BAY_WIDTH_M,
): {
  triangle: [[number, number], [number, number], [number, number]]
  stem: [[number, number], [number, number]]
} {
  const { forward, right } = spotBasis(spot.heading)
  const tipAlong = length * 0.88
  const baseAlong = length * 0.64
  const tailAlong = length * 0.26
  const wing = width * 0.34
  return {
    triangle: [
      offsetWorld(spot, forward, right, tipAlong, 0),
      offsetWorld(spot, forward, right, baseAlong, wing),
      offsetWorld(spot, forward, right, baseAlong, -wing),
    ],
    stem: [
      offsetWorld(spot, forward, right, tailAlong, 0),
      offsetWorld(spot, forward, right, baseAlong, 0),
    ],
  }
}

/** Stable cache key for `liveMap.ts` so GeoJSON updates only run when the active spot changes. */
export function jobSpotKey(spot: ActiveJobSpot | null): string {
  if (!spot) return ''
  return `${spot.role}:${spot.x.toFixed(2)},${spot.z.toFixed(2)},${spot.heading.toFixed(4)}`
}

/** Converts an `ActiveJobSpot` (or `null`) into a MapLibre GeoJSON `FeatureCollection`. */
export function jobSpotGeoJson(spot: ActiveJobSpot | null): SpotGeoJson {
  if (!spot) return EMPTY_COLLECTION
  const corners = spotRectangleWorld(spot)
  const ring = [...corners, corners[0]].map(([x, z]) => toLngLat(x, z))
  const { triangle, stem } = spotArrowWorld(spot)
  const arrowRing = [...triangle, triangle[0]].map(([x, z]) => toLngLat(x, z))
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { kind: 'bay', role: spot.role },
        geometry: { type: 'Polygon', coordinates: [ring] },
      },
      {
        type: 'Feature',
        properties: { kind: 'axis', role: spot.role },
        geometry: { type: 'LineString', coordinates: stem.map(([x, z]) => toLngLat(x, z)) },
      },
      {
        type: 'Feature',
        properties: { kind: 'arrow', role: spot.role },
        geometry: { type: 'Polygon', coordinates: [arrowRing] },
      },
    ],
  }
}
