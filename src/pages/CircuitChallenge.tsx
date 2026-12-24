import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SimulatorTryLink } from '../components/SimulatorTryLink.tsx'
import { CIRCUIT_CHALLENGE } from '../data/circuitChallenge.ts'
import { SIMULATORS } from '../data/simulators.ts'
import { useProgress } from '../state/ProgressContext.tsx'
import { AskButton } from '../tutor/AskButton.tsx'
import { useTutor } from '../tutor/TutorContext.tsx'

export function CircuitChallenge() {
  const { progress, markCircuitChallenge } = useProgress()
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const allChecked = CIRCUIT_CHALLENGE.checks.every((item) => checked[item.id])
  const { patchContext } = useTutor()

  useEffect(() => {
    patchContext({
      threadId: 'circuit-challenge',
      lessonTitle: CIRCUIT_CHALLENGE.title,
      lessonText: `${CIRCUIT_CHALLENGE.parts}\n${CIRCUIT_CHALLENGE.steps.join('\n')}`,
      coaching: true,
    })
  }, [patchContext])

  return (
    <div className="space-y-4">
      <Link to="/unit/3" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Unit 3
      </Link>
      <h2 className="page-title">{CIRCUIT_CHALLENGE.title}</h2>
      <p className="toy-card p-4 text-sm">Parts: {CIRCUIT_CHALLENGE.parts}</p>
      <AskButton draft="How do I wire this?" />
      <ol className="space-y-2">
        {CIRCUIT_CHALLENGE.steps.map((step, index) => (
          <li key={step} className="toy-card p-4 text-sm leading-6">
            {index + 1}. {step}
          </li>
        ))}
      </ol>
      <SimulatorTryLink link={SIMULATORS.circuit} />
      <fieldset className="space-y-2">
        <legend className="text-lg font-semibold">Check the safe loop</legend>
        {CIRCUIT_CHALLENGE.checks.map((item) => (
          <label key={item.id} className="toy-card flex min-h-12 items-start gap-3 p-4 text-sm leading-6">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5"
              checked={Boolean(checked[item.id])}
              onChange={(event) => setChecked((current) => ({ ...current, [item.id]: event.target.checked }))}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        disabled={!allChecked}
        className="toy-btn min-h-12 w-full bg-copper text-lg text-[#1a120c]"
        onClick={() => markCircuitChallenge()}
      >
        {progress.completedCircuitChallenge ? 'Circuit challenge saved' : 'Save this circuit check'}
      </button>
      {progress.completedCircuitChallenge ? (
        <p className="text-sm text-led">Saved. Unit 2 is still not marked complete.</p>
      ) : null}
    </div>
  )
}
