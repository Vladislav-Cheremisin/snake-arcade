import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { GameBoard } from './GameBoard'
import { useSnakeStore } from '../../features/snake/store/useSnakeStore'
import { createInitialState } from '../../features/snake/model/logic'
import { BOARD_SIZE } from '../../features/snake/model/constants'

const rng = () => 0.42

describe('GameBoard', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSnakeStore.setState(createInitialState(rng))
  })

  afterEach(() => {
    cleanup()
  })

  it('рендерит доску 20x20, счёт, уровень и рекорд в HUD', () => {
    render(<GameBoard />)
    expect(screen.getByRole('grid')).toBeInTheDocument()
    expect(screen.getByText(`Счёт: 0`)).toBeInTheDocument()
    expect(screen.getByText(`Уровень: 1`)).toBeInTheDocument()
    expect(screen.getByText(`Рекорд: 0`)).toBeInTheDocument()
    expect(document.querySelectorAll('.cell')).toHaveLength(BOARD_SIZE * BOARD_SIZE)
  })

  it('показывает Game Over и перезапускает игру по кнопке', () => {
    render(<GameBoard />)
    act(() => {
      useSnakeStore.setState({ status: 'gameover', score: 7, best: 7 })
    })
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Игра окончена')
    expect(alert).toHaveTextContent('Счёт: 7')
    expect(alert).toHaveTextContent('Рекорд: 7')
    expect(alert).toHaveTextContent('Новый рекорд!')
    fireEvent.click(screen.getByRole('button', { name: 'Начать заново' }))
    const state = useSnakeStore.getState()
    expect(state.status).toBe('playing')
    expect(state.score).toBe(0)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('первая клавиша запускает игру', () => {
    render(<GameBoard />)
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(useSnakeStore.getState().status).toBe('playing')
    expect(useSnakeStore.getState().direction).toBe('up')
  })

  it('свайп по доске запускает игру и меняет направление', () => {
    render(<GameBoard />)
    const board = screen.getByRole('grid')
    fireEvent.touchStart(board, { changedTouches: [{ clientX: 200, clientY: 200 }] })
    fireEvent.touchEnd(board, { changedTouches: [{ clientX: 200, clientY: 260 }] })
    expect(useSnakeStore.getState().status).toBe('playing')
    expect(useSnakeStore.getState().direction).toBe('down')
  })

  it('тап по экранной кнопке запускает игру и меняет направление в сторе', () => {
    render(<GameBoard />)
    fireEvent.click(screen.getByRole('button', { name: 'Вверх' }))
    expect(useSnakeStore.getState().status).toBe('playing')
    expect(useSnakeStore.getState().direction).toBe('up')
    fireEvent.click(screen.getByRole('button', { name: 'Влево' }))
    expect(useSnakeStore.getState().direction).toBe('left')
  })

  it('кнопка паузы в HUD переключает паузу по клику', () => {
    render(<GameBoard />)
    act(() => {
      useSnakeStore.setState({ status: 'playing' })
    })
    fireEvent.click(screen.getByRole('button', { name: 'Пауза' }))
    expect(useSnakeStore.getState().status).toBe('paused')
    expect(screen.getByRole('status')).toHaveTextContent('Пауза')
    fireEvent.click(screen.getAllByRole('button', { name: 'Продолжить' })[0])
    expect(useSnakeStore.getState().status).toBe('playing')
  })

  it('Space переключает паузу во время игры', () => {
    render(<GameBoard />)
    act(() => {
      useSnakeStore.setState({ status: 'playing' })
    })
    fireEvent.keyDown(window, { key: ' ' })
    expect(useSnakeStore.getState().status).toBe('paused')
    fireEvent.keyDown(window, { key: ' ' })
    expect(useSnakeStore.getState().status).toBe('playing')
  })

  it('панель настроек: открытие по шестерёнке, выбор пресета, aria-состояния', () => {
    render(<GameBoard />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Настройки' }))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-label', 'Настройки игры')
    const calm = screen.getByRole('button', { name: 'Спокойный' })
    const normal = screen.getByRole('button', { name: 'Нормальный' })
    const fast = screen.getByRole('button', { name: 'Быстрый' })
    expect(normal).toHaveAttribute('aria-pressed', 'true')
    expect(calm).toHaveAttribute('aria-pressed', 'false')
    expect(fast).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(calm)
    expect(useSnakeStore.getState().speedPreset).toBe('calm')
    expect(calm).toHaveAttribute('aria-pressed', 'true')
    expect(normal).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Escape закрывает панель настроек, игровые клавиши в панели игнорируются', () => {
    render(<GameBoard />)
    fireEvent.click(screen.getByRole('button', { name: 'Настройки' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(useSnakeStore.getState().status).toBe('idle')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('кнопка звука в HUD переключает soundEnabled и aria-pressed', () => {
    render(<GameBoard />)
    const button = screen.getByRole('button', { name: 'Звук' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(button)
    expect(useSnakeStore.getState().soundEnabled).toBe(false)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button).toHaveTextContent('🔇')
    fireEvent.click(button)
    expect(useSnakeStore.getState().soundEnabled).toBe(true)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveTextContent('🔊')
  })
})
