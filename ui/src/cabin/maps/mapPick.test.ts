// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { findNearestVisiblePlace, isPlaceVisibleAtZoom, matchTappedFeature, normalizeMapPlaceKind } from './mapPick'
import type { Destination } from './places'

const PLACES: Destination[] = [
  { kind: 'fuel', name: 'Shell', city: 'Berlin', at: [13.4, 52.5], node: 'a1' },
  { kind: 'fuel', name: 'Aral', city: 'Berlin', at: [13.4004, 52.5], node: 'a2' },
  { kind: 'garage', city: 'Berlin', cityId: 'berlin', at: [13.41, 52.51], node: 'g1' },
  { kind: 'company', name: 'NBFC', city: 'Berlin', at: [13.5, 52.6], node: 'c1' },
  { kind: 'ferry', name: 'Calais', at: [1.85, 50.96], node: 'f1' },
  { kind: 'city', name: 'Berlin', at: [13.4, 52.5], node: 'city1' },
]

describe('mapPick', () => {
  it('normalizes routable map kinds and ignores non-routable icons', () => {
    expect(normalizeMapPlaceKind('fuel')).toBe('fuel')
    expect(normalizeMapPlaceKind('garage-sale')).toBe('garage')
    expect(normalizeMapPlaceKind('toll')).toBeNull()
    expect(normalizeMapPlaceKind('border')).toBeNull()
    expect(normalizeMapPlaceKind('city')).toBeNull()
  })

  it('matches style.ts zoom visibility rules', () => {
    expect(isPlaceVisibleAtZoom('ferry', 10)).toBe(true)
    expect(isPlaceVisibleAtZoom('ferry', 9.5)).toBe(false)
    expect(isPlaceVisibleAtZoom('fuel', 12)).toBe(true)
    expect(isPlaceVisibleAtZoom('fuel', 11.5)).toBe(false)
    expect(isPlaceVisibleAtZoom('company', 13)).toBe(true)
    expect(isPlaceVisibleAtZoom('company', 12.5)).toBe(false)
    expect(isPlaceVisibleAtZoom('city', 16)).toBe(false)
  })

  it('prefers exact name match when two same-kind places are nearby', () => {
    const picked = matchTappedFeature(PLACES, { kind: 'fuel', name: 'Aral', at: [13.4001, 52.5] })
    expect(picked?.node).toBe('a2')
  })

  it('matches garage-sale icon to garage destination', () => {
    const picked = matchTappedFeature(PLACES, { kind: 'garage-sale', at: [13.41, 52.51] })
    expect(picked?.node).toBe('g1')
  })

  it('returns null when tapped icon is outside distance limit or non-routable', () => {
    expect(matchTappedFeature(PLACES, { kind: 'fuel', at: [14.0, 53.0] })).toBeNull()
    expect(matchTappedFeature(PLACES, { kind: 'toll', at: [13.4, 52.5] })).toBeNull()
  })

  it('finds nearest visible place in screen space and skips hidden companies at low zoom', () => {
    const project = (at: [number, number]) => ({ x: at[0] * 1000, y: at[1] * 1000 })
    // Company is hidden at zoom 12.2
    expect(findNearestVisiblePlace(PLACES, 12.2, project([13.5, 52.6]), project, 25)).toBeNull()
    // Company is visible at zoom 13.5
    expect(findNearestVisiblePlace(PLACES, 13.5, project([13.5, 52.6]), project, 25)?.node).toBe('c1')
    // Fuel is visible at zoom 12.5
    expect(findNearestVisiblePlace(PLACES, 12.5, project([13.4, 52.5]), project, 25)?.node).toBe('a1')
  })
})
