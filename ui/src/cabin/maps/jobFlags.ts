import type { JobInfo } from '../../shared/host'
import type { Destination } from './places'

export type DestinationFlagRole = 'pickup' | 'dropoff' | 'waypoint'

/**
 * Classifies the map flag at the end of the active GPS route to match ETS2/ATS's map conventions:
 * - `'pickup'` (green flag): an active job whose cargo has not been loaded yet (driving to pick up).
 * - `'dropoff'` (red flag): an active job with cargo loaded (driving to deliver).
 * - `'waypoint'` (standard pin/flag): free-roam navigation with no active job.
 */
export function destinationFlagRole(job: Pick<JobInfo, 'active' | 'cargoLoaded'> | null): DestinationFlagRole {
  if (!job?.active) return 'waypoint'
  return job.cargoLoaded ? 'dropoff' : 'pickup'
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
  job: Pick<JobInfo, 'active' | 'cargoLoaded' | 'destinationCity' | 'destinationCompany'> | null,
): [number, number] | null {
  if (!job?.active || job.cargoLoaded) return null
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
