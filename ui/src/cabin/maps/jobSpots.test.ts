// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import type { JobSpots } from '../../shared/host'
import {
  BAY_LENGTH_M,
  BAY_WIDTH_M,
  activeJobSpot,
  jobSpotGeoJson,
  jobSpotKey,
  spotArrowWorld,
  spotRectangleWorld,
} from './jobSpots'

const sampleSpots: JobSpots = {
  active: true,
  trailerLoaded: false,
  selectedTarget: -1,
  source: { valid: true, x: 1000, z: -2000, heading: 0 },
  target: { valid: true, x: 5000, z: 3000, heading: 0.75 },
}

describe('jobSpots selection & geometry', () => {
  it('shows green pickup bay before cargo is loaded and hides when invalid', () => {
    const spot = activeJobSpot({ active: true, cargoLoaded: false }, sampleSpots)
    expect(spot).toEqual({ role: 'pickup', x: 1000, z: -2000, heading: 0 })

    expect(
      activeJobSpot(
        { active: true, cargoLoaded: false },
        { ...sampleSpots, source: { valid: false, x: 0, z: 0, heading: 0 } },
      ),
    ).toBeNull()
    expect(activeJobSpot({ active: false, cargoLoaded: false }, sampleSpots)).toBeNull()
  })

  it('shows red delivery bay only after selectedTarget >= 0 when cargo is loaded', () => {
    const loadedSpots: JobSpots = { ...sampleSpots, trailerLoaded: true }
    // Not selected yet (-1): must NOT draw a delivery spot (keeps company red flag).
    expect(activeJobSpot({ active: true, cargoLoaded: true, market: 'cargo_market' }, loadedSpots, true)).toBeNull()

    // Rigid truck delivering via cargo_market has trailerConnected === false: must NOT revert to pickup bay.
    expect(activeJobSpot({ active: true, cargoLoaded: true, market: 'cargo_market' }, loadedSpots, false)).toBeNull()
    expect(
      activeJobSpot(
        { active: true, cargoLoaded: true, market: 'cargo_market' },
        { ...loadedSpots, selectedTarget: 3 },
        false,
      ),
    ).toEqual({ role: 'dropoff', x: 5000, z: 3000, heading: 0.75 })

    // Freight market / external contracts set cargoLoaded=true even before hooking up: show green pickup bay while uncoupled.
    expect(activeJobSpot({ active: true, cargoLoaded: true, market: 'external_contracts' }, loadedSpots, false)).toEqual({
      role: 'pickup',
      x: 1000,
      z: -2000,
      heading: 0,
    })
    // External contracts start with selectedTarget=0 and source=invalid before coupling: do NOT draw faraway target bay yet.
    expect(
      activeJobSpot(
        { active: true, cargoLoaded: true, market: 'external_contracts' },
        { ...loadedSpots, selectedTarget: 0, source: { valid: false, x: 0, z: 0, heading: 0 } },
        false,
        false,
      ),
    ).toBeNull()
    // Once coupled on an external contract, draw the destination red dropoff bay (target) cleanly.
    expect(
      activeJobSpot(
        { active: true, cargoLoaded: true, market: 'external_contracts' },
        { ...loadedSpots, selectedTarget: 0, source: { valid: false, x: 0, z: 0, heading: 0 } },
        true,
        true,
      ),
    ).toEqual({ role: 'dropoff', x: 5000, z: 3000, heading: 0.75 })
    expect(activeJobSpot({ active: true, cargoLoaded: true, market: 'freight_market' }, loadedSpots, true, true)).toBeNull()

    // Once coupled during this job and delivery difficulty is chosen (0..3), keep showing red dropoff bay even after detaching trailer.
    const selected = activeJobSpot(
      { active: true, cargoLoaded: true, market: 'external_contracts' },
      { ...loadedSpots, selectedTarget: 1 },
      false,
      true,
    )
    expect(selected).toEqual({ role: 'dropoff', x: 5000, z: 3000, heading: 0.75 })
  })

  it('builds rear-anchored world rectangles and forward nose arrows for cardinal headings', () => {
    // North (heading = 0): forward = (0, -1), right = (+1, 0); rear sits at (100, 200) and extends +length north.
    const [fl, fr, br, bl] = spotRectangleWorld({ x: 100, z: 200, heading: 0 })
    expect(fl[0]).toBeCloseTo(100 - BAY_WIDTH_M / 2, 5)
    expect(fl[1]).toBeCloseTo(200 - BAY_LENGTH_M, 5)
    expect(fr[0]).toBeCloseTo(100 + BAY_WIDTH_M / 2, 5)
    expect(fr[1]).toBeCloseTo(200 - BAY_LENGTH_M, 5)
    expect(br[0]).toBeCloseTo(100 + BAY_WIDTH_M / 2, 5)
    expect(br[1]).toBeCloseTo(200, 5)
    expect(bl[0]).toBeCloseTo(100 - BAY_WIDTH_M / 2, 5)
    expect(bl[1]).toBeCloseTo(200, 5)

    // East (heading = 0.75): forward = (+1, 0), right = (0, +1); arrow stays strictly inside (0, BAY_LENGTH_M).
    const eastArrow = spotArrowWorld({ x: 0, z: 0, heading: 0.75 })
    const [tip, rightWing, leftWing] = eastArrow.triangle
    const [stemTail, stemHead] = eastArrow.stem
    expect(stemTail[0]).toBeGreaterThan(0)
    expect(stemHead[0]).toBeGreaterThan(stemTail[0])
    expect(tip[0]).toBeGreaterThan(rightWing[0])
    expect(tip[0]).toBeLessThan(BAY_LENGTH_M)
    expect(tip[1]).toBeCloseTo(0, 5)
    expect(rightWing[1]).toBeGreaterThan(0)
    expect(leftWing[1]).toBeLessThan(0)
  })

  it('produces valid closed GeoJSON features and stable change keys', () => {
    expect(jobSpotKey(null)).toBe('')
    const empty = jobSpotGeoJson(null)
    expect(empty).toMatchObject({ type: 'FeatureCollection', features: [] })

    const spot = { role: 'pickup' as const, x: 100, z: 200, heading: 0.25 }
    expect(jobSpotKey(spot)).toBe('pickup:100.00,200.00,0.2500')
    const fc = jobSpotGeoJson(spot) as {
      type: string
      features: { properties: { kind: string; role: string }; geometry: { type: string; coordinates: unknown } }[]
    }
    expect(fc.features.map((f) => f.properties.kind)).toEqual(['bay', 'axis', 'arrow'])
    expect(fc.features.every((f) => f.properties.role === 'pickup')).toBe(true)
    const bayRing = fc.features[0].geometry.coordinates as [number, number][][]
    expect(bayRing[0]).toHaveLength(5)
    expect(bayRing[0][0]).toEqual(bayRing[0][4])
  })
})
