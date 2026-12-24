import type { Lesson } from '../types.ts'

// Unit 3: voltage, current, resistance, and a complete circuit.
// Values are for a typical 5V Uno and a common red LED. Other LED colors
// use a different forward voltage, so the exact current can change.
export const UNIT3_CIRCUIT_LESSONS: Lesson[] = [
  {
    id: 'voltage-push',
    title: 'Voltage is the push',
    minutes: 4,
    intro:
      'Voltage is the push that can move electric charge. It is measured in volts. On a typical Uno powered by USB, the 5V pin is about 5 volts above GND. GND is the 0 volt reference. Voltage is always a difference between two points, not a thing sitting in one hole. Your Inland Uno is a 5V board. Do not treat the 3.3V pin as if it were 5V.',
    analogy:
      'Voltage is like the contrast between two colors. The useful number is the difference. One swatch alone does not tell you the contrast.',
    exercises: [
      {
        id: 'u3c-mc-voltage',
        type: 'multiple-choice',
        prompt: 'On a USB-powered Uno, what is the usual voltage between the 5V pin and GND?',
        choices: [
          { id: 'a', label: 'About 5 volts' },
          { id: 'b', label: 'About 220 volts' },
          { id: 'c', label: '0 volts, because USB has no voltage' },
          { id: 'd', label: 'About 330 ohms' },
        ],
        answerId: 'a',
        explanation: 'The 5V pin is the 5 volt supply. GND is the 0 volt reference. The difference is about 5 volts.',
      },
      {
        id: 'u3c-mc-difference',
        type: 'multiple-choice',
        prompt: 'Why do we talk about voltage between two points?',
        choices: [
          { id: 'a', label: 'Voltage is a difference. One point alone does not describe the push' },
          { id: 'b', label: 'Voltage is the same thing as resistance' },
          { id: 'c', label: 'GND is always 5 volts' },
          { id: 'd', label: 'A resistor creates voltage out of nothing' },
        ],
        answerId: 'a',
        explanation: 'Voltage is measured between two points. Here those points are usually 5V and GND.',
        analogy: 'Like contrast: you need two colors before the difference means anything.',
      },
    ],
  },
  {
    id: 'current-flow',
    title: 'Current is the flow',
    minutes: 4,
    intro:
      'Current is how much charge flows past a point. It is measured in amperes. Beginner LED circuits usually use milliamps. 1 ampere is 1000 milliamps. A typical small LED is happiest around 10 to 20 milliamps. The Inland Uno page lists 20 mA as the DC current for one I/O pin. Current needs a closed path. If the path is broken, current does not flow and the LED stays off.',
    analogy:
      'Current is like the traffic moving through a layout. Voltage is the push. Current is how much actually moves.',
    exercises: [
      {
        id: 'u3c-mc-current',
        type: 'multiple-choice',
        prompt: 'What is current in this unit?',
        choices: [
          { id: 'a', label: 'The flow of charge through a closed path' },
          { id: 'b', label: 'The name printed on a resistor' },
          { id: 'c', label: 'The same thing as 5 volts' },
          { id: 'd', label: 'A comment in the sketch' },
        ],
        answerId: 'a',
        explanation: 'Current is the flow. It is measured in amperes, or milliamps in these small LED circuits.',
      },
      {
        id: 'u3c-fill-milliamp',
        type: 'fill-blank',
        prompt: 'Fill in how many milliamps are in 1 ampere.',
        snippet: '1 ampere = ___ milliamps',
        answers: ['1000'],
        hint: 'Milli means one thousandth.',
        explanation: '1 ampere is 1000 milliamps. A beginner LED circuit uses a small slice of that.',
      },
    ],
  },
  {
    id: 'resistance-limits',
    title: 'A resistor limits current',
    minutes: 5,
    intro:
      'Resistance opposes current. It is measured in ohms. A resistor is the part that adds resistance on purpose. An LED does not limit its own current safely. On a 5V Uno, put a resistor in series with the LED. 220 ohm and 330 ohm are both common beginner values. For a typical red LED, the LED uses about 2 volts. The resistor then has about 3 volts across it. Current is about 3 / 220 = 0.014 ampere, or 14 milliamps, with 220 ohm. With 330 ohm it is about 3 / 330 = 0.009 ampere, or 9 milliamps. Both are in a safe beginner range for a typical small LED and an Uno pin. A larger resistor means less current and a dimmer LED. Never connect an LED straight from 5V to GND with no resistor.',
    analogy:
      'A resistor is like a constraint on a layout. It does not stop the design. It keeps the flow from becoming too large.',
    exercises: [
      {
        id: 'u3c-mc-why-resistor',
        type: 'multiple-choice',
        prompt: 'Why does a 5V LED circuit need a resistor?',
        choices: [
          { id: 'a', label: 'The resistor limits current so the LED and the board are not overloaded' },
          { id: 'b', label: 'The resistor stores the sketch' },
          { id: 'c', label: 'An LED only lights if the resistor is left out' },
          { id: 'd', label: 'The resistor turns GND into 5V' },
        ],
        answerId: 'a',
        explanation:
          'The resistor is in series with the LED and limits current. 220 ohm or 330 ohm is a normal beginner choice on a 5V Uno.',
      },
      {
        id: 'u3c-predict-330',
        type: 'predict',
        prompt: 'Same 5V circuit, same typical red LED. What happens if you use 330 ohm instead of 220 ohm?',
        choices: [
          { id: 'a', label: 'Less current flows, and the LED is usually a bit dimmer' },
          { id: 'b', label: 'More current flows, because 330 is a larger number' },
          { id: 'c', label: 'The LED must be wired with no resistor' },
          { id: 'd', label: 'GND becomes 330 volts' },
        ],
        answerId: 'a',
        explanation:
          'More resistance means less current. About 14 mA with 220 ohm, and about 9 mA with 330 ohm, for a typical red LED on 5V.',
      },
      {
        id: 'u3c-bug-no-resistor',
        type: 'spot-bug',
        prompt: 'This parts list is unsafe. Tap the line that leaves the LED with no current limit.',
        lines: [
          'Uno 5V pin',
          'LED connected straight from 5V to GND',
          'No resistor in the path',
          'USB cable',
        ],
        bugLineIndex: 2,
        explanation:
          'An LED from 5V to GND with no resistor can draw too much current. Put a 220 ohm or 330 ohm resistor in series with the LED.',
      },
    ],
  },
  {
    id: 'complete-circuit',
    title: 'A complete circuit is a loop',
    minutes: 5,
    intro:
      'A complete circuit is a closed loop. Current leaves 5V, passes through the resistor, passes through the LED, and returns to GND. If any one connection is missing, the loop is open and the LED stays off. The LED has a direction. The longer leg is the anode. The shorter leg is the cathode. Current goes in the anode and out the cathode. Unplug USB while you move wires. Do not connect 5V straight to GND. Do not put the LED in backward and expect it to light. The onboard LED already has its own resistor on the board. This unit is about an external LED, resistor, and the 5V and GND pins.',
    analogy:
      'A complete circuit is like a closed path in a prototype. If one link is missing, the click goes nowhere.',
    exercises: [
      {
        id: 'u3c-reorder-loop',
        type: 'reorder',
        prompt: 'Put the safe loop in order, starting at 5V.',
        lines: [
          '5V pin',
          '220 ohm or 330 ohm resistor',
          'LED long leg, then short leg',
          'GND pin',
        ],
        explanation:
          'Current goes from 5V through the resistor, through the LED from the long leg to the short leg, then back to GND.',
      },
      {
        id: 'u3c-mc-open',
        type: 'multiple-choice',
        prompt: 'The resistor and LED are connected, but the short leg never reaches GND. What happens?',
        choices: [
          { id: 'a', label: 'The loop is open, so the LED stays off' },
          { id: 'b', label: 'The LED gets brighter' },
          { id: 'c', label: 'The missing wire is optional' },
          { id: 'd', label: 'The resistor becomes a sketch' },
        ],
        answerId: 'a',
        explanation: 'Current needs a closed loop. A missing GND connection leaves the LED off.',
      },
      {
        id: 'u3c-match-legs',
        type: 'match',
        prompt: 'Match each part to its job in the complete circuit.',
        pairs: [
          { id: 'p1', code: '5V', behavior: 'The supply that pushes current into the loop' },
          { id: 'p2', code: '220 ohm or 330 ohm', behavior: 'The resistor that limits current' },
          { id: 'p3', code: 'LED long leg', behavior: 'The anode, where current enters the LED' },
          { id: 'p4', code: 'GND', behavior: 'The return path that closes the loop' },
        ],
        explanation: 'A complete beginner LED circuit is 5V, resistor, LED, and GND, in one loop.',
      },
    ],
  },
]
