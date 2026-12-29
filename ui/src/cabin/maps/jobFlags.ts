// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { JobInfo } from '../../shared/host'
import { isCompanyTrailerMarket } from './jobSpots'
import type { Destination } from './places'

export type DestinationFlagRole = 'pickup' | 'dropoff' | 'waypoint'

/**
 * Classifies the map flag at the end of the active GPS route to match ETS2/ATS's map conventions:
 * - `'pickup'` (green flag): an active job awaiting loading or coupling a company trailer.
 * - `'dropoff'` (red flag): an active job with cargo loaded and ready for delivery (including rigid trucks
 *   on `cargo_market` / `external_market` without a semi-trailer).
 * - `'waypoint'` (standard pin/flag): free-roam navigation with no active job.
 */
export function destinationFlagRole(
  job: Pick<JobInfo, 'active' | 'cargoLoaded' | 'market'> | null,
  trailerConnected?: boolean,
  selectedTarget = -1,
): DestinationFlagRole {
  if (!job?.active) return 'waypoint'
  const awaitingCompanyTrailer =
    isCompanyTrailerMarket(job.market) && trailerConnected === false && selectedTarget < 0
  return job.cargoLoaded && !awaitingCompanyTrailer ? 'dropoff' : 'pickup'
}

function norm(text: string | undefined): string {
  return (text ?? '').trim().toLowerCase()
}

/**
 * While heading to pick up cargo (`job.active && !job.cargoLoaded`), locates the final drop-off company in
 * `places` so the map can show a secondary red drop-off flag alongside the active green pickup flag.
 * Returns `null` unless a single unambiguous company matches both city and company name.
 */
export function findJobDropoffPlace(
  places: readonly Destination[],
  job: Pick<JobInfo, 'active' | 'cargoLoaded' | 'market' | 'destinationCity' | 'destinationCompany'> | null,
  trailerConnected?: boolean,
  selectedTarget = -1,
): [number, number] | null {
  if (destinationFlagRole(job, trailerConnected, selectedTarget) !== 'pickup' || !job) return null
  const city = norm(job.destinationCity)
  const company = norm(job.destinationCompany)
  if (!city || !company) return null

  const matches = places.filter((p) => {
    if (p.kind !== 'company') return false
    const pCity = norm(p.city)
    const pName = norm(p.name)
    const pLoc = norm(p.localized)
    const cityOk = pCity === city || norm(p.cityId) === city
    const companyOk = pName === company || pLoc === company
    return cityOk && companyOk
  })

  return matches.length === 1 ? matches[0].at : null
}
