import { useCallback, useEffect, useRef, useState } from 'react'
import { useSnakeStore } from '../../features/snake/store/useSnakeStore'
import type { Direction } from '../../features/snake/model/types'
import { BOARD_SIZE } from '../../features/snake/model/constants'
import { tickMsForPreset } from '../../features/snake/model/levels'
import { SPEED_PRESETS } from '../../features/snake/model/settings'
import type { SpeedPreset } from '../../features/snake/model/settings'
import { useInterval } from '../../shared/hooks/useInterval'
import { useSwipe } from '../../shared/hooks/useSwipe'
import './GameBoard.css'

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
  W: 'up',
  S: 'down',
  A: 'left',
  D: 'right',
}

function cellIndex(x: number, y: number): number {
  return y * BOARD_SIZE + x
}

export function GameBoard() {
  const snake = useSnakeStore((state) => state.snake)
  const food = useSnakeStore((state) => state.food)
  const score = useSnakeStore((state) => state.score)
  const level = useSnakeStore((state) => state.level)
  const best = useSnakeStore((state) => state.best)
  const status = useSnakeStore((state) => state.status)
  const start = useSnakeStore((state) => state.start)
  const restart = useSnakeStore((state) => state.restart)
  const changeDirection = useSnakeStore((state) => state.changeDirection)
  const togglePause = useSnakeStore((state) => state.togglePause)
  const soundEnabled = useSnakeStore((state) => state.soundEnabled)
  const toggleSound = useSnakeStore((state) => state.toggleSound)
  const speedPreset = useSnakeStore((state) => state.speedPreset)
  const setSpeedPreset = useSnakeStore((state) => state.setSpeedPreset)
  const tick = useSnakeStore((state) => state.tick)
  const boardRef = useRef<HTMLDivElement>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const applyDirection = useCallback(
    (direction: Direction) => {
      start()
      changeDirection(direction)
    },
    [start, changeDirection],
  )

  useSwipe(boardRef, applyDirection)

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
        return
      }
      // Пока открыта панель настроек — игровые клавиши не обрабатываем.
      if (settingsOpen) {
        return
      }
      if (event.key === ' ' || event.key === 'p' || event.key === 'P') {
        event.preventDefault()
        togglePause()
        return
      }
      const direction = KEY_TO_DIRECTION[event.key]
      if (!direction) {
        return
      }
      event.preventDefault()
      applyDirection(direction)
    },
    [applyDirection, togglePause, settingsOpen],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && useSnakeStore.getState().status === 'playing') {
        useSnakeStore.getState().togglePause()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  useInterval(tick, status === 'playing' ? tickMsForPreset(level, speedPreset) : null)

  const snakeCells = new Set(snake.map((segment) => cellIndex(segment.x, segment.y)))
  const headCell = cellIndex(snake[0].x, snake[0].y)
  const foodCell = cellIndex(food.x, food.y)

  const cells = Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => {
    let className = 'cell'
    if (index === foodCell) {
      className += ' cell--food'
    }
    if (snakeCells.has(index)) {
      className += index === headCell ? ' cell--head' : ' cell--snake'
    }
    return <div key={index} className={className} />
  })

  return (
    <section className="game">
      <header className="game__hud">
        <span className="game__score">Счёт: {score}</span>
        <span className="game__level">Уровень: {level}</span>
        <span className="game__best">Рекорд: {best}</span>
        <button
          type="button"
          className="game__pause"
          onClick={togglePause}
          disabled={status !== 'playing' && status !== 'paused'}
          aria-pressed={status === 'paused'}
        >
          {status === 'paused' ? 'Продолжить' : 'Пауза'}
        </button>
        <button
          type="button"
          className="game__sound"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label="Звук"
        >
          <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
        </button>
        <button
          type="button"
          className="game__settings-open"
          onClick={() => setSettingsOpen(true)}
          aria-label="Настройки"
          aria-haspopup="dialog"
        >
          <span aria-hidden="true">⚙️</span>
        </button>
        {status === 'idle' && (
          <span className="game__hint">Нажмите стрелку, WASD или свайпните, чтобы начать</span>
        )}
      </header>
      <div
        className="game__board"
        role="grid"
        aria-label="Игровое поле змейки"
        ref={boardRef}
      >
        {cells}
        {status === 'paused' && (
          <div className="game__overlay" role="status">
            <h2 className="game__pause-title">Пауза</h2>
            <button type="button" className="game__restart" onClick={togglePause}>
              Продолжить
            </button>
          </div>
        )}
        {status === 'gameover' && (
          <div className="game__overlay" role="alert">
            <h2 className="game__over-title">Игра окончена</h2>
            <p className="game__over-score">Счёт: {score}</p>
            <p className="game__over-score">Рекорд: {best}</p>
            {score > 0 && score >= best && (
              <p className="game__over-record">Новый рекорд!</p>
            )}
            <button type="button" className="game__restart" onClick={restart}>
              Начать заново
            </button>
          </div>
        )}
        {settingsOpen && (
          <div
            className="game__overlay game__settings"
            role="dialog"
            aria-label="Настройки игры"
          >
            <h2 className="game__settings-title">Скорость игры</h2>
            <div
              className="game__settings-presets"
              role="group"
              aria-label="Стартовая скорость"
            >
              {(Object.keys(SPEED_PRESETS) as SpeedPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="game__settings-preset"
                  aria-pressed={speedPreset === preset}
                  onClick={() => setSpeedPreset(preset)}
                >
                  {SPEED_PRESETS[preset].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="game__restart"
              onClick={() => setSettingsOpen(false)}
            >
              Закрыть
            </button>
          </div>
        )}
      </div>
      <div className="game__controls" aria-label="Экранные кнопки направления">
        <button type="button" className="game__pad-btn game__pad-btn--up" aria-label="Вверх" onClick={() => applyDirection('up')}>
          ↑
        </button>
        <button type="button" className="game__pad-btn game__pad-btn--left" aria-label="Влево" onClick={() => applyDirection('left')}>
          ←
        </button>
        <button type="button" className="game__pad-btn game__pad-btn--right" aria-label="Вправо" onClick={() => applyDirection('right')}>
          →
        </button>
        <button type="button" className="game__pad-btn game__pad-btn--down" aria-label="Вниз" onClick={() => applyDirection('down')}>
          ↓
        </button>
      </div>
    </section>
  )
}
