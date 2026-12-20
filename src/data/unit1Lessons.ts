import type { Lesson } from '../types.ts'
import { BLINK_SKETCH, EMPTY_SKETCH } from './blinkSketch.ts'

// Unit 1 lessons. Each one is meant to take about 3 to 5 minutes.
// Teach only setup(), loop(), comments, semicolons, and braces.
export const UNIT1_LESSONS: Lesson[] = [
  {
    id: 'what-is-a-sketch',
    title: 'A sketch is the board’s file',
    minutes: 4,
    intro:
      'An Arduino program is called a sketch. You write it on a computer, then upload it to the Uno. After that, the board follows those instructions even if you unplug the USB cable from the computer, as long as the board still has power.',
    analogy:
      'Think of a sketch like a Figma file for hardware. The file is not the gadget yet. Uploading is like handing the file to a teammate who will actually build it.',
    exercises: [
      {
        id: 'u1-mc-sketch-name',
        type: 'multiple-choice',
        prompt: 'What do makers usually call an Arduino program?',
        choices: [
          { id: 'a', label: 'A frame' },
          { id: 'b', label: 'A sketch' },
          { id: 'c', label: 'A stylesheet' },
          { id: 'd', label: 'A breadboard' },
        ],
        answerId: 'b',
        explanation:
          'Arduino calls the program a sketch. You will write sketches, save them, and upload them to the board.',
        analogy: 'Same idea as naming a design file: the name tells you what kind of work lives there.',
      },
      {
        id: 'u1-mc-upload',
        type: 'multiple-choice',
        prompt: 'After a sketch is uploaded, where do the instructions run?',
        choices: [
          { id: 'a', label: 'Only inside the Arduino IDE window' },
          { id: 'b', label: 'On the Uno board itself' },
          { id: 'c', label: 'On the breadboard wires' },
          { id: 'd', label: 'In the USB cable' },
        ],
        answerId: 'b',
        explanation:
          'The IDE is the editor. The board is the computer that runs the sketch. The cable is mostly for power and uploading.',
      },
    ],
  },
  {
    id: 'setup-runs-once',
    title: 'setup() runs once',
    minutes: 4,
    intro:
      'Every Arduino sketch needs two special functions. setup() runs one time, right after the board starts or resets. Use it for jobs that should happen at the beginning.',
    analogy:
      'setup() is like opening a file and setting the canvas size. You do that once, not on every click.',
    exampleCode: `void setup() {
  // This block runs one time
}

void loop() {
  // We will talk about loop() next
}
`,
    exampleCaption: 'The empty structure of a sketch. Comments explain the jobs. You are not wiring anything yet.',
    preview: 'setup-loop',
    exercises: [
      {
        id: 'u1-fill-setup',
        type: 'fill-blank',
        prompt: 'Fill in the name of the function that runs once at the start.',
        snippet: `void ___() {
  // runs once
}`,
        answers: ['setup'],
        hint: 'The name is a common English word for getting ready.',
        explanation:
          'The function is named setup. Arduino looks for that exact name. Capital letters matter: Setup is not the same as setup.',
      },
      {
        id: 'u1-predict-first',
        type: 'predict',
        prompt: 'You press reset on the Uno. Which function runs first?',
        code: EMPTY_SKETCH,
        codeCaption: 'A valid empty sketch. It compiles, and the board sits quietly.',
        choices: [
          { id: 'a', label: 'loop(), because it repeats' },
          { id: 'b', label: 'setup(), because it is the start job' },
          { id: 'c', label: 'Both at the same time' },
          { id: 'd', label: 'Neither, until you open Serial Monitor' },
        ],
        answerId: 'b',
        explanation:
          'On start or reset, the board runs setup() once. Only after setup() finishes does loop() begin.',
        analogy: 'Like a prototype: first you set up the artboard, then you click through the flow.',
      },
    ],
  },
  {
    id: 'loop-repeats',
    title: 'loop() repeats forever',
    minutes: 4,
    intro:
      'loop() starts after setup() and then runs again and again. If loop() is empty, the board still repeats that empty job very quickly. That is normal.',
    analogy:
      'loop() is like a live prototype that keeps listening. The board never “finishes” the sketch and closes the window.',
    exampleCode: EMPTY_SKETCH,
    exampleCaption: 'setup() once, then loop() forever.',
    preview: 'setup-loop',
    exercises: [
      {
        id: 'u1-match-setup-loop',
        type: 'match',
        prompt: 'Match each piece of code to what the board does.',
        pairs: [
          { id: 'p1', code: 'void setup()', behavior: 'Runs one time after power or reset' },
          { id: 'p2', code: 'void loop()', behavior: 'Repeats for as long as the board has power' },
          { id: 'p3', code: '// note', behavior: 'A note for humans; the board skips it' },
        ],
        explanation:
          'setup() prepares. loop() keeps going. Comments are for people, not for the board.',
      },
      {
        id: 'u1-predict-loop-count',
        type: 'predict',
        prompt: 'If setup() is empty and loop() is empty, what happens after upload?',
        choices: [
          { id: 'a', label: 'The board runs setup() once, then keeps repeating empty loop()' },
          { id: 'b', label: 'The board runs the sketch once and shuts down' },
          { id: 'c', label: 'The IDE shows an error because the functions are empty' },
          { id: 'd', label: 'loop() runs before setup()' },
        ],
        answerId: 'a',
        explanation:
          'Empty setup() and loop() are valid. The board still starts, finishes setup(), and repeats loop().',
      },
    ],
  },
  {
    id: 'comments',
    title: 'Comments are notes, not instructions',
    minutes: 4,
    intro:
      'A comment is text the board ignores. Use // for a short note on one line. Use /* and */ when a note wraps across lines. Comments help you remember why a line exists.',
    analogy:
      'Comments are like sticky notes on a design file. They do not change the prototype. They help the next person, including Future You.',
    exampleCode: `// This whole line is a comment
void setup() {
  /* This comment
     can wrap */
}

void loop() {
  // Still ignored by the board
}
`,
    exercises: [
      {
        id: 'u1-fill-comment',
        type: 'fill-blank',
        prompt: 'Fill in the two characters that start a one-line comment.',
        snippet: `___ This note is ignored
void setup() {
}`,
        answers: ['//'],
        explanation:
          'Two slash characters, //, start a comment that lasts until the end of the line.',
      },
      {
        id: 'u1-bug-comment',
        type: 'spot-bug',
        prompt: 'Tap the line that is trying to be a comment but is written wrong.',
        lines: [
          'void setup() {',
          '  / runs once',
          '}',
          '',
          'void loop() {',
          '}',
        ],
        bugLineIndex: 1,
        explanation:
          'A one-line comment needs two slashes: // runs once. A single slash is not a comment, so the board tries to read “runs once” as code and gets confused.',
      },
    ],
  },
  {
    id: 'braces-semicolons',
    title: 'Braces group, semicolons finish',
    minutes: 5,
    intro:
      'Curly braces { } wrap a block of code. setup() and loop() each need an opening brace and a closing brace. A semicolon ; finishes an instruction. Function headers, braces, and comments do not get a semicolon.',
    analogy:
      'Braces are like a group in Figma: they hold related layers together. A semicolon is like pressing Enter to say “this instruction is done.”',
    exampleCode: `void setup() {
  // braces hold the setup jobs
}

void loop() {
  // later, instruction lines will end with ;
}
`,
    exercises: [
      {
        id: 'u1-reorder-structure',
        type: 'reorder',
        prompt: 'Put these lines in a valid order for a tiny sketch.',
        lines: [
          'void setup() {',
          '  // runs once',
          '}',
          'void loop() {',
          '  // repeats',
          '}',
        ],
        explanation:
          'A sketch lists setup() first, then loop(). Each function opens with { and closes with }.',
      },
      {
        id: 'u1-fill-brace',
        type: 'fill-blank',
        prompt: 'Fill in the missing closing brace.',
        snippet: `void setup() {
  // ready
___

void loop() {
}
`,
        answers: ['}'],
        explanation:
          'The } closes the setup() block. Without it, the compiler cannot tell where setup() ends.',
      },
      {
        id: 'u1-bug-semicolon',
        type: 'spot-bug',
        prompt:
          'This reading example uses a later LED instruction so you can see a missing semicolon. Tap the broken line. You do not need to memorize pinMode yet.',
        lines: [
          'void setup() {',
          '  pinMode(LED_BUILTIN, OUTPUT)',
          '}',
          '',
          'void loop() {',
          '}',
        ],
        bugLineIndex: 1,
        explanation:
          'pinMode(LED_BUILTIN, OUTPUT) is an instruction, so it must end with a semicolon. pinMode itself is a later skill. In Unit 1, remember the punctuation rule.',
      },
      {
        id: 'u1-mc-semicolon-where',
        type: 'multiple-choice',
        prompt: 'Which line should end with a semicolon?',
        choices: [
          { id: 'a', label: 'void setup()' },
          { id: 'b', label: '{' },
          { id: 'c', label: 'A later instruction such as pinMode(LED_BUILTIN, OUTPUT)' },
          { id: 'd', label: '// a comment' },
        ],
        answerId: 'c',
        explanation:
          'Instructions end with ;. Function names, braces, and comments do not.',
      },
    ],
  },
  {
    id: 'read-later-blink',
    title: 'Read a later blink sketch',
    minutes: 5,
    intro:
      'Here is a classic blink sketch. You are only reading it. pinMode, digitalWrite, and delay are later skills. The preview LED is a picture of what that later sketch would do, not a Unit 1 writing task.',
    analogy:
      'This is like looking at a finished component in a design system before you learn each property. Notice the shape: setup once, loop forever, braces, semicolons.',
    exampleCode: BLINK_SKETCH,
    exampleCaption: 'Reading example only. LED_BUILTIN is the onboard LED on many Uno boards.',
    preview: 'blink-later',
    laterSkillNote:
      'Preview of a sketch you will write later. Unit 1 does not ask you to wire an LED or to use pinMode, digitalWrite, or delay.',
    exercises: [
      {
        id: 'u1-match-blink-lines',
        type: 'match',
        prompt: 'Match each line from the later blink sketch to its job. You are reading, not writing these LED lines yet.',
        pairs: [
          {
            id: 'b1',
            code: 'void setup()',
            behavior: 'Runs once and is a good place for one-time preparation',
          },
          {
            id: 'b2',
            code: 'void loop()',
            behavior: 'Repeats the on, wait, off, wait pattern',
          },
          {
            id: 'b3',
            code: 'delay(1000);',
            behavior: 'A later skill: pause for 1000 milliseconds, which is 1 second',
          },
          {
            id: 'b4',
            code: '// Preview of a sketch...',
            behavior: 'A comment the board ignores',
          },
        ],
        explanation:
          'Even in a later sketch, the Unit 1 structure is still there: comments, setup(), loop(), braces, and semicolons on instruction lines.',
      },
      {
        id: 'u1-predict-blink',
        type: 'predict',
        prompt:
          'In that later blink sketch, after setup() finishes, what does loop() keep doing? This is a preview, not a Unit 1 skill.',
        code: BLINK_SKETCH,
        codeCaption: 'Preview only. The virtual LED shows the later behavior.',
        choices: [
          { id: 'a', label: 'Turn the onboard LED on, wait, turn it off, wait, then repeat' },
          { id: 'b', label: 'Run setup() again on every repeat' },
          { id: 'c', label: 'Stop after one blink' },
          { id: 'd', label: 'Ignore loop() because comments come first' },
        ],
        answerId: 'a',
        explanation:
          'loop() repeats. In the later blink sketch, each pass turns the LED on, waits, turns it off, and waits. You will write those LED lines in a later unit.',
      },
    ],
  },
]

export function getLesson(lessonId: string): Lesson | undefined {
  return UNIT1_LESSONS.find((lesson) => lesson.id === lessonId)
}

export function allExercises() {
  return UNIT1_LESSONS.flatMap((lesson) =>
    lesson.exercises.map((exercise) => ({ lessonId: lesson.id, exercise })),
  )
}
