// Hands-on Unit 3 challenge. Values are beginner-safe for a 5V Uno.
// 220 ohm or 330 ohm both limit a typical small LED to a safe current.
export const CIRCUIT_CHALLENGE = {
  id: 'unit3-circuit-challenge',
  title: 'Build one complete LED circuit',
  parts: 'Inland Uno, USB cable, breadboard, one LED, one 220 ohm or 330 ohm resistor, and jumper wires.',
  steps: [
    'Unplug the USB cable before you move any wire.',
    'Place the resistor and the LED so current has one path: 5V, resistor, LED, GND.',
    'Connect the resistor in series with the LED. 220 ohm or 330 ohm is fine.',
    'Connect the LED long leg toward the resistor and 5V side. Connect the short leg toward GND.',
    'Check that 5V is not wired straight to GND, and that the LED is not wired with no resistor.',
    'Plug USB back in. The LED should light and stay on. No sketch is required for this circuit.',
  ],
  checks: [
    { id: 'unplug', label: 'I unplugged USB while I moved wires.' },
    { id: 'resistor', label: 'I used a 220 ohm or 330 ohm resistor in series with the LED.' },
    { id: 'direction', label: 'The LED long leg faces the 5V side, and the short leg faces GND.' },
    { id: 'loop', label: 'The path is closed: 5V, resistor, LED, and GND. 5V is not shorted to GND.' },
  ],
}
