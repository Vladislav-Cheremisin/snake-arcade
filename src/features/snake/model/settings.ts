/** Пресеты стартовой скорости: задают базовый интервал тика новой игры. */
export type SpeedPreset = 'calm' | 'normal' | 'fast'

export interface SpeedPresetInfo {
  /** Подпись пресета в UI. */
  label: string
  /** Базовый интервал тика 1-го уровня, мс. */
  baseTickMs: number
}

export const SPEED_PRESET_KEY = 'snake-arcade-speed'

export const DEFAULT_SPEED_PRESET: SpeedPreset = 'normal'

export const SPEED_PRESETS: Record<SpeedPreset, SpeedPresetInfo> = {
  calm: { label: 'Спокойный', baseTickMs: 200 },
  normal: { label: 'Нормальный', baseTickMs: 160 },
  fast: { label: 'Быстрый', baseTickMs: 120 },
}

/** Приводит произвольное значение к допустимому пресету; битое → normal. */
export function normalizeSpeedPreset(value: unknown): SpeedPreset {
  return value === 'calm' || value === 'normal' || value === 'fast'
    ? value
    : DEFAULT_SPEED_PRESET
}

/** Читает пресет из localStorage; безопасен при недоступном/битом хранилище. */
export function loadSpeedPreset(
  storage: Storage = window.localStorage,
): SpeedPreset {
  try {
    return normalizeSpeedPreset(storage.getItem(SPEED_PRESET_KEY))
  } catch {
    return DEFAULT_SPEED_PRESET
  }
}

/** Сохраняет пресет стартовой скорости в localStorage. */
export function saveSpeedPreset(
  preset: SpeedPreset,
  storage: Storage = window.localStorage,
): void {
  storage.setItem(SPEED_PRESET_KEY, preset)
}
