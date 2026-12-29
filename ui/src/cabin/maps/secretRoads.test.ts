// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import {
  emptySecretDiscovery,
  mergeSaveDiscovered,
  secretRoadsGeoJson,
  stepSecretDiscovery,
  type SecretRoadsData,
} from './secretRoads'

const sampleData: SecretRoadsData = {
  segments: [
    {
      uid: 'abc1',
      group: 0,
      width: 6,
      lines: [[[100, 0], [200, 0]]],
    },
    {
      uid: 'abc2',
      group: 0,
      width: 6,
      lines: [[[200, 0], [300, 0]]],
    },
    {
      uid: 'def1',
      group: 1,
      width: 6,
      lines: [[[1000, 1000], [1100, 1000]]],
    },
  ],
  entrances: [
    { group: 0, at: [100, 0] },
    { group: 1, at: [1000, 1000] },
  ],
}

describe('secretRoads', () => {
  it('hides all undiscovered secret roads completely', () => {
    const state = emptySecretDiscovery()
    expect(secretRoadsGeoJson(sampleData, state).features).toHaveLength(0)
  })

  it('reveals a secret road group as dashed when approaching its entrance', () => {
    const state = emptySecretDiscovery()
    // Far away: nothing revealed
    expect(stepSecretDiscovery(sampleData, state, 0, 0)).toBe(false)
    expect(secretRoadsGeoJson(sampleData, state).features).toHaveLength(0)

    // Within 55m of entrance [100, 0]: group 0 revealed as dashed, group 1 still hidden
    expect(stepSecretDiscovery(sampleData, state, 60, 0)).toBe(true)
    const geo = secretRoadsGeoJson(sampleData, state)
    expect(geo.features).toHaveLength(2)
    expect(geo.features.every((f) => f.properties.status === 'revealed')).toBe(true)
  })

  it('marks driven segments as explored while keeping unvisited parts dashed', () => {
    const state = emptySecretDiscovery()
    // Drive onto segment abc1 ([100,0] -> [200,0])
    expect(stepSecretDiscovery(sampleData, state, 150, 5)).toBe(true)
    const geo = secretRoadsGeoJson(sampleData, state)
    expect(geo.features).toHaveLength(2)
    expect(geo.features[0].properties.status).toBe('explored')
    expect(geo.features[1].properties.status).toBe('revealed')
  })

  it('merges save-game discovered_items and reveals connected unvisited branches', () => {
    const state = emptySecretDiscovery()
    expect(mergeSaveDiscovered(sampleData, state, ['abc2', 'unrelated'])).toBe(true)
    expect(mergeSaveDiscovered(sampleData, state, ['abc2'])).toBe(false)
    const geo = secretRoadsGeoJson(sampleData, state)
    expect(geo.features).toHaveLength(2)
    expect(geo.features[0].properties.status).toBe('revealed')
    expect(geo.features[1].properties.status).toBe('explored')
  })
})
