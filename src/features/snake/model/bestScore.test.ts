import { beforeEach, describe, expect, it } from 'vitest'
import {
  BEST_SCORE_KEY,
  loadBestScore,
  resolveBestScore,
  saveBestScore,
} from './bestScore'

describe('resolveBestScore', () => {
  it('возвращает максимум из счёта и рекорда', () => {
    expect(resolveBestScore(50, 20)).toBe(50)
    expect(resolveBestScore(10, 80)).toBe(80)
    expect(resolveBestScore(30, 30)).toBe(30)
  })
})

describe('loadBestScore / saveBestScore', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('возвращает 0, если рекорд ещё не сохранён', () => {
    expect(loadBestScore()).toBe(0)
  })

  it('возвращает 0 для битых и отрицательных значений', () => {
    window.localStorage.setItem(BEST_SCORE_KEY, 'abc')
    expect(loadBestScore()).toBe(0)
    window.localStorage.setItem(BEST_SCORE_KEY, '-15')
    expect(loadBestScore()).toBe(0)
  })

  it('сохраняет рекорд и читает его обратно', () => {
    saveBestScore(120)
    expect(window.localStorage.getItem(BEST_SCORE_KEY)).toBe('120')
    expect(loadBestScore()).toBe(120)
  })

  it('округляет дробный счёт вниз и не пишет отрицательные значения', () => {
    saveBestScore(45.9)
    expect(loadBestScore()).toBe(45)
    saveBestScore(-7)
    expect(loadBestScore()).toBe(0)
  })
})
