// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Pure Convoy/nearby player self-filter and 60 FPS position/heading interpolator (DOM/window-free).
 *
 * - For Convoy (`server === 0`), filters out the local truck even when network sync lags 0.5–12 m behind
 *   telemetry using a sticky self-ID lock (auto-released if an overlapping NCZ peer drives > 12 m away).
 * - Smoothly interpolates discrete ~50 ms Convoy / SDK player snapshots across display frames so both truck
 *   arrows and projected DOM name labels glide in lockstep with the 60 FPS map camera.
 */

export type NearbyTuple = [id: number, x: number, z: number, heading: number, name?: string]

export interface SmoothedNearbyPlayer {
  id: number
  x: number
  z: number
  heading: number
  name?: string
}

interface TrackedSample {
  prevX: number
  prevZ: number
  prevHeading: number
  currX: number
  currZ: number
  currHeading: number
  currAt: number
  spanMs: number
  name?: string
}

/** Immediate self lock-in radius (`2.0 m` squared) and sticky keep radius (`12.0 m` squared) for Convoy. */
const CONVOY_SELF_LOCK_SQ = 4.0
const CONVOY_SELF_KEEP_SQ = 144.0
/** Teleport threshold (`150 m` squared): snap immediately instead of sliding across the map. */
const TELEPORT_SNAP_SQ = 150 * 150
const MIN_SPAN_MS = 16
const MAX_SPAN_MS = 160
const DEFAULT_SPAN_MS = 55

function lerpHeadingTurns(from: number, to: number, t: number): number {
  let diff = ((to - from) % 1 + 1.5) % 1 - 0.5
  if (Math.abs(diff) < 1e-6) diff = 0
  return (((from + diff * t) % 1) + 1) % 1
}

export class NearbySmoother {
  private server: number | null = null
  private lastSnapshotAt = -1
  private selfId: number | null = null
  private samples = new Map<number, TrackedSample>()

  reset(): void {
    this.server = null
    this.lastSnapshotAt = -1
    this.selfId = null
    this.samples.clear()
  }

  /**
   * Advances state with the latest `nearby` snapshot (if any) and returns smoothly interpolated players
   * at frame timestamp `nowMs`.
   */
  sample(
    nearby: { server: number; players: readonly NearbyTuple[]; at: number } | null,
    selfPos: readonly [number, number] | null,
    nowMs: number,
  ): SmoothedNearbyPlayer[] {
    if (!nearby || nearby.players.length === 0) {
      if (this.samples.size > 0 || this.selfId !== null) this.reset()
      return []
    }

    if (this.server !== nearby.server) {
      this.reset()
      this.server = nearby.server
    }

    const isConvoy = nearby.server === 0

    // Update sticky self filter for Convoy (`server === 0`) on every snapshot or self movement.
    if (isConvoy && selfPos) {
      const [sx, sz] = selfPos
      if (this.selfId !== null) {
        const locked = nearby.players.find(([id]) => id === this.selfId)
        if (locked) {
          const dx = locked[1] - sx
          const dz = locked[2] - sz
          if (dx * dx + dz * dz > CONVOY_SELF_KEEP_SQ) {
            this.selfId = null
          }
        } else {
          this.selfId = null
        }
      }
      if (this.selfId === null) {
        let bestId: number | null = null
        let bestDistSq = CONVOY_SELF_LOCK_SQ
        for (const [id, px, pz] of nearby.players) {
          const dx = px - sx
          const dz = pz - sz
          const d = dx * dx + dz * dz
          if (d <= bestDistSq) {
            bestDistSq = d
            bestId = id
          }
        }
        if (bestId !== null) this.selfId = bestId
      }
    } else if (!isConvoy) {
      this.selfId = null
    }

    // Ingest new snapshot into per-player interpolation buffers.
    if (nearby.at !== this.lastSnapshotAt) {
      const snapshotAt = nearby.at
      const activeIds = new Set<number>()
      for (const [id, x, z, heading, name] of nearby.players) {
        if (isConvoy && this.isSelf(id, x, z, selfPos)) continue
        activeIds.add(id)
        const existing = this.samples.get(id)
        if (!existing) {
          this.samples.set(id, {
            prevX: x,
            prevZ: z,
            prevHeading: heading,
            currX: x,
            currZ: z,
            currHeading: heading,
            currAt: snapshotAt,
            spanMs: DEFAULT_SPAN_MS,
            name,
          })
          continue
        }
        const dx = x - existing.currX
        const dz = z - existing.currZ
        const teleported = dx * dx + dz * dz > TELEPORT_SNAP_SQ
        const dt = snapshotAt - existing.currAt
        const spanMs = dt >= MIN_SPAN_MS && dt <= MAX_SPAN_MS ? dt : existing.spanMs
        if (teleported) {
          existing.prevX = x
          existing.prevZ = z
          existing.prevHeading = heading
        } else {
          // Continue smoothly from where the marker was visually rendered at `snapshotAt`.
          const tPrev = existing.spanMs > 0 ? Math.max(0, Math.min(1, (snapshotAt - existing.currAt) / existing.spanMs)) : 1
          existing.prevX = existing.prevX + (existing.currX - existing.prevX) * tPrev
          existing.prevZ = existing.prevZ + (existing.currZ - existing.prevZ) * tPrev
          existing.prevHeading = lerpHeadingTurns(existing.prevHeading, existing.currHeading, tPrev)
        }
        existing.currX = x
        existing.currZ = z
        existing.currHeading = heading
        existing.currAt = snapshotAt
        existing.spanMs = spanMs
        existing.name = name
      }
      for (const id of this.samples.keys()) {
        if (!activeIds.has(id)) this.samples.delete(id)
      }
      this.lastSnapshotAt = snapshotAt
    }

    const out: SmoothedNearbyPlayer[] = []
    for (const [id, s] of this.samples) {
      if (isConvoy && this.isSelf(id, s.currX, s.currZ, selfPos)) continue
      const t = s.spanMs > 0 ? Math.max(0, Math.min(1, (nowMs - s.currAt) / s.spanMs)) : 1
      out.push({
        id,
        x: s.prevX + (s.currX - s.prevX) * t,
        z: s.prevZ + (s.currZ - s.prevZ) * t,
        heading: lerpHeadingTurns(s.prevHeading, s.currHeading, t),
        name: s.name,
      })
    }
    return out
  }

  private isSelf(id: number, x: number, z: number, selfPos: readonly [number, number] | null): boolean {
    if (this.selfId === id) return true
    if (!selfPos) return false
    const dx = x - selfPos[0]
    const dz = z - selfPos[1]
    return dx * dx + dz * dz <= CONVOY_SELF_LOCK_SQ
  }
}
