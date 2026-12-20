import type { PracticePrompt } from '../types.ts'

const STRUCTURE_SOLUTION = `void setup() {
  // Runs once when the board starts
}

void loop() {
  // Repeats while the board has power
}
`

const STRUCTURE_LINES = [
  { line: 'void setup() {', explain: 'Names the start function and opens its block.' },
  { line: '  // Runs once when the board starts', explain: 'A comment. The board skips it. You read it.' },
  { line: '}', explain: 'Closes setup().' },
  { line: 'void loop() {', explain: 'Names the repeating function and opens its block.' },
  { line: '  // Repeats while the board has power', explain: 'Another comment for Future You.' },
  { line: '}', explain: 'Closes loop(). After this, the board jumps back to the top of loop().' },
]

// Three writing prompts, each harder than the last.
// Remix and Debug it unlock after a solution is shown.
export const UNIT1_PRACTICE: PracticePrompt[] = [
  {
    id: 'guided-structure',
    title: 'Guided: fill the sketch',
    level: 'guided',
    task: 'Finish a complete sketch. Keep setup() and loop(). Add a short comment inside each function. Leave the braces balanced.',
    wiring: 'None yet. You are only writing structure. The LED circuit comes in a later unit.',
    starter: `void setup() {
  // 
}

void loop() {
  // 
}
`,
    hints: {
      concept: 'A sketch needs a one-time start function and a repeating function. Comments explain each job.',
      pieces: 'Use void setup(), void loop(), curly braces, and comments that start with //.',
      partial: 'Inside setup(), write something like // runs once. Inside loop(), write // repeats.',
    },
    solution: STRUCTURE_SOLUTION,
    solutionLines: STRUCTURE_LINES,
    rules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
      requireSetupComment: true,
      requireLoopComment: true,
    },
    remixTask:
      'Remix: keep the same structure, and add a comment that names a gadget you want to build later, such as a tiny camera or a portable light.',
    remixStarter: STRUCTURE_SOLUTION,
    remixRules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 3,
    },
    remixSolution: `void setup() {
  // Runs once when the board starts
}

void loop() {
  // Repeats while the board has power
}

// Later gadget idea: a pocket pixel camera
`,
    remixSolutionLines: [
      ...STRUCTURE_LINES,
      { line: '// Later gadget idea: a pocket pixel camera', explain: 'An extra comment. It does not change what the board does.' },
    ],
    debugTask: 'Debug it: this sketch is missing a closing brace. Fix the structure so it can compile.',
    debugStarter: `void setup() {
  // Runs once
}

void loop() {
  // Repeats
`,
    debugRules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
    },
    debugSolution: STRUCTURE_SOLUTION,
    debugSolutionLines: STRUCTURE_LINES,
  },
  {
    id: 'partial-loop',
    title: 'Partial: write loop()',
    level: 'partial',
    task: 'setup() is already written. Add a complete loop() function with braces and a comment inside it.',
    wiring: 'None yet. Read the code, then write loop(). No LED circuit in this unit.',
    starter: `void setup() {
  // Prepare anything that should happen once
}

`,
    hints: {
      concept: 'After setup() ends, the board looks for loop() and repeats it.',
      pieces: 'Write void loop() { } and put a // comment between the braces.',
      partial: 'Start with void loop() { on its own line, then a comment, then }.',
    },
    solution: `void setup() {
  // Prepare anything that should happen once
}

void loop() {
  // Main job repeats here
}
`,
    solutionLines: [
      { line: 'void setup() {', explain: 'Already given. Runs once.' },
      { line: '  // Prepare anything that should happen once', explain: 'Given comment for setup().' },
      { line: '}', explain: 'Closes setup().' },
      { line: 'void loop() {', explain: 'You add this. The name must be loop, in lowercase.' },
      { line: '  // Main job repeats here', explain: 'A comment inside loop().' },
      { line: '}', explain: 'Closes loop().' },
    ],
    rules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
      requireLoopComment: true,
    },
    remixTask: 'Remix: add a second comment inside loop() that says what should stay true every time it repeats.',
    remixStarter: `void setup() {
  // Prepare anything that should happen once
}

void loop() {
  // Main job repeats here
}
`,
    remixRules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 3,
      requireLoopComment: true,
    },
    remixSolution: `void setup() {
  // Prepare anything that should happen once
}

void loop() {
  // Main job repeats here
  // This block should be safe to run again and again
}
`,
    remixSolutionLines: [
      { line: 'void loop() {', explain: 'The repeating function.' },
      { line: '  // Main job repeats here', explain: 'First comment.' },
      { line: '  // This block should be safe to run again and again', explain: 'Remix comment about repetition.' },
      { line: '}', explain: 'Closes loop().' },
    ],
    debugTask: 'Debug it: loop() is named Loop. Arduino is picky about capital letters. Fix the name and keep the rest.',
    debugStarter: `void setup() {
  // Prepare anything that should happen once
}

void Loop() {
  // Main job repeats here
}
`,
    debugRules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
      requireLoopComment: true,
    },
    debugSolution: `void setup() {
  // Prepare anything that should happen once
}

void loop() {
  // Main job repeats here
}
`,
    debugSolutionLines: [
      { line: 'void loop() {', explain: 'Must be loop with a lowercase L. Loop is a different name, so Arduino will not treat it as the repeating function.' },
    ],
  },
  {
    id: 'blank-sketch',
    title: 'Blank: write the whole sketch',
    level: 'blank',
    task: 'Start from an empty editor. Write a complete sketch with setup() and loop(), a comment in each function, balanced braces, and no missing punctuation.',
    wiring: 'None yet. When the checks pass, paste the sketch into the Arduino IDE and confirm it compiles.',
    starter: '',
    hints: {
      concept: 'You are writing the two jobs every sketch needs: start once, then repeat.',
      pieces: 'Use void, setup, loop, parentheses (), braces { }, and // comments.',
      partial: 'Type void setup() { then a comment then }. Then do the same for loop().',
    },
    solution: STRUCTURE_SOLUTION,
    solutionLines: STRUCTURE_LINES,
    rules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
      requireSetupComment: true,
      requireLoopComment: true,
    },
    remixTask:
      'Remix: keep a valid sketch, and change the comments so they describe a two-step gadget routine you might write later: wake up once, then keep watching.',
    remixStarter: STRUCTURE_SOLUTION,
    remixRules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
      requireSetupComment: true,
      requireLoopComment: true,
    },
    remixSolution: `void setup() {
  // Wake the gadget once
}

void loop() {
  // Keep watching for as long as it has power
}
`,
    remixSolutionLines: [
      { line: '  // Wake the gadget once', explain: 'setup() comment, remixed.' },
      { line: '  // Keep watching for as long as it has power', explain: 'loop() comment, remixed.' },
    ],
    debugTask:
      'Debug it: loop() never closes. Add the missing brace and keep setup(), loop(), and the comments.',
    debugStarter: `void setup() {
  // Runs once
}

void loop() {
  // Repeats
`,
    debugRules: {
      requireSetup: true,
      requireLoop: true,
      requireComment: true,
      minComments: 2,
    },
    debugSolution: `void setup() {
  // Runs once
}

void loop() {
  // Repeats
}
`,
    debugSolutionLines: [
      { line: 'void loop() {', explain: 'Opens the repeating function.' },
      { line: '  // Repeats', explain: 'Comment inside loop().' },
      { line: '}', explain: 'This closing brace was missing. Without it, the compiler cannot finish the sketch.' },
    ],
  },
]

export function getPractice(promptId: string): PracticePrompt | undefined {
  return UNIT1_PRACTICE.find((prompt) => prompt.id === promptId)
}
