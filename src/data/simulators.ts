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
} as const

export type SimulatorLink = (typeof SIMULATORS)[keyof typeof SIMULATORS]

export function simulatorForLesson(lessonId: string): SimulatorLink {
  return lessonId === 'read-later-blink' ? SIMULATORS.blink : SIMULATORS.starter
}
