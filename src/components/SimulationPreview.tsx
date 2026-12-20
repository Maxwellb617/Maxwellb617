import { useEffect, useState } from 'react'
import type { PreviewKind } from '../types.ts'

// Virtual LED + fake Serial Monitor.
// Unit 1 uses this as a picture of board behavior, not as a skill lesson.
export function SimulationPreview({ kind }: { kind: PreviewKind }) {
  const [ledOn, setLedOn] = useState(false)
  const [lines, setLines] = useState<string[]>([])

  useEffect(() => {
    setLines(['Trace preview: board powered on', 'setup() ran once'])
    if (kind === 'setup-loop') {
      setLedOn(false)
      let count = 0
      const timer = window.setInterval(() => {
        count += 1
        setLines((current) => [...current.slice(-6), `loop() repeat ${count}`])
      }, 1100)
      return () => window.clearInterval(timer)
    }

    // Blink preview for the later reading example.
    let on = false
    const timer = window.setInterval(() => {
      on = !on
      setLedOn(on)
      setLines((current) => [
        ...current.slice(-6),
        on ? 'later sketch: LED on' : 'later sketch: LED off',
      ])
    }, 1000)
    return () => window.clearInterval(timer)
  }, [kind])

  return (
    <section className="rounded-2xl border border-line bg-panel p-4" aria-label="Simulated board preview">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Board preview</h2>
        <span className="rounded-full bg-board px-3 py-1 text-xs text-copper-2">
          {kind === 'blink-later' ? 'Later-skill preview' : 'Structure preview'}
        </span>
      </div>
      <p className="mb-4 text-sm text-muted">
        {kind === 'blink-later'
          ? 'This LED blink is a preview of a sketch you will write later. Unit 1 does not teach pinMode, digitalWrite, or delay.'
          : 'This fake monitor shows setup() running once, then loop() repeating. You do not write Serial code in Unit 1.'}
      </p>
      <div className="mb-4 flex items-center gap-4">
        <div
          className={`h-12 w-12 rounded-full border-4 ${
            ledOn ? 'led-on border-led bg-led' : 'border-led-dim bg-[#1a2a20]'
          }`}
          aria-hidden="true"
        />
        <div>
          <p className="font-medium">{ledOn ? 'Virtual LED is on' : 'Virtual LED is off'}</p>
          <p className="text-sm text-muted">
            {kind === 'setup-loop'
              ? 'The LED stays off because this Unit 1 sketch does not control a pin.'
              : 'The blink follows the later reading example.'}
          </p>
        </div>
      </div>
      <div className="rounded-xl bg-[#0d120c] p-3 font-mono text-xs leading-6 text-led">
        <p className="mb-1 text-copper-2">Fake Serial Monitor</p>
        {lines.map((line, index) => (
          <p key={`${line}-${index}`}>{line}</p>
        ))}
      </div>
    </section>
  )
}
