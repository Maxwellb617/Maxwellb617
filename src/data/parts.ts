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
    howItWorks: '',
    analogy: '',
    connect: [],
    voltageNote: '',
    specs: [],
    mistakes: [],
    safety: [],
    ready: false,
  },
]

export function getPart(id: string): PartCard | undefined {
  return PARTS.find((part) => part.id === id)
}
