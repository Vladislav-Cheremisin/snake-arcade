import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  loadSoundEnabled,
  playSound,
  resetSoundContext,
  SOUND_ENABLED_KEY,
  saveSoundEnabled,
} from './sound'
import {
  MockAudioContext,
  stubAudioContext,
} from '../../../shared/test/mockAudioContext'

describe('loadSoundEnabled / saveSoundEnabled', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('по умолчанию звук включён', () => {
    expect(loadSoundEnabled()).toBe(true)
  })

  it('битые значения трактуются как «включён»', () => {
    window.localStorage.setItem(SOUND_ENABLED_KEY, 'abc')
    expect(loadSoundEnabled()).toBe(true)
  })

  it('сохраняет 0/1 и читает обратно', () => {
    saveSoundEnabled(false)
    expect(window.localStorage.getItem(SOUND_ENABLED_KEY)).toBe('0')
    expect(loadSoundEnabled()).toBe(false)
    saveSoundEnabled(true)
    expect(window.localStorage.getItem(SOUND_ENABLED_KEY)).toBe('1')
    expect(loadSoundEnabled()).toBe(true)
  })
})

describe('playSound', () => {
  beforeEach(() => {
    stubAudioContext()
    resetSoundContext()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('лениво создаёт один AudioContext на несколько вызовов', () => {
    expect(MockAudioContext.instances).toHaveLength(0)
    playSound('eat')
    playSound('eat')
    expect(MockAudioContext.instances).toHaveLength(1)
  })

  it('«съел яблоко» — один восходящий тон 440 → 660 Гц', () => {
    playSound('eat')
    const ctx = MockAudioContext.instances[0]
    expect(ctx.oscillators).toHaveLength(1)
    expect(ctx.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(440, 0)
    expect(ctx.oscillators[0].frequency.exponentialRampToValueAtTime).toHaveBeenCalledWith(660, 0.12)
    expect(ctx.oscillators[0].start).toHaveBeenCalledTimes(1)
    expect(ctx.oscillators[0].stop).toHaveBeenCalledTimes(1)
  })

  it('«новый уровень» — два тона вверх', () => {
    playSound('levelUp')
    const ctx = MockAudioContext.instances[0]
    expect(ctx.oscillators).toHaveLength(2)
    expect(ctx.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(523.25, 0)
    expect(ctx.oscillators[1].frequency.setValueAtTime).toHaveBeenCalledWith(659.25, 0.11)
  })

  it('«конец игры» — один нисходящий тон 320 → 140 Гц', () => {
    playSound('gameOver')
    const ctx = MockAudioContext.instances[0]
    expect(ctx.oscillators).toHaveLength(1)
    expect(ctx.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(320, 0)
    expect(ctx.oscillators[0].frequency.exponentialRampToValueAtTime).toHaveBeenCalledWith(140, 0.5)
  })

  it('без AudioContext (jsdom) не бросает ошибок и молчит', () => {
    vi.unstubAllGlobals()
    resetSoundContext()
    expect(() => playSound('eat')).not.toThrow()
    expect(MockAudioContext.instances).toHaveLength(0)
  })
})
