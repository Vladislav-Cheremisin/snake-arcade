import { describe, expect, it } from 'vitest'
import { levelForApples, tickMsForLevel } from './levels'

describe('levelForApples', () => {
  it('0–4 яблока — уровень 1', () => {
    expect(levelForApples(0)).toBe(1)
    expect(levelForApples(4)).toBe(1)
  })

  it('5–9 яблок — уровень 2', () => {
    expect(levelForApples(5)).toBe(2)
    expect(levelForApples(9)).toBe(2)
  })

  it('10 яблок — уровень 3', () => {
    expect(levelForApples(10)).toBe(3)
  })
})

describe('tickMsForLevel', () => {
  it('интервал убывает с уровнем: 1, 2, 3 → 160, 148, 136 мс', () => {
    expect(tickMsForLevel(1)).toBe(160)
    expect(tickMsForLevel(2)).toBe(148)
    expect(tickMsForLevel(3)).toBe(136)
  })

  it('не опускается ниже 70 мс', () => {
    expect(tickMsForLevel(9)).toBe(70)
    expect(tickMsForLevel(100)).toBe(70)
  })
})
