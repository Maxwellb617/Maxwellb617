import type { Lesson } from '../types.ts'

// Unit 3 pinMode slice only. digitalWrite and delay appear so the pinMode
// examples stay real Uno code. This is not a full digital-output unit.
export const UNIT3_LESSONS: Lesson[] = [
  {
    id: 'input-vs-output',
    title: 'INPUT listens, OUTPUT drives',
    minutes: 4,
    intro:
      'pinMode tells a pin what job it has. OUTPUT means the Uno drives the pin: it can push the pin to 5V or to 0V. INPUT means the pin only listens. The Uno reads the voltage that something else puts on the pin, and it does not drive that pin. LED_BUILTIN is the onboard LED. On a standard Uno that LED is pin 13. A clone board may only print 13, so pinMode(13, OUTPUT) names the same pin.',
    analogy:
      'OUTPUT is like a published component: you control it, and it shows your change. INPUT is like a prototype you only inspect: you read what is there, and you do not push a new value into it.',
    exampleCode: `void setup() {
  // The onboard LED pin can be driven by the sketch.
  pinMode(LED_BUILTIN, OUTPUT);
  // A clone may label this pin 13. Same pin on a typical Uno.
  pinMode(13, INPUT);
}

void loop() {
  // Pin jobs are already set. loop() can use them.
}
`,
    exampleCaption: 'LED_BUILTIN is pin 13 on a standard Uno. A clone board may use pin 13.',
    exercises: [
      {
        id: 'u3-mc-output',
        type: 'multiple-choice',
        prompt: 'What does pinMode(LED_BUILTIN, OUTPUT) tell the Uno to do with that pin?',
        choices: [
          { id: 'a', label: 'Drive the pin, so the sketch can turn the onboard LED on or off' },
          { id: 'b', label: 'Only listen, and never change the pin' },
          { id: 'c', label: 'Delete the pin from the board' },
          { id: 'd', label: 'Open Serial Monitor' },
        ],
        answerId: 'a',
        explanation:
          'OUTPUT means the Uno drives the pin. That is the job you want before the sketch tries to switch the onboard LED.',
        analogy: 'Like publishing a component: the board is allowed to change it.',
      },
      {
        id: 'u3-mc-input',
        type: 'multiple-choice',
        prompt: 'What does INPUT mean for a pin?',
        choices: [
          { id: 'a', label: 'The pin only listens. The Uno reads a voltage and does not drive the pin' },
          { id: 'b', label: 'The pin must blink once a second' },
          { id: 'c', label: 'The pin is the same job as OUTPUT' },
          { id: 'd', label: 'INPUT turns the onboard LED on' },
        ],
        answerId: 'a',
        explanation:
          'INPUT is the listening job. A button would use INPUT later. An LED pin needs OUTPUT, because the sketch has to drive it.',
      },
      {
        id: 'u3-fill-pinmode',
        type: 'fill-blank',
        prompt: 'Fill the pin mode that lets the sketch drive the onboard LED.',
        snippet: 'pinMode(LED_BUILTIN, ___);',
        answers: ['OUTPUT'],
        hint: 'The LED pin needs to be driven, not only listened to. The word is all capitals.',
        explanation: 'OUTPUT is the mode that lets the Uno drive the pin. INPUT would only listen.',
      },
    ],
  },
  {
    id: 'pinmode-in-setup',
    title: 'pinMode belongs in setup()',
    minutes: 5,
    intro:
      'setup() runs once when the Uno starts or resets. The pin job only needs to be set that one time. After setup() finishes, loop() can use the pin again and again. If you forget pinMode, the sketch still compiles. On an Uno the pin stays an input. digitalWrite(HIGH) then only turns on a weak internal pull-up, and digitalWrite(LOW) turns that pull-up off. The onboard LED usually stays dark or looks dim, instead of switching fully on and off.',
    analogy:
      'setup() is like setting a layer to visible once before you present. You do not reset that setting on every click. If you never set it, the later clicks have nothing solid to change.',
    exampleCode: `void setup() {
  // Runs once. Set the onboard LED pin as an output.
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // digitalWrite can drive the pin only after that setup job.
  digitalWrite(LED_BUILTIN, HIGH);
}
`,
    exampleCaption: 'pinMode runs once in setup(). The LED line in loop() depends on that job already being set.',
    exercises: [
      {
        id: 'u3-mc-why-setup',
        type: 'multiple-choice',
        prompt: 'Why does pinMode go in setup()?',
        choices: [
          { id: 'a', label: 'setup() runs once, and the pin job only needs to be set one time' },
          { id: 'b', label: 'loop() is not allowed to contain any lines' },
          { id: 'c', label: 'pinMode only works if it is inside a comment' },
          { id: 'd', label: 'setup() runs after every pass of loop()' },
        ],
        answerId: 'a',
        explanation:
          'setup() runs once after power or reset. Set the pin job there. loop() can then use the pin for as long as the board has power.',
      },
      {
        id: 'u3-predict-forgot',
        type: 'predict',
        prompt: 'The sketch compiles, but pinMode is missing. What usually happens to the onboard LED on an Uno?',
        code: `void setup() {
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}`,
        codeCaption: 'This compiles. The missing pinMode is still a bug.',
        choices: [
          { id: 'a', label: 'The LED usually stays dark or looks dim, because the pin is still an input' },
          { id: 'b', label: 'The IDE refuses to upload because pinMode is required to compile' },
          { id: 'c', label: 'The LED blinks normally, because digitalWrite sets the pin mode by itself' },
          { id: 'd', label: 'The board erases setup() and stops' },
        ],
        answerId: 'a',
        explanation:
          'Missing pinMode does not stop the compile. The pin stays an input, so digitalWrite only toggles a weak pull-up. The onboard LED usually does not switch fully on and off.',
      },
      {
        id: 'u3-bug-missing-pinmode',
        type: 'spot-bug',
        prompt: 'This sketch never sets the pin job. Tap the function where pinMode is missing.',
        lines: [
          'void setup() {',
          '}',
          '',
          'void loop() {',
          '  digitalWrite(LED_BUILTIN, HIGH);',
          '}',
        ],
        bugLineIndex: 0,
        explanation:
          'pinMode(LED_BUILTIN, OUTPUT); belongs inside setup(). Without it, loop() tries to drive a pin that is still an input.',
      },
    ],
  },
  {
    id: 'common-first-bugs',
    title: 'Common first bugs',
    minutes: 3,
    intro:
      'Two first bugs are easy to miss because the sketch can still compile. A commented-out line is ignored, even if the line looks correct. A missing pinMode leaves the LED pin as an input, so the onboard LED usually does not switch fully on and off.',
    analogy:
      'A commented-out line is like a sticky note covering the real instruction. A missing pinMode is like forgetting to set a layer to visible before you try to change it.',
    exampleCode: `void setup() {
  // pinMode(LED_BUILTIN, OUTPUT);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
}
`,
    exampleCaption: 'The commented line does nothing. The uncommented pinMode is the line the board runs.',
    exercises: [
      {
        id: 'u3-bug-commented-line',
        type: 'spot-bug',
        prompt: 'Tap the line that looks like pinMode but is only a comment, so the board ignores it.',
        lines: [
          'void setup() {',
          '  // pinMode(LED_BUILTIN, OUTPUT);',
          '}',
          '',
          'void loop() {',
          '  digitalWrite(LED_BUILTIN, HIGH);',
          '}',
        ],
        bugLineIndex: 1,
        explanation:
          'The // makes that whole line a comment. The board never runs pinMode, so the LED pin stays an input.',
      },
      {
        id: 'u3-bug-missing-again',
        type: 'spot-bug',
        prompt: 'pinMode is missing. Tap the setup() line where the pin job should have been set.',
        lines: [
          'void setup() {',
          '}',
          '',
          'void loop() {',
          '  digitalWrite(13, HIGH);',
          '}',
        ],
        bugLineIndex: 0,
        explanation:
          'setup() never calls pinMode. On a typical Uno, pin 13 is the onboard LED. Without pinMode(13, OUTPUT), digitalWrite does not fully drive that pin.',
      },
    ],
  },
]
