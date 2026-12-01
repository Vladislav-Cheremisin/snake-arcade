/**
 * Синтез коротких звуковых сигналов через Web Audio API — без аудиофайлов.
 * AudioContext создаётся лениво, по первому вызову playSound (обычно это
 * первый жест пользователя, что снимает ограничение autoplay-политик),
 * и безопасно деградирует там, где API недоступен (например, в jsdom).
 */
export type SoundEvent = 'eat' | 'levelUp' | 'gameOver'

export const SOUND_ENABLED_KEY = 'snake-arcade-sound'

/** Читает настройку звука из localStorage; по умолчанию (и при битых значениях) — включён. */
export function loadSoundEnabled(storage: Storage = window.localStorage): boolean {
  return storage.getItem(SOUND_ENABLED_KEY) !== '0'
}

/** Сохраняет настройку звука в localStorage ('1' — включён, '0' — выключен). */
export function saveSoundEnabled(
  enabled: boolean,
  storage: Storage = window.localStorage,
): void {
  storage.setItem(SOUND_ENABLED_KEY, enabled ? '1' : '0')
}

type AudioContextConstructor = typeof AudioContext

let context: AudioContext | null = null
let unavailable = false

/** Конструктор AudioContext или null, если API недоступен (jsdom, старые браузеры). */
function resolveConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') {
    return null
  }
  const candidate = (
    window as Window & { AudioContext?: AudioContextConstructor }
  ).AudioContext
  return typeof candidate === 'function' ? candidate : null
}

/** Лениво создаёт (и кэширует) AudioContext; null, если создать невозможно. */
function getContext(): AudioContext | null {
  if (context) {
    return context
  }
  if (unavailable) {
    return null
  }
  const Constructor = resolveConstructor()
  if (!Constructor) {
    unavailable = true
    return null
  }
  try {
    context = new Constructor()
  } catch {
    unavailable = true
    return null
  }
  return context
}

interface ToneOptions {
  /** Начальная частота, Гц. */
  frequency: number
  /** Если задана — плавный глайд frequency → endFrequency за время тона. */
  endFrequency?: number
  /** Сдвиг старта относительно currentTime, сек (для последовательностей тонов). */
  delay?: number
  /** Длительность, сек. */
  duration: number
  type?: OscillatorType
  volume?: number
}

/** Один тон: осциллятор + огибающая с экспоненциальным затуханием до ~тишины. */
function tone(ctx: AudioContext, options: ToneOptions): void {
  const {
    frequency,
    endFrequency,
    delay = 0,
    duration,
    type = 'square',
    volume = 0.08,
  } = options
  const start = ctx.currentTime + delay
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  if (endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration)
  }
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(gain)
  gain.connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + duration)
}

/** Проигрывает короткий синтезированный сигнал игрового события; безопасен в jsdom. */
export function playSound(event: SoundEvent): void {
  const ctx = getContext()
  if (!ctx) {
    return
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined)
  }
  switch (event) {
    case 'eat':
      // Короткий восходящий бип: 440 → 660 Гц.
      tone(ctx, { frequency: 440, endFrequency: 660, duration: 0.12 })
      break
    case 'levelUp':
      // Два тона вверх: до → ми.
      tone(ctx, { frequency: 523.25, duration: 0.1 })
      tone(ctx, { frequency: 659.25, delay: 0.11, duration: 0.12 })
      break
    case 'gameOver':
      // Протяжный нисходящий тон: 320 → 140 Гц.
      tone(ctx, {
        frequency: 320,
        endFrequency: 140,
        duration: 0.5,
        type: 'sawtooth',
        volume: 0.1,
      })
      break
  }
}

/** Сбрасывает кэшированный AudioContext (используется в тестах). */
export function resetSoundContext(): void {
  context = null
  unavailable = false
}
