// Public simulator pages verified to load. Unit 1 does not require wiring.
// The starter is the closest real match for sketch structure.
// The blink project is only a later-skill preview.
export const SIMULATORS = {
  starter: {
    href: 'https://wokwi.com/projects/new/arduino-uno',
    note: 'Opens the real Wokwi Arduino Uno starter. It already has empty setup() and loop(). You do not need to wire an LED.',
  },
  blink: {
    href: 'https://wokwi.com/projects/383130389715952641',
    note: 'Opens a public Wokwi blink project. Blinking an LED is a later skill. Unit 1 only asks you to read the sketch, not to wire it.',
  },
  blinkPinMode: {
    href: 'https://wokwi.com/projects/383130389715952641',
    note: 'Opens a public Wokwi blink project. It uses pinMode(LED_BUILTIN, OUTPUT) in setup(). The same project also shows digitalWrite and delay.',
  },
} as const

export type SimulatorLink = (typeof SIMULATORS)[keyof typeof SIMULATORS]

const UNIT3_LESSON_IDS = new Set(['input-vs-output', 'pinmode-in-setup', 'common-first-bugs'])

export function simulatorForLesson(lessonId: string): SimulatorLink {
  if (UNIT3_LESSON_IDS.has(lessonId)) return SIMULATORS.blinkPinMode
  if (lessonId === 'read-later-blink') return SIMULATORS.blink
  return SIMULATORS.starter
}
