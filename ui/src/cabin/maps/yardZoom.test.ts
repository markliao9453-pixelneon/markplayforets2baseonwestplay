// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import {
  INITIAL_YARD_ZOOM_STATE,
  YARD_MIN_HOLD_MS,
  YARD_OVERVIEW_ZOOM,
  stepYardZoom,
} from './yardZoom'

describe('freight-yard overview zoom', () => {
  it('zooms out when approaching an active pickup or delivery bay at yard speed and ignores highway flybys', () => {
    // Cruising past on a nearby motorway at 80 km/h (22.2 m/s): must not trigger
    const flyby = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 1000,
      self: { x: 0, z: 0, speedMps: 22.2 },
      activeSpot: { x: 100, z: 0 },
      jobActive: true,
      routeEnd: [100, 0],
      navigationDistance: 120,
      companies: [[90, 0]],
    })
    expect(flyby.active).toBe(false)
    expect(flyby.targetZoom).toBeNull()

    // Slowing down to enter the yard (~25 km/h = 7 m/s): enters overview mode
    const entered = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 1000,
      self: { x: 0, z: 0, speedMps: 7 },
      activeSpot: { x: 180, z: 0 },
      jobActive: true,
      routeEnd: null,
      navigationDistance: 0,
      companies: [],
    })
    expect(entered.active).toBe(true)
    expect(entered.targetZoom).toBe(YARD_OVERVIEW_ZOOM)

    // Reversing (negative speed) inside the yard stays active
    const reversing = stepYardZoom(entered.state, {
      nowMs: 5000,
      self: { x: 40, z: 0, speedMps: -3.5 },
      activeSpot: { x: 180, z: 0 },
      jobActive: true,
      routeEnd: null,
      navigationDistance: 0,
      companies: [],
    })
    expect(reversing.active).toBe(true)
    expect(reversing.targetZoom).toBe(YARD_OVERVIEW_ZOOM)
  })

  it('applies distance hysteresis and minimum dwell time before returning to driving zoom', () => {
    const entered = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 1000,
      self: { x: 0, z: 0, speedMps: 6 },
      activeSpot: { x: 200, z: 0 },
      jobActive: true,
      routeEnd: null,
      navigationDistance: 0,
      companies: [],
    })
    expect(entered.active).toBe(true)

    // Moves to 250m (between 220m enter and 280m exit) after hold expires: stays active
    const hysteresis = stepYardZoom(entered.state, {
      nowMs: 1000 + YARD_MIN_HOLD_MS + 500,
      self: { x: -50, z: 0, speedMps: 10 },
      activeSpot: { x: 200, z: 0 },
      jobActive: true,
      routeEnd: null,
      navigationDistance: 0,
      companies: [],
    })
    expect(hysteresis.active).toBe(true)

    // Jumps far away before min hold expires: held to prevent flicker
    const held = stepYardZoom(entered.state, {
      nowMs: 1000 + YARD_MIN_HOLD_MS - 500,
      self: { x: -500, z: 0, speedMps: 18 },
      activeSpot: null,
      jobActive: false,
      routeEnd: null,
      navigationDistance: 0,
      companies: [],
    })
    expect(held.active).toBe(true)

    // After hold expires and away from yard: cleanly exits
    const exited = stepYardZoom(entered.state, {
      nowMs: 1000 + YARD_MIN_HOLD_MS + 100,
      self: { x: -500, z: 0, speedMps: 18 },
      activeSpot: null,
      jobActive: false,
      routeEnd: null,
      navigationDistance: 0,
      companies: [],
    })
    expect(exited.active).toBe(false)
    expect(exited.targetZoom).toBeNull()
  })

  it('triggers when arriving at a delivery company before parking difficulty is selected and stays active after route clears', () => {
    // Approaching destination company with no activeSpot yet (`selectedTarget === -1`)
    const arriving = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 2000,
      self: { x: 0, z: 0, speedMps: 8 },
      activeSpot: null,
      jobActive: true,
      routeEnd: [120, 20],
      navigationDistance: 210,
      companies: [[130, 25]],
    })
    expect(arriving.active).toBe(true)

    // Crosses gate: GPS route clears (`routeEnd: null`), still before choosing parking difficulty
    const insideGate = stepYardZoom(arriving.state, {
      nowMs: 6000,
      self: { x: 60, z: 10, speedMps: 5 },
      activeSpot: null,
      jobActive: true,
      routeEnd: null,
      navigationDistance: 0,
      companies: [[130, 25]],
    })
    expect(insideGate.active).toBe(true)
  })

  it('does not trigger when passing or stopped near an unrelated company along a long route', () => {
    // Stopped at a red light 60m from a company while hauling a job with 15 km left
    const redLightOnJob = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 3000,
      self: { x: 0, z: 0, speedMps: 0 },
      activeSpot: null,
      jobActive: true,
      routeEnd: [10_000, 10_000],
      navigationDistance: 15_000,
      companies: [[60, 0]],
    })
    expect(redLightOnJob.active).toBe(false)

    // Stopped at a red light in free roam with a GPS route going 5 km past the company
    const redLightFreeRoute = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 3000,
      self: { x: 0, z: 0, speedMps: 0 },
      activeSpot: null,
      jobActive: false,
      routeEnd: [4000, 0],
      navigationDistance: 5000,
      companies: [[60, 0]],
    })
    expect(redLightFreeRoute.active).toBe(false)
  })

  it('triggers in free roam when rolling slowly into a company yard to pick up a job', () => {
    const enteringDepot = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 4000,
      self: { x: 0, z: 0, speedMps: 5.5 }, // ~20 km/h
      activeSpot: null,
      jobActive: false,
      routeEnd: null,
      navigationDistance: 0,
      companies: [[75, 10]],
    })
    expect(enteringDepot.active).toBe(true)
    expect(enteringDepot.targetZoom).toBe(YARD_OVERVIEW_ZOOM)

    // Driving down a city street past a company at 40 km/h (11.1 m/s) in free roam does not trigger
    const streetPass = stepYardZoom(INITIAL_YARD_ZOOM_STATE, {
      nowMs: 4000,
      self: { x: 0, z: 0, speedMps: 11.1 },
      activeSpot: null,
      jobActive: false,
      routeEnd: null,
      navigationDistance: 0,
      companies: [[75, 10]],
    })
    expect(streetPass.active).toBe(false)
  })
})
