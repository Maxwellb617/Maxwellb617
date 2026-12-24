// Part cards and the illustration ids they share with feedback visuals.
// `asset` is empty until a photo of the real part is added. The SVG is used until then.

export type PartId =
  | 'uno'
  | 'led'
  | 'resistor'
  | 'photoresistor'
  | 'button'
  | 'potentiometer'
  | 'buzzer'
  | 'servo'
  | 'motor'
  | 'breadboard'
  | 'battery'
  | 'jumper'

export type LedState = 'off' | 'dim' | 'on'

export interface PartCard {
  id: PartId
  name: string
  description: string
  howItWorks: string
  analogy: string
  connect: string[]
  voltageNote: string
  demo?: 'led-level'
  starterCode?: string
  wokwiUrl?: string
  wokwiNote?: string
  specs: string[]
  mistakes: string[]
  safety: string[]
  asset?: string
  ready: boolean
}

export const PARTS: PartCard[] = [
  {
    id: 'uno',
    name: 'Inland Uno R3',
    description: 'The board that runs the sketch and drives the pins.',
    howItWorks:
      'The Uno runs the sketch you upload. A pin set as OUTPUT can drive that pin toward 5V or toward 0V. On a typical Uno, the small LED marked L is driven by pin 13. Micro Center’s Inland UNO R3 page lists LED_BUILTIN as D13. This board has not been inspected here, so confirm the L LED sits next to pin 13.',
    analogy: 'The Uno is the controller. The sketch is the instruction list, and the pins are the outputs the instructions can switch.',
    connect: [
      'Plug the USB cable in to power the board and to upload a sketch.',
      'Unplug USB before you move jumper wires.',
      'Use a digital pin, such as pin 13, when the sketch drives an LED.',
      'Use GND to close the LED path. Use 5V only when a circuit is meant to stay on from the 5V pin.',
    ],
    voltageNote:
      'The I/O pins and the 5V pin are 5 volt connections. The 3.3V pin is a smaller supply. Do not treat 3.3V and 5V as the same connection. The Inland Uno page lists 20 mA as the DC current for one I/O pin.',
    specs: [
      'Arduino Uno compatible board. This Build uses 5V logic.',
      'LED_BUILTIN is listed as D13 on the Inland UNO R3 page.',
      'The onboard L LED already has a resistor on the board.',
    ],
    mistakes: [
      'Moving wires while USB is still plugged in.',
      'Using the 3.3V pin when the circuit expects 5V, or the other way around.',
      'Expecting an external LED on pin 13 to work with no resistor.',
    ],
    safety: [
      'Unplug USB while you change wires.',
      'Never connect 5V directly to GND.',
      'Confirm pin labels on your board. The drawing in Trace is a simplified Uno.',
    ],
    ready: true,
  },
  {
    id: 'led',
    name: 'LED',
    description: 'A small lamp that lights when current passes through it the correct way.',
    howItWorks:
      'An LED lets current pass in one direction. The longer leg is the anode, where current enters. The shorter leg is the cathode, where current leaves. On a typical Uno, pin 13 drives the onboard LED marked L. That onboard LED already has a resistor on the board. An external LED does not, so it needs its own resistor in the same path.',
    analogy:
      'An LED is like a one-way status light on a component. It shows that the path is on, and it only works when the path is closed and aimed the right way.',
    connect: [
      'For the onboard LED, no extra wiring is needed. The L LED sits by pin 13. Confirm that mark on your Inland Uno R3.',
      'For an external LED, unplug USB before you move wires.',
      'Place a 220 ohm or 330 ohm resistor in series with the LED.',
      'Connect the long leg toward the resistor and the positive side. Connect the short leg toward GND.',
      'Plug USB back in only after the path is 5V or a pin, resistor, LED, and GND, with no shortcut from 5V to GND.',
    ],
    voltageNote:
      'The Uno I/O pins and the 5V pin are 5 volt pins. The 3.3V pin is a smaller supply, not the pin used for the onboard L LED. Do not treat 3.3V and 5V as the same connection. A typical small LED on 5V still needs a resistor. The onboard LED is the exception, because its resistor is already on the board.',
    demo: 'led-level',
    starterCode: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}`,
    wokwiUrl: 'https://wokwi.com/projects/383130389715952641',
    wokwiNote: 'Opens a public Wokwi blink project that drives an LED. Your board’s onboard LED is the L LED by pin 13.',
    specs: [
      'LED_BUILTIN is listed as D13 on the Inland UNO R3 page. The built-in LED is driven by pin 13.',
      'A typical small LED is happiest around 10 to 20 milliamps.',
      'The Inland Uno page lists 20 mA as the DC current for one I/O pin.',
      '220 ohm and 330 ohm are both common beginner resistors for a 5V LED circuit.',
    ],
    mistakes: [
      'Putting an external LED in backward. It stays off.',
      'Leaving the resistor out of an external LED circuit.',
      'Expecting digitalWrite to drive the LED before pinMode sets the pin as OUTPUT.',
      'Wiring 5V straight to GND.',
    ],
    safety: [
      'Unplug USB while you change wires.',
      'Never connect an external LED from 5V to GND with no resistor.',
      'Never connect 5V directly to GND.',
      'The onboard L LED is the safe first light, because its resistor is already on the board.',
    ],
    ready: true,
  },
  {
    id: 'resistor',
    name: 'Resistor',
    description: 'A part that limits how much current can flow.',
    howItWorks:
      'A resistor limits current in the path it sits in. For a typical small LED on a 5V Uno pin, a 220 ohm or 330 ohm resistor is placed in series with the LED. The resistor has no long leg and no short leg. Either end can face the pin.',
    analogy: 'A resistor is like a narrow gate in a path. It does not stop the path. It limits how much can pass.',
    connect: [
      'Unplug USB before you place the resistor.',
      'Put the resistor in series with the LED, so current has to pass through the resistor to reach the LED.',
      '220 ohm or 330 ohm is the beginner value for this LED Build. You do not need to read the color bands if the package or the kit label already says 220 or 330.',
      'Do not leave the resistor out of an external LED path.',
    ],
    voltageNote:
      'The resistor does not have its own supply voltage. It limits current in the 5V Uno circuit. Color bands are easy to misread, so the Build accepts 220 ohm or 330 ohm and does not require reading the bands.',
    specs: [
      '220 ohm and 330 ohm are both common beginner resistors for a 5V LED circuit.',
      'A resistor is not polarized.',
      'The drawing in Trace is a picture of a resistor, not a color-band chart.',
    ],
    mistakes: [
      'Leaving the resistor out of an external LED circuit.',
      'Putting the resistor in a path that does not include the LED.',
      'Trusting a misread color band instead of the labeled value.',
    ],
    safety: [
      'Unplug USB while you change wires.',
      'Never connect an external LED from a pin or from 5V to GND with no resistor.',
      'If a resistor gets hot, unplug USB and check for a short.',
    ],
    ready: true,
  },
  {
    id: 'photoresistor',
    name: 'Photoresistor',
    description: 'A sensor whose resistance changes with light.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'button',
    name: 'Button',
    description: 'A switch that closes a path while it is pressed.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'potentiometer',
    name: 'Potentiometer',
    description: 'A knob that sets a voltage between two ends.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'buzzer',
    name: 'Buzzer',
    description: 'A part that makes a tone when the pin drives it.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'servo',
    name: 'Servo',
    description: 'A motor that turns to a chosen angle.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'motor',
    name: 'DC motor',
    description: 'A motor that spins while current flows through it.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'breadboard',
    name: 'Breadboard',
    description: 'A board of connected holes for building a circuit without solder.',
    howItWorks:
      'A breadboard holds parts and jumpers. On a typical breadboard, the five holes in one short row, on one side of the center gap, are connected to each other. The center gap separates the two sides. The long rails along the edges are often used for power and GND. Some rails are split in the middle. This board has not been inspected, so check your breadboard before you trust a rail from end to end.',
    analogy: 'A breadboard is a reusable pegboard for circuits. Holes in the same connected group act like one junction.',
    connect: [
      'Unplug USB before you move parts on the breadboard.',
      'Put the two legs of a part in different connected rows. Two legs in the same row are shorted together.',
      'Use jumpers to carry pin 13, and GND, from the Uno to the breadboard.',
      'Follow the electrical path. Do not depend on one breadboard’s printed numbers.',
    ],
    voltageNote:
      'The breadboard does not set the voltage. The Uno does. A rail marked + is not automatically safe. Confirm which Uno pin feeds that rail.',
    specs: [
      'No solder is required for this Build.',
      'The center gap is there so a part can sit across it.',
      'Power-rail splits vary by breadboard. That detail is uncertain until you check yours.',
    ],
    mistakes: [
      'Putting both LED legs in the same connected row.',
      'Assuming every hole on the board is connected to every other hole.',
      'Assuming a power rail is continuous when the rail is split.',
    ],
    safety: [
      'Unplug USB while you change the breadboard.',
      'Never connect 5V directly to GND on the breadboard.',
      'Keep the LED resistor in the path.',
    ],
    ready: true,
  },
  {
    id: 'battery',
    name: 'Battery pack',
    description: 'A portable supply that can power a circuit.',
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
  {
    id: 'jumper',
    name: 'Jumper wire',
    description: 'A wire that carries current from one hole or pin to another.',
    howItWorks:
      'A jumper wire connects two points so current can pass between them. Male jumper wires fit the Uno headers and the breadboard holes. A loose jumper opens the circuit, and the LED stays off.',
    analogy: 'A jumper is a movable trace. It joins two points the way a copper trace joins two pads.',
    connect: [
      'Unplug USB before you move a jumper.',
      'Push the jumper fully into the hole or the header.',
      'Use one jumper from pin 13 to the resistor path, and one jumper from the LED short-leg row to GND.',
      'Keep jumpers from lying across 5V and GND.',
    ],
    voltageNote: 'A jumper does not change the voltage. It carries whatever the Uno pin or the 5V pin supplies.',
    specs: [
      'Male-to-male jumpers fit this Uno and breadboard Build.',
      'Wire color is a label you choose. Color alone does not make a wire GND.',
    ],
    mistakes: [
      'Leaving a jumper half inserted.',
      'Connecting the wrong Uno pin.',
      'Letting a loose jumper touch 5V and GND.',
    ],
    safety: [
      'Unplug USB while you move jumpers.',
      'Never jumper 5V straight to GND.',
    ],
    ready: true,
  },
]

export function getPart(id: string): PartCard | undefined {
  return PARTS.find((part) => part.id === id)
}
