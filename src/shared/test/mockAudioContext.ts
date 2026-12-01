import { vi } from 'vitest'

/**
 * Минимальный мок AudioContext: jsdom Web Audio API не реализует,
 * а модуль sound.ts читает конструктор с window лениво — достаточно
 * подставить класс через vi.stubGlobal. Отдельные инстансы доступны
 * через MockAudioContext.instances.
 */

export interface MockAudioParam {
  setValueAtTime: ReturnType<typeof vi.fn>
  exponentialRampToValueAtTime: ReturnType<typeof vi.fn>
}

export interface MockOscillatorNode {
  type: string
  frequency: MockAudioParam
  connect: ReturnType<typeof vi.fn>
  start: ReturnType<typeof vi.fn>
  stop: ReturnType<typeof vi.fn>
}

export interface MockGainNode {
  gain: MockAudioParam
  connect: ReturnType<typeof vi.fn>
}

function createAudioParam(): MockAudioParam {
  return {
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  }
}

export class MockAudioContext {
  static instances: MockAudioContext[] = []

  readonly currentTime = 0
  readonly state: AudioContextState = 'running'
  readonly destination = {}
  readonly oscillators: MockOscillatorNode[] = []
  readonly gains: MockGainNode[] = []

  constructor() {
    MockAudioContext.instances.push(this)
  }

  createOscillator(): MockOscillatorNode {
    const node: MockOscillatorNode = {
      type: 'sine',
      frequency: createAudioParam(),
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }
    this.oscillators.push(node)
    return node
  }

  createGain(): MockGainNode {
    const node: MockGainNode = { gain: createAudioParam(), connect: vi.fn() }
    this.gains.push(node)
    return node
  }

  resume(): Promise<void> {
    return Promise.resolve()
  }
}

/** Подставляет мок AudioContext в глобальную область и сбрасывает список инстансов. */
export function stubAudioContext(): void {
  MockAudioContext.instances = []
  vi.stubGlobal('AudioContext', MockAudioContext)
}
