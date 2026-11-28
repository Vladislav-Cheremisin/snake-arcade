/**
 * Чистые функции для работы с рекордом: сравнение счёта с рекордом
 * и персистентность в localStorage. Без привязки к React.
 */
export const BEST_SCORE_KEY = 'snake-arcade-best'

/** Лучший результат: максимум из текущего счёта и сохранённого рекорда. */
export function resolveBestScore(score: number, best: number): number {
  return Math.max(score, best)
}

/** Читает рекорд из localStorage; битые/отрицательные значения → 0. */
export function loadBestScore(storage: Storage = window.localStorage): number {
  const raw = storage.getItem(BEST_SCORE_KEY)
  if (raw === null) {
    return 0
  }
  const value = Number.parseInt(raw, 10)
  return Number.isFinite(value) && value >= 0 ? value : 0
}

/** Сохраняет рекорд в localStorage (целое, не ниже нуля). */
export function saveBestScore(
  score: number,
  storage: Storage = window.localStorage,
): void {
  storage.setItem(BEST_SCORE_KEY, String(Math.max(0, Math.floor(score))))
}
