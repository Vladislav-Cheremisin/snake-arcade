import { SPEED_PRESETS } from './settings'
import type { SpeedPreset } from './settings'

/** Уровень по числу съеденных яблок: каждые 5 яблок — новый уровень. */
export function levelForApples(eaten: number): number {
  return Math.floor(eaten / 5) + 1
}

/** Интервал тика в мс: ускоряется с уровнем от базового тика, минимум 70 мс. */
export function tickMsForLevel(level: number, baseTickMs = 160): number {
  return Math.max(70, baseTickMs - (level - 1) * 12)
}

/** Интервал тика для пресета скорости: прогрессия строится от его базового тика. */
export function tickMsForPreset(level: number, preset: SpeedPreset): number {
  return tickMsForLevel(level, SPEED_PRESETS[preset].baseTickMs)
}
