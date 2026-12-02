import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSnakeStore } from './useSnakeStore'
import { createInitialState } from '../model/logic'
import { BEST_SCORE_KEY } from '../model/bestScore'
import { tickMsForPreset } from '../model/levels'
import { SPEED_PRESET_KEY } from '../model/settings'
import { resetSoundContext, SOUND_ENABLED_KEY } from '../model/sound'
import {
  MockAudioContext,
  stubAudioContext,
} from '../../../shared/test/mockAudioContext'

const rng = () => 0.42

describe('useSnakeStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSnakeStore.setState(createInitialState(rng))
  })

  it('start переводит игру из idle в playing', () => {
    expect(useSnakeStore.getState().status).toBe('idle')
    useSnakeStore.getState().start()
    expect(useSnakeStore.getState().status).toBe('playing')
  })

  it('поедание еды увеличивает счёт и длину змейки', () => {
    const before = useSnakeStore.getState()
    const lengthBefore = before.snake.length
    // Кладём еду прямо перед головой (движение вправо).
    useSnakeStore.setState({
      status: 'playing',
      food: { x: before.snake[0].x + 1, y: before.snake[0].y },
    })
    useSnakeStore.getState().tick(rng)
    const after = useSnakeStore.getState()
    expect(after.score).toBe(10)
    expect(after.snake).toHaveLength(lengthBefore + 1)
  })

  it('tick после 5-го яблока поднимает уровень до 2', () => {
    const before = useSnakeStore.getState()
    useSnakeStore.setState({
      status: 'playing',
      applesEaten: 4,
      level: 1,
      food: { x: before.snake[0].x + 1, y: before.snake[0].y },
    })
    useSnakeStore.getState().tick(rng)
    const after = useSnakeStore.getState()
    expect(after.applesEaten).toBe(5)
    expect(after.level).toBe(2)
  })

  it('changeDirection запрещает разворот на 180°', () => {
    useSnakeStore.getState().changeDirection('left')
    expect(useSnakeStore.getState().direction).toBe('right')
    useSnakeStore.getState().changeDirection('up')
    expect(useSnakeStore.getState().direction).toBe('up')
  })

  it('restart сбрасывает счёт и запускает игру заново', () => {
    useSnakeStore.setState({ score: 5, status: 'gameover', best: 40 })
    useSnakeStore.getState().restart()
    const state = useSnakeStore.getState()
    expect(state.status).toBe('playing')
    expect(state.score).toBe(0)
    expect(state.best).toBe(40)
    expect(state.snake).toHaveLength(3)
  })

  it('game over с новым рекордом сохраняет его в localStorage', () => {
    useSnakeStore.setState({
      status: 'playing',
      score: 30,
      best: 10,
      snake: [
        { x: 19, y: 5 },
        { x: 18, y: 5 },
        { x: 17, y: 5 },
      ],
    })
    useSnakeStore.getState().tick(rng)
    const state = useSnakeStore.getState()
    expect(state.status).toBe('gameover')
    expect(state.best).toBe(30)
    expect(window.localStorage.getItem(BEST_SCORE_KEY)).toBe('30')
  })

  it('gameover без рекорда не перезаписывает сохранённый', () => {
    window.localStorage.setItem(BEST_SCORE_KEY, '100')
    useSnakeStore.setState({
      status: 'playing',
      score: 20,
      best: 100,
      snake: [
        { x: 19, y: 5 },
        { x: 18, y: 5 },
        { x: 17, y: 5 },
      ],
    })
    useSnakeStore.getState().tick(rng)
    const state = useSnakeStore.getState()
    expect(state.status).toBe('gameover')
    expect(state.best).toBe(100)
    expect(window.localStorage.getItem(BEST_SCORE_KEY)).toBe('100')
  })

  it('togglePause переключает playing <-> paused', () => {
    useSnakeStore.getState().start()
    useSnakeStore.getState().togglePause()
    expect(useSnakeStore.getState().status).toBe('paused')
    useSnakeStore.getState().togglePause()
    expect(useSnakeStore.getState().status).toBe('playing')
  })

  it('togglePause игнорируется в idle и gameover', () => {
    expect(useSnakeStore.getState().status).toBe('idle')
    useSnakeStore.getState().togglePause()
    expect(useSnakeStore.getState().status).toBe('idle')
    useSnakeStore.setState({ status: 'gameover' })
    useSnakeStore.getState().togglePause()
    expect(useSnakeStore.getState().status).toBe('gameover')
  })

  it('tick в паузе не двигает змейку и не меняет счёт', () => {
    useSnakeStore.getState().start()
    useSnakeStore.getState().togglePause()
    const snakeBefore = useSnakeStore.getState().snake.map((s) => ({ ...s }))
    const scoreBefore = useSnakeStore.getState().score
    useSnakeStore.getState().tick(rng)
    const after = useSnakeStore.getState()
    expect(after.status).toBe('paused')
    expect(after.snake).toEqual(snakeBefore)
    expect(after.score).toBe(scoreBefore)
  })

  it('toggleSound переключает флаг и сохраняет его в localStorage', () => {
    expect(useSnakeStore.getState().soundEnabled).toBe(true)
    useSnakeStore.getState().toggleSound()
    expect(useSnakeStore.getState().soundEnabled).toBe(false)
    expect(window.localStorage.getItem(SOUND_ENABLED_KEY)).toBe('0')
    useSnakeStore.getState().toggleSound()
    expect(useSnakeStore.getState().soundEnabled).toBe(true)
    expect(window.localStorage.getItem(SOUND_ENABLED_KEY)).toBe('1')
  })

  it('setSpeedPreset сохраняет пресет в localStorage', () => {
    useSnakeStore.getState().setSpeedPreset('fast')
    expect(useSnakeStore.getState().speedPreset).toBe('fast')
    expect(window.localStorage.getItem(SPEED_PRESET_KEY)).toBe('fast')
  })

  it('новая игра берёт базовый тик выбранного пресета', () => {
    useSnakeStore.getState().setSpeedPreset('calm')
    useSnakeStore.getState().restart()
    const state = useSnakeStore.getState()
    expect(state.status).toBe('playing')
    expect(tickMsForPreset(state.level, state.speedPreset)).toBe(200)
  })

  it('поедание яблока играет звук, только если звук включён', () => {
    stubAudioContext()
    resetSoundContext()
    const feed = () => {
      const s = useSnakeStore.getState()
      useSnakeStore.setState({
        status: 'playing',
        food: { x: s.snake[0].x + 1, y: s.snake[0].y },
      })
      useSnakeStore.getState().tick(rng)
    }
    useSnakeStore.setState({ soundEnabled: true })
    feed()
    expect(MockAudioContext.instances[0]?.oscillators.length).toBeGreaterThan(0)
    MockAudioContext.instances = []
    useSnakeStore.setState({ soundEnabled: false })
    feed()
    expect(MockAudioContext.instances).toHaveLength(0)
    vi.unstubAllGlobals()
    resetSoundContext()
    useSnakeStore.setState({ soundEnabled: true })
  })
})
