/** Уровень по числу съеденных яблок: каждые 5 яблок — новый уровень. */
export function levelForApples(eaten: number): number {
  return Math.floor(eaten / 5) + 1
}

/** Интервал тика в мс: ускоряется с уровнем, но не ниже 70 мс. */
export function tickMsForLevel(level: number): number {
  return Math.max(70, 160 - (level - 1) * 12)
}
