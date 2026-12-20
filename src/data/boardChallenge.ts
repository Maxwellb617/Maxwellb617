import { BLINK_SKETCH } from './blinkSketch.ts'

// End-of-unit board challenge: read a blink sketch and match each line.
// Wiring is intentionally none. The LED circuit is a later unit.
export const BOARD_CHALLENGE = {
  id: 'unit1-board-challenge',
  title: 'Board challenge: read the blink sketch',
  wiring: 'None yet. Read the sketch. The LED circuit comes in a later unit.',
  note: 'This blink sketch is a preview of later skills: pinMode, digitalWrite, and delay. In Unit 1 you only match each line to its job.',
  sketch: BLINK_SKETCH,
  pairs: [
    { id: 'c1', code: '// Preview of a sketch you will write later.', behavior: 'A comment. The board ignores this line.' },
    { id: 'c2', code: 'void setup() {', behavior: 'Starts the function that runs once, and opens its block.' },
    { id: 'c3', code: 'pinMode(LED_BUILTIN, OUTPUT);', behavior: 'Later skill: prepare the onboard LED pin so it can be an output.' },
    { id: 'c4', code: 'void loop() {', behavior: 'Starts the function that repeats, and opens its block.' },
    { id: 'c5', code: 'digitalWrite(LED_BUILTIN, HIGH);', behavior: 'Later skill: turn the onboard LED on.' },
    { id: 'c6', code: 'delay(1000);', behavior: 'Later skill: wait about one second.' },
    { id: 'c7', code: 'digitalWrite(LED_BUILTIN, LOW);', behavior: 'Later skill: turn the onboard LED off.' },
  ],
}
