import { create } from 'zustand'
import { loadBestScore, saveBestScore } from '../model/bestScore'
import {
  loadSpeedPreset,
  saveSpeedPreset,
} from '../model/settings'
import type { SpeedPreset } from '../model/settings'
import {
  loadSoundEnabled,
  playSound,
  saveSoundEnabled,
} from '../model/sound'
import {
  canChangeDirection,
  createInitialState,
  step,
} from '../model/logic'
import type { Direction, Rng } from '../model/types'

export interface SnakeStore extends ReturnType<typeof createInitialState> {
  soundEnabled: boolean
  speedPreset: SpeedPreset
  start: () => void
  restart: () => void
  changeDirection: (direction: Direction) => void
  togglePause: () => void
  toggleSound: () => void
  setSpeedPreset: (preset: SpeedPreset) => void
  tick: (rng?: Rng) => void
}

export const useSnakeStore = create<SnakeStore>((set, get) => ({
  ...createInitialState(Math.random, loadBestScore()),
  soundEnabled: loadSoundEnabled(),
  speedPreset: loadSpeedPreset(),

  start: () => {
    if (get().status === 'idle') {
      set({ status: 'playing' })
    }
  },

  restart: () => {
    set({ ...createInitialState(Math.random, get().best), status: 'playing' })
  },

  changeDirection: (direction: Direction) => {
    const { direction: current, status } = get()
    if (status === 'gameover') {
      return
    }
    if (!canChangeDirection(current, direction)) {
      return
    }
    set({ direction })
  },

  togglePause: () => {
    const { status } = get()
    if (status === 'playing') {
      set({ status: 'paused' })
    } else if (status === 'paused') {
      set({ status: 'playing' })
    }
  },

  toggleSound: () => {
    const soundEnabled = !get().soundEnabled
    saveSoundEnabled(soundEnabled)
    set({ soundEnabled })
  },

  // Тик новой игры выводится из speedPreset в GameBoard (tickMsForPreset):
  // смена пресета здесь — и старт/рестарт подхватывают её автоматически.
  setSpeedPreset: (preset) => {
    saveSpeedPreset(preset)
    set({ speedPreset: preset })
  },

  tick: (rng?: Rng) => {
    const prev = get()
    const next = step(prev, rng ?? Math.random)
    // step чистый и не трогает storage — сохраняем рекорд здесь, при изменении.
    if (next.best !== prev.best) {
      saveBestScore(next.best)
    }
    // Звук — тоже побочный эффект тика: сравниваем prev/next и играем событие.
    // Сработавший только из 'playing': на gameover/паузе повторных сигналов нет.
    if (prev.soundEnabled && prev.status === 'playing') {
      if (next.status === 'gameover') {
        playSound('gameOver')
      } else if (next.applesEaten > prev.applesEaten) {
        playSound(next.level > prev.level ? 'levelUp' : 'eat')
      }
    }
    set(next)
  },
}))
