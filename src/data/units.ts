import type { UnitCard } from '../types.ts'

// Unit 1 is playable. Unit 3 is open only for the pinMode lessons.
// Unit 2 and Units 4 through 15 stay locked.
export const UNITS: UnitCard[] = [
  { id: 1, title: 'Sketch structure', blurb: 'setup(), loop(), comments, braces, and semicolons' },
  { id: 2, title: 'Variables and types', blurb: 'Locked for a later slice' },
  { id: 3, title: 'Digital output', blurb: 'pinMode: INPUT, OUTPUT, and why it belongs in setup()' },
  { id: 4, title: 'Digital input', blurb: 'Locked for a later slice' },
  { id: 5, title: 'if/else and logic', blurb: 'Locked for a later slice' },
  { id: 6, title: 'Loops', blurb: 'Locked for a later slice' },
  { id: 7, title: 'Functions', blurb: 'Locked for a later slice' },
  { id: 8, title: 'Analog input', blurb: 'Locked for a later slice' },
  { id: 9, title: 'PWM output', blurb: 'Locked for a later slice' },
  { id: 10, title: 'Serial Monitor', blurb: 'Locked for a later slice' },
  { id: 11, title: 'millis timing', blurb: 'Locked for a later slice' },
  { id: 12, title: 'Arrays', blurb: 'Locked for a later slice' },
  { id: 13, title: 'Libraries', blurb: 'Locked for a later slice' },
  { id: 14, title: 'Displays', blurb: 'Locked for a later slice' },
  { id: 15, title: 'I2C, SPI, and voltage safety', blurb: 'Locked for a later slice' },
]
