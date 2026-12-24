import type { BuildTask, BuildTrack } from '../builds/types.ts'
import { UNIT4_LESSONS } from './unit4Lessons.ts'

export const LED_BLINK_BUILD_ID = 'uno-led-blink'
export const UNIT4_LESSON_IDS = UNIT4_LESSONS.map((lesson) => lesson.id)
export const LAST_UNIT4_LESSON_ID = UNIT4_LESSON_IDS[UNIT4_LESSON_IDS.length - 1]

export const BUILD_TRACKS: BuildTrack[] = [
  {
    id: 'uno',
    title: 'Inland Uno R3',
    blurb: '5V bench Builds for the board on your desk.',
    open: true,
  },
  {
    id: 'esp32-cyd',
    title: 'ESP32 touchscreen',
    blurb: 'Locked. The 2.8 inch board is 3.3V, and that voltage lesson is not open yet.',
    open: false,
  },
  {
    id: 'pi',
    title: 'Raspberry Pi',
    blurb: 'Locked. No Pi Build is in this slice.',
    open: false,
  },
]

const STARTER = `const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  delay(1000);
  digitalWrite(ledPin, LOW);
  delay(1000);
}
`

// First Uno Build. Wiring was checked against the usual Uno pin 13 path.
// The Inland board itself has not been inspected.
export const BUILDS: BuildTask[] = [
  {
    id: LED_BLINK_BUILD_ID,
    trackId: 'uno',
    title: 'Blink an external LED',
    goal: 'Make an external LED blink about once a second, driven by pin 13.',
    unlock: {
      lessonIds: UNIT4_LESSON_IDS,
      challengeIds: ['unit3-circuit-challenge'],
    },
    board: {
      name: 'Inland Uno R3',
      voltage: '5V',
      reminder:
        'This Build uses the Uno 5V logic pins. Unplug USB before you move a wire. The 3.3V pin is a different supply. Do not use it for this LED.',
    },
    partIds: ['uno', 'breadboard', 'jumper', 'resistor', 'led'],
    extraParts: ['USB cable', 'Computer with the Arduino IDE'],
    steps: [
      {
        n: 1,
        text: 'Unplug the USB cable. Confirm the small LED marked L sits next to pin 13. That onboard LED already has a resistor on the board.',
        highlight: 'onboard',
      },
      {
        n: 2,
        text: 'Plug USB back in only for this check. Upload the starter sketch. The onboard L LED should blink about once a second. The onboard check needs no breadboard.',
        highlight: 'onboard',
      },
      {
        n: 3,
        text: 'Unplug USB again before the breadboard wires. Place the resistor and the LED so each LED leg sits in a different connected row.',
        highlight: 'place',
      },
      {
        n: 4,
        text: 'Connect pin 13 to one end of a 220 ohm or 330 ohm resistor. The resistor has no required direction.',
        highlight: 'pin13',
      },
      {
        n: 5,
        text: 'Connect the other end of the resistor to the LED long leg. If the legs were trimmed and look equal, the flat edge on the LED body marks the short-leg side.',
        highlight: 'anode',
      },
      {
        n: 6,
        text: 'Connect the LED short leg to GND. The path is pin 13, resistor, LED, GND. The resistor stays in series with the LED.',
        highlight: 'gnd',
      },
      {
        n: 7,
        text: 'Check that 5V is not wired to GND, and that the LED is not wired from pin 13 to GND with no resistor. Plug USB in and upload the same sketch. The external LED and the onboard L LED should both blink, because both use pin 13.',
        highlight: 'gnd',
      },
    ],
    diagram: {
      id: 'blink-pin13',
      alt: 'Uno pin 13 connected through a resistor to an LED, then to GND.',
      uncertainty: [
        'The Inland Uno pin labels and the L LED position have not been checked on your board. Confirm 13, GND, and the L LED before you trust the drawing.',
        'Breadboard letters and numbers differ. Follow the electrical path, not one board’s printed holes.',
        'The resistor drawing is only a picture. Use a 220 ohm or 330 ohm resistor. You do not need to read the color bands.',
      ],
    },
    safety: [
      'Unplug USB while you change wires.',
      'Keep a 220 ohm or 330 ohm resistor in series with the external LED.',
      'Never connect the LED from pin 13, or from 5V, to GND with no resistor.',
      'Never connect 5V directly to GND.',
      'If the LED or a wire gets hot, unplug USB and check the path before you plug in again.',
    ],
    starterCode: STARTER,
    wokwiUrl: 'https://wokwi.com/projects/383130389715952641',
    wokwiNote:
      'Opens a public Wokwi Uno blink. That project connects an LED to pin 13 through a 220 ohm resistor, and the sketch uses LED_BUILTIN. On an Uno, LED_BUILTIN is pin 13. This is not a photo of your breadboard.',
    troubleshooting: [
      {
        symptom: 'The external LED stays off.',
        check: 'Unplug USB. Check LED direction, both resistor ends, pin 13, and GND. A backward LED stays off.',
      },
      {
        symptom: 'The LED is dim, or a part feels hot.',
        check: 'Unplug USB. Confirm the resistor is in the path and that 5V is not shorted to GND.',
      },
      {
        symptom: 'The onboard L LED blinks, and the external LED does not.',
        check: 'The sketch is running. The breadboard path is open or the external LED is backward. Recheck pin 13, the resistor, the long leg, and GND.',
      },
      {
        symptom: 'The sketch does not upload.',
        check: 'Use a USB cable that carries data, pick the Uno board and the matching port in the Arduino IDE, and upload again.',
      },
      {
        symptom: 'The blink is too fast to see.',
        check: 'Both delay lines need a wait. delay(1000) is about one second. A missing delay makes the LED switch too fast.',
      },
    ],
    remix: {
      title: 'Faster blink',
      task: 'Keep the same wiring. Change both delay(1000) lines to delay(250). The LED should blink faster, about four times a second.',
    },
    checklist: [
      { id: 'unplug', label: 'I unplugged USB while I moved wires.' },
      { id: 'onboard', label: 'The onboard L LED blinked with the starter sketch.' },
      { id: 'resistor', label: 'The external LED has a 220 ohm or 330 ohm resistor in series.' },
      { id: 'direction', label: 'The long leg faces the resistor, and the short leg faces GND.' },
      { id: 'blink', label: 'The external LED blinks about once a second.' },
    ],
    videoBeats: [
      {
        id: 'hook',
        title: 'Hook',
        say: 'Today the Uno blinks a real LED on the breadboard.',
        show: 'The dark bench, then the Uno and one LED.',
      },
      {
        id: 'parts',
        title: 'Parts',
        say: 'You need the Uno, USB, a breadboard, jumpers, one LED, and a 220 or 330 ohm resistor.',
        show: 'Each part on the bench, one at a time.',
      },
      {
        id: 'voltage',
        title: 'Voltage',
        say: 'This board drives the pins at 5 volts. Unplug USB before any wire moves.',
        show: 'The USB plug coming out, and the 5V and GND labels.',
      },
      {
        id: 'onboard',
        title: 'Onboard check',
        say: 'First the onboard L LED blinks. That LED already has a resistor.',
        show: 'The L LED blinking beside pin 13.',
      },
      {
        id: 'wire-pin',
        title: 'Pin 13',
        say: 'Pin 13 goes to one end of the resistor.',
        show: 'The jumper from pin 13 to the resistor.',
      },
      {
        id: 'wire-led',
        title: 'LED',
        say: 'The other end of the resistor goes to the long leg. The short leg goes to GND.',
        show: 'The LED legs, then the GND jumper.',
      },
      {
        id: 'upload',
        title: 'Upload',
        say: 'Plug USB back in and upload the same sketch.',
        show: 'The Arduino IDE upload, then the board.',
      },
      {
        id: 'success',
        title: 'Success',
        say: 'The external LED blinks about once a second. The onboard LED blinks too, because it shares pin 13.',
        show: 'Both LEDs blinking.',
      },
      {
        id: 'miss',
        title: 'One miss',
        say: 'If only the onboard LED blinks, the breadboard path is open or the LED is backward.',
        show: 'A finger pointing at the LED legs and the resistor.',
      },
      {
        id: 'remix',
        title: 'Remix',
        say: 'Change both delays to 250. The wiring stays the same, and the blink gets faster.',
        show: 'The two delay lines, then the faster blink.',
      },
      {
        id: 'outro',
        title: 'Outro',
        say: 'That is a digital output: the sketch turns pin 13 on and off, and waits.',
        show: 'The blinking LED, then the Trace Build page.',
      },
    ],
    xp: 50,
  },
]

export function getBuild(id: string): BuildTask | undefined {
  return BUILDS.find((build) => build.id === id)
}
