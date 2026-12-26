import { describe, expect, it } from 'vitest'
import { guidanceOf, type Maneuver } from './guidance'

// A route of 6 nodes, 1000 m apart (as the game counts them): 5000 m from the first to the destination.
const distances = [5000, 4000, 3000, 2000, 1000, 0]
const turn = (node: number, kind: Maneuver['turn'] = 'right'): Maneuver => ({ node, turn: kind, angle: 90, exit: null })

describe('guidanceOf', () => {
  it('gives the next turn and how far it is', () => {
    const guidance = guidanceOf(distances, [turn(2), turn(4, 'left')], 1, 4600)
    expect(guidance?.step).toEqual({ kind: 'turn', maneuver: turn(2) })
    expect(guidance?.distance).toBe(1600)
    expect(guidance?.then).toBeNull()
  })

  it('keeps a turn next while entering its junction, then advances once cleared', () => {
    const guidance = guidanceOf(distances, [turn(2), turn(4)], 3, 2950)
    expect(guidance?.step).toEqual({ kind: 'turn', maneuver: turn(2) })
    expect(guidance?.distance).toBe(0)
    // Past the midpoint of the junction span (3000 -> 2000): advances immediately instead of lingering.
    const cleared = guidanceOf(distances, [turn(2), turn(4, 'left')], 3, 2450)
    expect(cleared?.step).toEqual({ kind: 'turn', maneuver: turn(4, 'left') })
    expect(cleared?.distance).toBe(1450)
    // Roundabouts stay visible deeper into the ring (until 75% through) so the driver still sees the exit.
    const roundabout: Maneuver = { node: 2, turn: 'roundabout', angle: 90, exit: 2 }
    expect(guidanceOf(distances, [roundabout, turn(4)], 3, 2400)?.step).toEqual({
      kind: 'turn',
      maneuver: roundabout,
    })
    expect(guidanceOf(distances, [roundabout, turn(4, 'left')], 3, 2200)?.step).toEqual({
      kind: 'turn',
      maneuver: turn(4, 'left'),
    })
  })

  it('moves on once the truck is through it', () => {
    const guidance = guidanceOf(distances, [turn(2), turn(4, 'left')], 4, 1900)
    expect(guidance?.step).toEqual({ kind: 'turn', maneuver: turn(4, 'left') })
  })

  it('shows what comes right after a turn with it', () => {
    const close = [5000, 4000, 3000, 2400, 1000, 0]
    expect(guidanceOf(close, [turn(2), turn(3, 'left')], 1, 4000)?.then).toEqual({
      kind: 'turn',
      maneuver: turn(3, 'left'),
    })
    // The destination right after the last turn.
    expect(guidanceOf([5000, 4000, 3000, 2000, 300, 0], [turn(4)], 3, 1500)?.then).toEqual({ kind: 'arrive' })
  })

  it('leads to the destination after the last turn, and nothing without a route', () => {
    expect(guidanceOf(distances, [turn(2)], 4, 1500)).toEqual({ step: { kind: 'arrive' }, distance: 1500, then: null })
    expect(guidanceOf(distances, [], 0, 0)).toBeNull()
  })
})
