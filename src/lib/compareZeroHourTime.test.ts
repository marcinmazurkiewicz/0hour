import { describe, expect, it } from 'vitest'
import { compareZeroHourTime } from './compareZeroHourTime'

describe('compareZeroHourTime', () => {
  it('reports a tie with zero difference when both elapsed times are equal', () => {
    expect(compareZeroHourTime(3_600_000, 3_600_000)).toEqual({ differenceMs: 0, ahead: 'tied' })
  })

  it('reports A ahead with the absolute difference when A has more elapsed time', () => {
    expect(compareZeroHourTime(5_000, 2_000)).toEqual({ differenceMs: 3_000, ahead: 'a' })
  })

  it('reports B ahead with the absolute difference when B has more elapsed time', () => {
    expect(compareZeroHourTime(2_000, 5_000)).toEqual({ differenceMs: 3_000, ahead: 'b' })
  })
})
