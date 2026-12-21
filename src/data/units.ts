import type { UnitCard } from '../types.ts'

// Approved path order. Unit 2 is listed, but it is not built yet.
// Units 3 and 4 are open so the new circuit and digital-output work can be played.
// Units 5 through 18 stay locked and show a short topic line.
export const UNITS: UnitCard[] = [
  { id: 1, title: 'Sketch structure', blurb: 'setup(), loop(), comments, braces, and semicolons' },
  { id: 2, title: 'Variables and types', blurb: 'Names, values, and the kinds of data a sketch can store' },
  {
    id: 3,
    title: 'Voltage, current, resistance, and a complete circuit',
    blurb: '5V, current, a 220 or 330 ohm resistor, and a closed LED loop',
  },
  { id: 4, title: 'Digital output', blurb: 'pinMode, digitalWrite, and delay' },
  { id: 5, title: 'Buttons and pull-up resistors', blurb: 'A button, a pull-up, and a pin that is not left floating' },
  { id: 6, title: 'Digital input', blurb: 'Reading HIGH or LOW from a pin' },
  { id: 7, title: 'if/else and logic', blurb: 'Choosing a path with if, else, and true or false' },
  { id: 8, title: 'Loops', blurb: 'Repeating a block with for and while' },
  { id: 9, title: 'Functions', blurb: 'Naming a job and calling it from the sketch' },
  { id: 10, title: 'Potentiometers and voltage dividers', blurb: 'A knob that splits a voltage between two points' },
  { id: 11, title: 'Analog input', blurb: 'Reading a range of voltages, not only on or off' },
  { id: 12, title: 'PWM output', blurb: 'Fading an LED by switching a pin on and off quickly' },
  { id: 13, title: 'Serial Monitor', blurb: 'Sending text from the board to the computer' },
  { id: 14, title: 'millis timing', blurb: 'Timing a sketch without stopping everything else' },
  { id: 15, title: 'Arrays', blurb: 'Several values stored together under one name' },
  { id: 16, title: 'Libraries', blurb: 'Using code that someone else already packaged' },
  { id: 17, title: 'Displays', blurb: 'Showing words or numbers on a small screen' },
  { id: 18, title: 'I2C, SPI, and 5V vs 3.3V', blurb: 'Two ways boards talk, and why 5V and 3.3V are not the same' },
]

export const PLAYABLE_UNIT_IDS = new Set([1, 3, 4])
