// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { NearbySmoother } from './nearbySmooth'

describe('NearbySmoother (Convoy self-filter & smooth interpolation)', () => {
  it('filters out local Convoy player with sticky lock and releases departing NCZ peer', () => {
    const smoother = new NearbySmoother()
    // Snapshot 1: self (id=1) lags 1.4 m behind telemetry, teammate (id=2) is 40 m away.
    const f1 = smoother.sample(
      {
        server: 0,
        at: 1000,
        players: [
          [1, 101.4, 200, 0.25, 'Me'],
          [2, 140, 200, 0.25, 'Friend'],
        ],
      },
      [100, 200],
      1000,
    )
    expect(f1.map((p) => p.id)).toEqual([2])

    // Snapshot 2: at highway speed, self lags 5 m behind -> stays filtered by sticky lock.
    const f2 = smoother.sample(
      {
        server: 0,
        at: 1050,
        players: [
          [1, 105, 200, 0.25, 'Me'],
          [2, 145, 200, 0.25, 'Friend'],
        ],
      },
      [100, 200],
      1050,
    )
    expect(f2.map((p) => p.id)).toEqual([2])

    // Snapshot 3: if locked id=1 drives > 12 m away (was overlapping peer in NCZ), lock releases cleanly.
    const f3 = smoother.sample(
      {
        server: 0,
        at: 1100,
        players: [
          [1, 115, 200, 0.25, 'OtherPeer'],
          [2, 150, 200, 0.25, 'Friend'],
        ],
      },
      [100, 200],
      1100,
    )
    expect(f3.map((p) => p.id).sort()).toEqual([1, 2])
  })

  it('smoothly interpolates 50 ms Convoy updates across intermediate display frames', () => {
    const smoother = new NearbySmoother()
    smoother.sample({ server: 0, at: 1000, players: [[2, 100, 200, 0.95, 'Friend']] }, [0, 0], 1000)
    // Snapshot 2 arrives 50 ms later, peer moved +10 m east and wrapped heading across 0/1 to 0.05.
    const start = smoother.sample({ server: 0, at: 1050, players: [[2, 110, 200, 0.05, 'Friend']] }, [0, 0], 1050)
    expect(start[0].x).toBeCloseTo(100, 3)

    // Halfway through the 50 ms interval (1075 ms): position is halfway (105) and heading crosses 0.0 cleanly.
    const mid = smoother.sample({ server: 0, at: 1050, players: [[2, 110, 200, 0.05, 'Friend']] }, [0, 0], 1075)
    expect(mid[0].x).toBeCloseTo(105, 3)
    expect(Math.min(mid[0].heading, 1 - mid[0].heading)).toBeLessThan(0.01)

    // End of interval (1100 ms): reaches target cleanly.
    const end = smoother.sample({ server: 0, at: 1050, players: [[2, 110, 200, 0.05, 'Friend']] }, [0, 0], 1100)
    expect(end[0].x).toBeCloseTo(110, 3)
  })
})
