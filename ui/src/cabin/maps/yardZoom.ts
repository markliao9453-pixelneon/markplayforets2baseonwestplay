// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Pure freight-yard overview zoom controller without DOM/`window` dependencies.
 * Smoothly zooms out the map (and eases pitch/puck centering in `liveMap.ts`) while entering or
 * maneuvering inside a company freight yard so pickup trailer bays, delivery parking spots, and
 * yard triggers are easy to spot at a glance.
 */

export type WorldPoint = readonly [x: number, z: number]

export interface YardZoomInput {
  nowMs: number
  self: {
    x: number
    z: number
    /** Truck speed in m/s (negative when reversing). */
    speedMps: number
  }
  /** Active pickup trailer bay or selected delivery parking bay (`jobSpots.ts`), if any. */
  activeSpot: { x: number; z: number } | null
  /** Whether a cargo job is currently active. */
  jobActive: boolean
  /** World `[x, z]` of the active GPS route's final destination node, if any. */
  routeEnd: WorldPoint | null
  /** Remaining GPS route distance in game-scaled metres (`0` when no route or arrived). */
  navigationDistance: number
  /** World `[x, z]` coordinates of company depots (`places.json` entries with `kind === 'company'`). */
  companies: readonly WorldPoint[]
}

export interface YardZoomState {
  active: boolean
  enteredAtMs: number
}

export const INITIAL_YARD_ZOOM_STATE: YardZoomState = { active: false, enteredAtMs: 0 }

/**
 * Target overview zoom inside a freight yard (MapLibre zoom units):
 * - ~1.35 zoom levels wider than low-speed follow zoom (`17.2`, ~2.55x linear span / ~6.5x area)
 *   so large depots, ports, quarries, and off-axis bays stay visible on screen.
 * - Above `15.5` so `job-spots-*` bays stay at full opacity and detailed yard surfaces stay rendered.
 */
export const YARD_OVERVIEW_ZOOM = 15.85
/** Gentler tilt inside a freight yard (degrees; normal driving is `52°`) so 3D warehouses don't obscure bays. */
export const YARD_PITCH = 34
/** Slightly more centred truck position inside a freight yard (normal driving is `0.66`) to expose side/rear bays. */
export const YARD_PUCK_FROM_TOP = 0.56

/** Minimum dwell time (ms) after entering yard overview mode to avoid boundary oscillation. */
export const YARD_MIN_HOLD_MS = 2500

/** Distance (metres) and speed (m/s) hysteresis thresholds around an active pickup/delivery bay. */
const SPOT_ENTER_M = 220
const SPOT_EXIT_M = 280
const YARD_ENTER_MAX_SPEED_MPS = 12.5 // 45 km/h
const YARD_EXIT_MAX_SPEED_MPS = 15.5 // 55.8 km/h

/** Thresholds for arriving at an active job's destination yard before parking difficulty is chosen. */
const ROUTE_END_ENTER_M = 160
const ROUTE_END_EXIT_M = 220
const ROUTE_END_ENTER_NAV_M = 450
const ROUTE_END_EXIT_NAV_M = 650

/** Thresholds around company depot anchors while on a job near the yard (e.g. route cleared at the gate). */
const JOB_COMPANY_ENTER_M = 130
const JOB_COMPANY_EXIT_M = 180
const JOB_COMPANY_ENTER_SPEED_MPS = 11.5 // 41.4 km/h
const JOB_COMPANY_EXIT_SPEED_MPS = 14.5 // 52.2 km/h

/** Thresholds around company depot anchors in free roam (entering a yard for a new job or post-delivery). */
const FREE_COMPANY_ENTER_M = 95
const FREE_COMPANY_EXIT_M = 135
const FREE_COMPANY_ENTER_SPEED_MPS = 8.5 // 30.6 km/h
const FREE_COMPANY_EXIT_SPEED_MPS = 11.5 // 41.4 km/h
const FREE_ROUTE_MAX_NAV_M = 350

function withinDistance(ax: number, az: number, bx: number, bz: number, maxDist: number): boolean {
  const dx = ax - bx
  const dz = az - bz
  if (Math.abs(dx) > maxDist || Math.abs(dz) > maxDist) return false
  return dx * dx + dz * dz <= maxDist * maxDist
}

function anyCompanyWithin(x: number, z: number, companies: readonly WorldPoint[], maxDist: number): boolean {
  if (companies.length === 0) return false
  const maxDistSq = maxDist * maxDist
  for (let i = 0; i < companies.length; i++) {
    const [cx, cz] = companies[i]
    const dx = x - cx
    if (dx > maxDist || dx < -maxDist) continue
    const dz = z - cz
    if (dz > maxDist || dz < -maxDist) continue
    if (dx * dx + dz * dz <= maxDistSq) return true
  }
  return false
}

function nearRouteEnd(
  x: number,
  z: number,
  routeEnd: WorldPoint | null,
  navigationDistance: number,
  maxDist: number,
  maxNav: number,
): boolean {
  if (!routeEnd) return false
  if (navigationDistance > 0 && navigationDistance > maxNav) return false
  return withinDistance(x, z, routeEnd[0], routeEnd[1], maxDist)
}

function routeAllowsCompanyYard(
  x: number,
  z: number,
  routeEnd: WorldPoint | null,
  navigationDistance: number,
  maxNav: number,
): boolean {
  if (!routeEnd) return true
  if (navigationDistance > 0) return navigationDistance <= maxNav
  return withinDistance(x, z, routeEnd[0], routeEnd[1], ROUTE_END_EXIT_M)
}

function inFreightYard(input: YardZoomInput, staying: boolean): boolean {
  const { x, z, speedMps } = input.self
  if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(speedMps)) return false
  const absSpeed = Math.abs(speedMps)
  const maxYardSpeed = staying ? YARD_EXIT_MAX_SPEED_MPS : YARD_ENTER_MAX_SPEED_MPS
  if (absSpeed > maxYardSpeed) return false

  if (
    input.activeSpot &&
    Number.isFinite(input.activeSpot.x) &&
    Number.isFinite(input.activeSpot.z) &&
    withinDistance(x, z, input.activeSpot.x, input.activeSpot.z, staying ? SPOT_EXIT_M : SPOT_ENTER_M)
  ) {
    return true
  }

  if (
    input.jobActive &&
    nearRouteEnd(
      x,
      z,
      input.routeEnd,
      input.navigationDistance,
      staying ? ROUTE_END_EXIT_M : ROUTE_END_ENTER_M,
      staying ? ROUTE_END_EXIT_NAV_M : ROUTE_END_ENTER_NAV_M,
    )
  ) {
    return true
  }

  if (input.jobActive) {
    const maxJobCoSpeed = staying ? JOB_COMPANY_EXIT_SPEED_MPS : JOB_COMPANY_ENTER_SPEED_MPS
    const maxNav = staying ? ROUTE_END_EXIT_NAV_M : ROUTE_END_ENTER_NAV_M
    if (
      absSpeed <= maxJobCoSpeed &&
      routeAllowsCompanyYard(x, z, input.routeEnd, input.navigationDistance, maxNav) &&
      anyCompanyWithin(x, z, input.companies, staying ? JOB_COMPANY_EXIT_M : JOB_COMPANY_ENTER_M)
    ) {
      return true
    }
  } else {
    const maxFreeSpeed = staying ? FREE_COMPANY_EXIT_SPEED_MPS : FREE_COMPANY_ENTER_SPEED_MPS
    if (
      absSpeed <= maxFreeSpeed &&
      routeAllowsCompanyYard(x, z, input.routeEnd, input.navigationDistance, FREE_ROUTE_MAX_NAV_M) &&
      anyCompanyWithin(x, z, input.companies, staying ? FREE_COMPANY_EXIT_M : FREE_COMPANY_ENTER_M)
    ) {
      return true
    }
  }

  return false
}

/**
 * Evaluates freight-yard overview state and returns `{ state, active, targetZoom }`.
 * When `active` is `true`, `targetZoom` is `YARD_OVERVIEW_ZOOM` and close-up smart zoom should yield.
 */
export function stepYardZoom(
  prev: YardZoomState,
  input: YardZoomInput,
): { state: YardZoomState; active: boolean; targetZoom: number | null } {
  const enter = inFreightYard(input, false)
  if (enter) {
    const state: YardZoomState = {
      active: true,
      enteredAtMs: prev.active ? prev.enteredAtMs : input.nowMs,
    }
    return { state, active: true, targetZoom: YARD_OVERVIEW_ZOOM }
  }

  if (prev.active) {
    const keep = inFreightYard(input, true)
    const heldLongEnough = input.nowMs - prev.enteredAtMs >= YARD_MIN_HOLD_MS
    if (keep || !heldLongEnough) {
      return { state: prev, active: true, targetZoom: YARD_OVERVIEW_ZOOM }
    }
  }

  return { state: INITIAL_YARD_ZOOM_STATE, active: false, targetZoom: null }
}
