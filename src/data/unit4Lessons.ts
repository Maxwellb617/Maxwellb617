import type { Lesson } from '../types.ts'
import { UNIT3_LESSONS } from './unit3Lessons.ts'

const PINMODE_LESSONS = UNIT3_LESSONS.filter((lesson) => lesson.id !== 'common-first-bugs').map((lesson) => {
  if (lesson.id !== 'input-vs-output') return lesson
  return {
    ...lesson,
    intro:
      'pinMode tells a pin what job it has. OUTPUT means the Uno drives the pin: it can push the pin to 5V or to 0V. INPUT means the pin only listens. The Uno reads the voltage that something else puts on the pin, and it does not drive that pin. LED_BUILTIN is the onboard LED. Micro Center’s Inland UNO R3 page lists LED_BUILTIN as D13, and says the built-in LED is driven by pin 13. I have not inspected your board, so treat pin 13 as the usual Uno mapping and confirm the LED marked L sits next to pin 13. The onboard LED already has a resistor on the board.',
    exampleCode: `void setup() {
  // The onboard LED pin can be driven by the sketch.
  pinMode(LED_BUILTIN, OUTPUT);
  // Pin 2 is only an INPUT example. Button wiring comes later.
  pinMode(2, INPUT);
}

void loop() {
  // Pin jobs are already set. loop() can use them.
}
`,
    exampleCaption: 'LED_BUILTIN is usually pin 13 on an Uno. The Inland UNO R3 page lists D13. Confirm the L LED on your board.',
  }
})

const COMMON_BUGS = UNIT3_LESSONS.find((lesson) => lesson.id === 'common-first-bugs')

// Unit 4 finishes digital output: pinMode, digitalWrite, and delay.
export const UNIT4_LESSONS: Lesson[] = [
  ...PINMODE_LESSONS,
  {
    id: 'digitalwrite-high-low',
    title: 'digitalWrite sets HIGH or LOW',
    minutes: 4,
    intro:
      'After pinMode sets a pin as OUTPUT, digitalWrite chooses the level. digitalWrite(LED_BUILTIN, HIGH) puts about 5V on that pin. digitalWrite(LED_BUILTIN, LOW) puts about 0V on that pin. On a typical Uno, HIGH turns the onboard LED on and LOW turns it off. The onboard LED already has a resistor, so this lesson does not ask you to add an external LED. An external LED still needs its own 220 ohm or 330 ohm resistor, from the circuit unit.',
    analogy:
      'HIGH and LOW are like a published state with only two values. digitalWrite is the action that sets that state.',
    exampleCode: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  digitalWrite(LED_BUILTIN, LOW);
}
`,
    exampleCaption: 'HIGH and LOW only drive the pin after pinMode has set it as OUTPUT.',
    partIds: ['led', 'uno'],
    exercises: [
      {
        id: 'u4-mc-high',
        type: 'multiple-choice',
        prompt: 'On a typical Uno, what does digitalWrite(LED_BUILTIN, HIGH) do after pinMode set that pin as OUTPUT?',
        choices: [
          { id: 'a', label: 'It puts about 5V on the pin, and the onboard LED turns on' },
          { id: 'b', label: 'It deletes setup()' },
          { id: 'c', label: 'It sets the pin to INPUT' },
          { id: 'd', label: 'It waits one second' },
        ],
        answerId: 'a',
        explanation: 'HIGH is the on level for the onboard LED on a typical Uno. LOW is the off level.',
      },
      {
        id: 'u4-fill-low',
        type: 'fill-blank',
        prompt: 'Fill in the level that turns the onboard LED off.',
        snippet: 'digitalWrite(LED_BUILTIN, ___);',
        answers: ['LOW'],
        hint: 'The off level is the opposite of HIGH. Use all capitals.',
        explanation: 'LOW puts about 0V on the pin. On a typical Uno that turns the onboard LED off.',
      },
    ],
  },
  {
    id: 'delay-waits',
    title: 'delay waits in milliseconds',
    minutes: 4,
    intro:
      'delay pauses the sketch. The number is milliseconds. delay(1000) waits about one second. delay(500) waits about half a second. While delay is running, the sketch does not move on to the next line. A blink needs the wait. Without delay, the LED can switch so fast that it looks stuck on.',
    analogy:
      'delay is like holding a frame before the next click. The number is how long the hold lasts, in milliseconds.',
    exampleCode: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
`,
    exampleCaption: 'Each delay(1000) waits about one second. This is the usual onboard blink.',
    exercises: [
      {
        id: 'u4-mc-delay',
        type: 'multiple-choice',
        prompt: 'What does delay(1000) do?',
        choices: [
          { id: 'a', label: 'It pauses the sketch for about 1000 milliseconds, which is about one second' },
          { id: 'b', label: 'It waits 1000 seconds' },
          { id: 'c', label: 'It sets the pin as OUTPUT' },
          { id: 'd', label: 'It turns the resistor into 1000 ohms' },
        ],
        answerId: 'a',
        explanation: 'delay counts milliseconds. 1000 milliseconds is about one second.',
      },
      {
        id: 'u4-predict-no-delay',
        type: 'predict',
        prompt: 'The blink sketch has no delay. What do you usually see?',
        code: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  digitalWrite(LED_BUILTIN, LOW);
}`,
        choices: [
          { id: 'a', label: 'The LED switches so fast that the blink is hard to see' },
          { id: 'b', label: 'The sketch refuses to compile' },
          { id: 'c', label: 'delay is added automatically' },
          { id: 'd', label: 'The board changes pin 13 to pin 2' },
        ],
        answerId: 'a',
        explanation: 'Without delay, loop() turns the LED on and off as fast as the board can. The pause is what makes a visible blink.',
      },
    ],
  },
  ...(COMMON_BUGS ? [COMMON_BUGS] : []),
]
