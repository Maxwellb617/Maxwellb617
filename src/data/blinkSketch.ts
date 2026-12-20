// Minimal blink sketch shown only as a reading example.
// pinMode, digitalWrite, and delay are later skills. LED_BUILTIN is the
// small LED already soldered on a typical Uno. On most Uno boards that is pin 13.
export const BLINK_SKETCH = `// Preview of a sketch you will write later.
// LED_BUILTIN is the tiny LED already on many Uno boards.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
`

export const EMPTY_SKETCH = `void setup() {
  // Runs once when the board starts
}

void loop() {
  // Repeats for as long as the board has power
}
`
