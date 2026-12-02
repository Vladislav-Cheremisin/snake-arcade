import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_SPEED_PRESET,
  loadSpeedPreset,
  normalizeSpeedPreset,
  saveSpeedPreset,
  SPEED_PRESET_KEY,
  SPEED_PRESETS,
} from './settings'
import { tickMsForLevel, tickMsForPreset } from './levels'

describe('normalizeSpeedPreset', () => {
  it('пропускает допустимые значения', () => {
    expect(normalizeSpeedPreset('calm')).toBe('calm')
    expect(normalizeSpeedPreset('normal')).toBe('normal')
    expect(normalizeSpeedPreset('fast')).toBe('fast')
  })

  it('битые значения и null приводит к пресету по умолчанию', () => {
    expect(normalizeSpeedPreset('turbo')).toBe(DEFAULT_SPEED_PRESET)
    expect(normalizeSpeedPreset(null)).toBe(DEFAULT_SPEED_PRESET)
    expect(normalizeSpeedPreset(42)).toBe(DEFAULT_SPEED_PRESET)
  })
})

describe('loadSpeedPreset / saveSpeedPreset', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('при пустом хранилище возвращает normal', () => {
    expect(loadSpeedPreset()).toBe('normal')
  })

  it('сохраняет и возвращает выбранный пресет', () => {
    saveSpeedPreset('fast')
    expect(loadSpeedPreset()).toBe('fast')
    expect(window.localStorage.getItem(SPEED_PRESET_KEY)).toBe('fast')
  })

  it('битое значение в хранилище → normal', () => {
    window.localStorage.setItem(SPEED_PRESET_KEY, 'turbo')
    expect(loadSpeedPreset()).toBe('normal')
  })

  it('недоступное хранилище не пробрасывает исключение → normal', () => {
    const brokenStorage = {
      getItem: () => {
        throw new Error('denied')
      },
    } as unknown as Storage
    expect(loadSpeedPreset(brokenStorage)).toBe('normal')
  })
})

describe('маппинг тика от пресета', () => {
  it('базовый тик 1-го уровня: calm 200, normal 160, fast 120 мс', () => {
    expect(tickMsForPreset(1, 'calm')).toBe(SPEED_PRESETS.calm.baseTickMs)
    expect(tickMsForPreset(1, 'normal')).toBe(160)
    expect(tickMsForPreset(1, 'fast')).toBe(120)
  })

  it('прогрессия уровня строится от базового тика пресета', () => {
    expect(tickMsForPreset(2, 'calm')).toBe(188)
    expect(tickMsForLevel(3, SPEED_PRESETS.fast.baseTickMs)).toBe(96)
  })

  it('минимум 70 мс сохраняется для любого пресета', () => {
    expect(tickMsForPreset(100, 'fast')).toBe(70)
  })
})
