import { create } from 'zustand'
import { loadBestScore, saveBestScore } from '../model/bestScore'
import {
  canChangeDirection,
  createInitialState,
  step,
} from '../model/logic'
import type { Direction, Rng } from '../model/types'

export interface SnakeStore extends ReturnType<typeof createInitialState> {
  start: () => void
  restart: () => void
  changeDirection: (direction: Direction) => void
  togglePause: () => void
  tick: (rng?: Rng) => void
}

export const useSnakeStore = create<SnakeStore>((set, get) => ({
  ...createInitialState(Math.random, loadBestScore()),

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

  tick: (rng?: Rng) => {
    const prev = get()
    const next = step(prev, rng ?? Math.random)
    // step чистый и не трогает storage — сохраняем рекорд здесь, при изменении.
    if (next.best !== prev.best) {
      saveBestScore(next.best)
    }
    set(next)
  },
}))
