export type Direction = 'up' | 'down' | 'left' | 'right'

export interface Point {
  x: number
  y: number
}

export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover'

/** Тип генератора случайных чисел: детерминированный rng подаётся в тестах. */
export type Rng = () => number

export interface GameState {
  snake: Point[]
  direction: Direction
  food: Point
  score: number
  /** Съедено яблок за игру — основа пересчёта уровня. */
  applesEaten: number
  /** Текущий уровень: растёт каждые 5 съеденных яблок. */
  level: number
  /** Лучший результат за все игры (персистентен в localStorage). */
  best: number
  status: GameStatus
}
