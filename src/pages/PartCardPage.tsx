import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { PartPicture } from '../components/parts/PartArt.tsx'
import { getPart } from '../data/parts.ts'
import { AskButton } from '../tutor/AskButton.tsx'
import { useTutor } from '../tutor/TutorContext.tsx'

function Section({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="part-section" open={open}>
      <summary>{title}</summary>
      <div className="part-section-body">{children}</div>
    </details>
  )
}

export function PartCardPage() {
  const { partId = '' } = useParams()
  const part = getPart(partId)
  const [level, setLevel] = useState(40)
  const { patchContext } = useTutor()

  useEffect(() => {
    if (!part?.ready) return
    patchContext({
      threadId: `part:${part.id}`,
      partName: part.name,
      partNotes: [part.howItWorks, part.analogy, part.voltageNote, ...part.connect, ...part.safety].join('\n'),
      code: part.starterCode,
      coaching: false,
    })
  }, [part, patchContext])

  if (!part || !part.ready) {
    return (
      <p className="p-4">
        That part card is not ready yet.{' '}
        <Link to="/parts" className="inline-flex min-h-11 items-center text-copper-2">
          Back to Parts
        </Link>
      </p>
    )
  }

  const ledState = level > 70 ? 'on' : level > 20 ? 'dim' : 'off'

  return (
    <article className="space-y-3">
      <Link to="/parts" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Parts
      </Link>
      <header className="flex items-center gap-3">
        <div className="part-icon">
          <PartPicture part={part.id} asset={part.asset} title={part.name} />
        </div>
        <div className="min-w-0">
          <h2 className="page-title">{part.name}</h2>
          <p className="text-muted">{part.description}</p>
        </div>
      </header>
      <AskButton draft="How do I wire this?" />

      <Section title="How it works" open>
        <p>{part.howItWorks}</p>
        <p className="mt-2 text-sm text-muted">
          <span className="font-semibold text-copper-2">Design analogy. </span>
          {part.analogy}
        </p>
      </Section>

      <Section title="Connect it">
        <ol className="list-decimal space-y-2 pl-5">
          {part.connect.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-muted">{part.voltageNote}</p>
      </Section>

      {part.demo === 'led-level' ? (
        <Section title="Try it">
          <p className="text-sm text-muted">This slider is a simulation. It does not talk to the board.</p>
          <div className="mt-3 flex items-center gap-3">
            <PartPicture part="led" ledState={ledState} title="Simulated LED" />
            <label className="min-w-0 flex-1 text-sm">
              Brightness
              <input
                className="mt-2 w-full"
                type="range"
                min={0}
                max={100}
                value={level}
                onChange={(event) => setLevel(Number(event.target.value))}
              />
            </label>
          </div>
        </Section>
      ) : null}

      {part.starterCode ? (
        <Section title="Starter code">
          <CodeBlock code={part.starterCode} compact />
          {part.wokwiUrl ? (
            <a className="toy-btn toy-btn-sky mt-3 inline-flex min-h-12 w-full items-center justify-center bg-sky px-4 text-[#0c1428]" href={part.wokwiUrl} target="_blank" rel="noreferrer">
              Try in Wokwi
            </a>
          ) : null}
          {part.wokwiNote ? <p className="mt-2 text-sm text-muted">{part.wokwiNote}</p> : null}
        </Section>
      ) : null}

      <Section title="More info">
        <h3 className="font-semibold">Specs</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {part.specs.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3 className="mt-3 font-semibold">Common mistakes</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {part.mistakes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3 className="mt-3 font-semibold">Safety</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {part.safety.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
    </article>
  )
}
