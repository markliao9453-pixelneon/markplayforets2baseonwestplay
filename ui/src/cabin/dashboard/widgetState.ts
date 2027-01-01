import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { guidanceOf } from '../maps/guidance'
import { isAwaitingJobPickup, jobRunSignature } from '../maps/jobSpots'
import { useMapData } from '../maps/mapData'
import { useClockStyle } from '../state/hooks'
import { useCabin, useLive } from '../state/store'
import { useText } from '../state/text'
import { destinationView, nearestCity } from './destination'
import type { DashboardCardId } from './gridLayout'

/* What the Dashboard's 6×4 grid shows, for the widgets (widgets.tsx) and the Dashboard itself. */

/** The destination widget's view (`EMPTY` without one). */
export function useDestinationView() {
  const text = useText()
  const labels = useMapData()?.labels
  const clock = useClockStyle()
  const routeEnd = useLive((state) => state.route?.nodes.at(-1)?.position ?? null)
  const routeCity = useMemo(() => (routeEnd && labels ? nearestCity(routeEnd, labels) : null), [routeEnd, labels])
  return useLive(
    useShallow((state) => {
      const coupled = Boolean(state.job && state.jobCoupledKey === jobRunSignature(state.job))
      const awaitingPickup = isAwaitingJobPickup(
        state.job,
        state.telemetry?.trailerConnected,
        state.jobSpots?.selectedTarget ?? -1,
        coupled,
      )
      const view = destinationView(
        state.job,
        routeEnd,
        state.telemetry,
        labels ?? [],
        text,
        state.clockShift,
        clock,
        state.mph,
        routeCity,
        awaitingPickup,
      )
      return view ?? EMPTY
    }),
  )
}

/** No destination (one object, so the store's shallow comparison sees "still nothing"). */
export const EMPTY = { kicker: '', title: '', subtitle: null, detail: '', late: false }

/** Which widget cards currently have content to display and are enabled in Settings. */
export function useActiveDashboardCards(): DashboardCardId[] {
  const widgets = useCabin((state) => state.dashboardWidgets)
  const hasDestination = useDestinationView() !== EMPTY
  const hasTelemetry = useLive((state) => state.telemetry !== null)
  const hasWeather = useLive((state) => state.weather !== null)
  return useMemo(() => {
    const active: DashboardCardId[] = []
    if (widgets.nowPlaying) active.push('nowPlaying')
    if (widgets.destination && hasDestination) active.push('destination')
    if (widgets.vehicle && hasTelemetry) active.push('vehicle')
    if (widgets.weather && hasWeather) active.push('weather')
    if (widgets.messages) active.push('messages')
    return active
  }, [
    widgets.nowPlaying,
    widgets.destination,
    widgets.vehicle,
    widgets.weather,
    widgets.messages,
    hasDestination,
    hasTelemetry,
    hasWeather,
  ])
}

/** Whether any widget card is visible alongside the map (map not full 6×4 and at least one active card). */
export function useAnyWidget(): boolean {
  const mapSize = useCabin((state) => state.dashboardLayout.mapSize)
  const active = useActiveDashboardCards()
  return mapSize !== '6x4' && active.length > 0
}

/** Whether turn-by-turn shows: while the route has a step to show (as GuidanceCard decides). */
export function useGuided(): boolean {
  return useLive((state) => {
    const { route, routeNext, telemetry } = state
    return (
      route !== null &&
      guidanceOf(route.distances, route.maneuvers, routeNext, telemetry?.navigationDistance ?? 0) !== null
    )
  })
}
