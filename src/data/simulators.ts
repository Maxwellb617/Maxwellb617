// Public simulator pages verified to load.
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
    note: 'Opens a public Wokwi blink project. It uses pinMode, digitalWrite, and delay. The project also shows an LED and a resistor.',
  },
  circuit: {
    href: 'https://wokwi.com/projects/383130389715952641',
    note: 'Opens a public Wokwi project with an Uno, an LED, and a resistor. That project drives the LED from a pin. Your Unit 3 challenge uses the 5V and GND pins instead.',
  },
} as const

export type SimulatorLink = (typeof SIMULATORS)[keyof typeof SIMULATORS]

const UNIT4_LESSON_IDS = new Set([
  'input-vs-output',
  'pinmode-in-setup',
  'digitalwrite-high-low',
  'delay-waits',
  'common-first-bugs',
])

const UNIT3_LESSON_IDS = new Set(['voltage-push', 'current-flow', 'resistance-limits', 'complete-circuit'])

export function simulatorForLesson(lessonId: string): SimulatorLink {
  if (UNIT4_LESSON_IDS.has(lessonId)) return SIMULATORS.blinkPinMode
  if (UNIT3_LESSON_IDS.has(lessonId)) return SIMULATORS.circuit
  if (lessonId === 'read-later-blink') return SIMULATORS.blink
  return SIMULATORS.starter
}
