// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

import type { JobInfo, Telemetry } from '../../../shared/host'
import { clampPercent } from '../vehicle/units'

export interface ActiveJobRun {
  key: string
  startedAtGameTime: number
  startOdometerKm: number
  startFuelLitres: number
  fuelAddedLitres: number
  lastFuelLitres: number
  lastOdometerKm: number
  lastGameTime: number
  lastCargoDamage: number
  sourceCity: string
  sourceCompany: string
  destinationCity: string
  destinationCompany: string
  cargo: string
  cargoMass: number
  income: number
  deliveryTime: number
  plannedDistanceKm: number
  isAts: boolean
}

export interface CompletedDelivery {
  sourceCity: string
  sourceCompany: string
  destinationCity: string
  destinationCompany: string
  cargo: string
  cargoMass: number
  income: number
  isAts: boolean
  drivenKm: number
  durationMin: number
  deadlineTotalMin: number
  /** False for WoT External Contracts with no valid in-game minute deadline. */
  hasDeadline?: boolean
  /** Positive = early by X min, negative = late by X min. */
  marginMin: number
  fuelUsedLitres: number
  cargoDamagePct: number
  completedAt: number
}

/** True when `deliveryTime` is a real in-game minute timestamp (filters out WoT / SDK `u32::MAX` sentinels). */
export function hasValidDeadline(deliveryTime: number, gameTime: number): boolean {
  return (
    Number.isFinite(deliveryTime) &&
    deliveryTime > 0 &&
    deliveryTime < 1_000_000_000 &&
    Math.abs(deliveryTime - gameTime) < 1_000_000
  )
}

export function jobKeyOf(job: JobInfo): string {
  return `${job.sourceCity}|${job.destinationCity}|${job.cargo}|${job.deliveryTime}|${job.income}`
}

/** Pure state transition for live telemetry + job updates (safe in Node tests with no DOM/window). */
export function stepJobRun(
  prev: ActiveJobRun | null,
  job: JobInfo | null,
  telemetry: Telemetry | null,
  isAts: boolean,
): { active: ActiveJobRun | null; completed: CompletedDelivery | null } {
  if (!telemetry) return { active: prev, completed: null }

  if (job && job.active) {
    const key = jobKeyOf(job)
    const odo = telemetry.odometer ?? 0
    const fuel = Math.max(0, telemetry.fuel ?? 0)
    const gameTime = telemetry.gameTime
    const dmg = telemetry.cargoDamage ?? 0

    if (!prev || prev.key !== key) {
      return {
        active: {
          key,
          startedAtGameTime: gameTime,
          startOdometerKm: odo,
          startFuelLitres: fuel,
          fuelAddedLitres: 0,
          lastFuelLitres: fuel,
          lastOdometerKm: odo,
          lastGameTime: gameTime,
          lastCargoDamage: dmg,
          sourceCity: job.sourceCity,
          sourceCompany: job.sourceCompany,
          destinationCity: job.destinationCity,
          destinationCompany: job.destinationCompany,
          cargo: job.cargo,
          cargoMass: job.cargoMass,
          income: job.income,
          deliveryTime: job.deliveryTime,
          plannedDistanceKm: job.plannedDistanceKm,
          isAts,
        },
        completed: null,
      }
    }

    // Track mid-trip refueling cleanly (+5L threshold avoids sensor jitter).
    const added = fuel > prev.lastFuelLitres + 5 ? fuel - prev.lastFuelLitres : 0
    const nextOdo = odo > 0 ? odo : prev.lastOdometerKm
    const nextGameTime = gameTime > 0 ? gameTime : prev.lastGameTime
    const nextIncome = job.income || prev.income
    if (
      added === 0 &&
      Math.abs(fuel - prev.lastFuelLitres) < 0.25 &&
      Math.abs(nextOdo - prev.lastOdometerKm) < 0.25 &&
      nextGameTime === prev.lastGameTime &&
      Math.abs(dmg - prev.lastCargoDamage) < 0.001 &&
      nextIncome === prev.income &&
      isAts === prev.isAts
    ) {
      return { active: prev, completed: null }
    }
    return {
      active: {
        ...prev,
        fuelAddedLitres: prev.fuelAddedLitres + added,
        lastFuelLitres: fuel,
        lastOdometerKm: nextOdo,
        lastGameTime: nextGameTime,
        lastCargoDamage: dmg,
        income: nextIncome,
        isAts,
      },
      completed: null,
    }
  }

  // Job transitioned from active -> inactive: summarize the completed run.
  if (prev) {
    const endOdo = telemetry.odometer ?? prev.lastOdometerKm
    const endFuel = Math.max(0, telemetry.fuel ?? prev.lastFuelLitres)
    const endGameTime = telemetry.gameTime > 0 ? telemetry.gameTime : prev.lastGameTime
    const deltaOdo = endOdo > prev.startOdometerKm ? endOdo - prev.startOdometerKm : 0
    const drivenKm = Math.round(deltaOdo > 1 ? deltaOdo : prev.plannedDistanceKm)
    const durationMin = Math.max(1, Math.round(Math.max(0, endGameTime - prev.startedAtGameTime)))
    const validDeadline = hasValidDeadline(prev.deliveryTime, endGameTime)
    const deadlineTotalMin =
      validDeadline && prev.deliveryTime > prev.startedAtGameTime
        ? Math.max(1, Math.round(prev.deliveryTime - prev.startedAtGameTime))
        : durationMin
    const marginMin = validDeadline ? Math.round(prev.deliveryTime - endGameTime) : 0
    const fuelUsedLitres = Math.max(0, Math.round(prev.startFuelLitres + prev.fuelAddedLitres - endFuel))

    return {
      active: null,
      completed: {
        sourceCity: prev.sourceCity,
        sourceCompany: prev.sourceCompany,
        destinationCity: prev.destinationCity,
        destinationCompany: prev.destinationCompany,
        cargo: prev.cargo,
        cargoMass: prev.cargoMass,
        income: prev.income,
        isAts: prev.isAts,
        drivenKm,
        durationMin,
        deadlineTotalMin,
        hasDeadline: validDeadline,
        marginMin,
        fuelUsedLitres,
        cargoDamagePct: clampPercent(prev.lastCargoDamage),
        completedAt: Date.now(),
      },
    }
  }

  return { active: null, completed: null }
}
