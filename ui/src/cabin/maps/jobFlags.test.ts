// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { destinationFlagRole, findJobDropoffPlace } from './jobFlags'
import type { Destination } from './places'

describe('job pickup and drop-off map flags', () => {
  it('distinguishes pickup (green), dropoff (red), and free-roam waypoint roles', () => {
    expect(destinationFlagRole(null)).toBe('waypoint')
    expect(destinationFlagRole({ active: false, cargoLoaded: false })).toBe('waypoint')
    expect(destinationFlagRole({ active: true, cargoLoaded: false })).toBe('pickup')
    expect(destinationFlagRole({ active: true, cargoLoaded: true })).toBe('dropoff')
    // Freight market / external contracts before coupling -> pickup (green), even when WoT initializes selectedTarget=0.
    expect(destinationFlagRole({ active: true, cargoLoaded: true, market: 'external_contracts' }, false, -1, false)).toBe(
      'pickup',
    )
    expect(destinationFlagRole({ active: true, cargoLoaded: true, market: 'external_contracts' }, false, 0, false)).toBe(
      'pickup',
    )
    // After coupling during the job, detaching at destination stays dropoff (red).
    expect(destinationFlagRole({ active: true, cargoLoaded: true, market: 'external_contracts' }, false, 0, true)).toBe(
      'dropoff',
    )
    expect(destinationFlagRole({ active: true, cargoLoaded: true, market: 'freight_market' }, true, -1, true)).toBe('dropoff')
    expect(destinationFlagRole({ active: true, cargoLoaded: true, market: 'cargo_market' }, false, -1, false)).toBe('dropoff')
  })

  it('finds an unambiguous drop-off company while heading to pickup', () => {
    const places: Destination[] = [
      { kind: 'company', name: 'Lidl', city: 'Reims', at: [0.1, 0.2], node: '1' },
      { kind: 'company', name: 'Tradeaux', city: 'Paris', at: [0.3, 0.4], node: '2' },
      { kind: 'company', name: 'Tradeaux', city: 'Paris', at: [0.31, 0.41], node: '3' },
    ]
    // Unique match during pickup -> returns red drop-off coordinates.
    expect(
      findJobDropoffPlace(places, {
        active: true,
        cargoLoaded: false,
        destinationCity: 'Reims',
        destinationCompany: 'Lidl',
      }),
    ).toEqual([0.1, 0.2])

    // Already loaded (route end itself is now drop-off) -> no secondary flag needed.
    expect(
      findJobDropoffPlace(places, {
        active: true,
        cargoLoaded: true,
        destinationCity: 'Reims',
        destinationCompany: 'Lidl',
      }),
    ).toBeNull()

    // Ambiguous (two depots of same brand in same city) -> returns null rather than guessing.
    expect(
      findJobDropoffPlace(places, {
        active: true,
        cargoLoaded: false,
        destinationCity: 'Paris',
        destinationCompany: 'Tradeaux',
      }),
    ).toBeNull()
  })
})
