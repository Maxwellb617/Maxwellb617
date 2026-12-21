import { readJson, writeJson } from './storage.ts'

const MUTE_KEY = 'trace.sound.muted'

export function soundMuted(): boolean {
  return readJson<boolean>(MUTE_KEY, false)
}

export function setSoundMuted(muted: boolean) {
  writeJson(MUTE_KEY, muted)
}

// Soft tones only. A blocked audio context stays silent.
export function playFeedbackSound(kind: 'correct' | 'nudge') {
  if (soundMuted()) return
  const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return
  try {
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = kind === 'correct' ? 660 : 320
    gain.gain.value = 0.0001
    oscillator.connect(gain)
    gain.connect(context.destination)
    const now = context.currentTime
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'correct' ? 0.22 : 0.16))
    oscillator.start(now)
    oscillator.stop(now + 0.24)
    window.setTimeout(() => void context.close(), 400)
  } catch {
    // Autoplay rules can block the first sound. The lesson still works.
  }
}
