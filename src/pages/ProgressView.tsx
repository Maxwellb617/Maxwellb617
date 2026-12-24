import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDuration, formatWhen } from '../lib/dates.ts'
import { setSoundMuted, soundMuted } from '../lib/feedbackSound.ts'
import { unit1ProgressRatio } from '../lib/progress.ts'
import { useProgress } from '../state/ProgressContext.tsx'

export function ProgressView() {
  const { progress, unitDone } = useProgress()
  const [muted, setMuted] = useState(() => soundMuted())

  return (
    <div className="space-y-5">
      <h2 className="page-title">Progress</h2>
      <p className="flex flex-wrap gap-3">
        <Link to="/parts" className="inline-flex min-h-11 items-center text-copper-2">
          Parts library
        </Link>
        <Link to="/credits" className="inline-flex min-h-11 items-center text-copper-2">
          Credits
        </Link>
      </p>
      <button
        type="button"
        className="toy-btn min-h-12 bg-panel px-4 text-ink shadow-[0_6px_0_#08101f]"
        aria-pressed={muted}
        onClick={() => {
          const next = !muted
          setSoundMuted(next)
          setMuted(next)
        }}
      >
        {muted ? 'Sound off' : 'Sound on'}
      </button>
      <div className="grid grid-cols-2 gap-3">
        <div className="toy-card bg-board-2 p-4">
          <p className="text-sm text-muted">XP</p>
          <p className="text-4xl">{progress.xp}</p>
        </div>
        <div className="toy-card bg-[#1c3a5c] p-4">
          <p className="text-sm text-muted">Daily streak</p>
          <p className="text-4xl">{progress.streak}</p>
        </div>
      </div>
      <section className="toy-card p-4">
        <h3 className="text-2xl">Unit completion</h3>
        <p className="mt-2 text-sm text-muted">Unit 1 is {Math.round(unit1ProgressRatio(progress) * 100)}% complete.</p>
        <p className="mt-1 text-sm">{unitDone ? 'Badge: Unit 1 Sketch structure' : 'Unit 1 badge is still waiting.'}</p>
        <p className="mt-1 text-sm text-muted">Unit 2 is not built yet, and it is not marked complete.</p>
        <p className="mt-1 text-sm">
          {progress.completedCircuitChallenge ? 'Circuit challenge saved.' : 'Circuit challenge is still open.'}
        </p>
        <p className="mt-2 text-sm text-muted">
          Badges: {progress.badges.length ? progress.badges.join(', ') : 'none yet'}
        </p>
      </section>
      <section>
        <h3 className="mb-2 text-2xl">Saved practice attempts</h3>
        {progress.attempts.length === 0 ? (
          <p className="text-sm text-muted">Practice attempts will show the code you tried and how long it took.</p>
        ) : (
          <ul className="space-y-2">
            {progress.attempts.map((attempt) => (
              <li key={attempt.id} className="toy-card p-3">
                <p className="text-sm">
                  {attempt.promptId} · {attempt.variant} · {attempt.passed ? 'passed' : 'not yet'} ·{' '}
                  {formatDuration(attempt.durationMs)} · {formatWhen(attempt.submittedAt)}
                </p>
                <pre className="code-line-scroll mt-2 font-mono text-muted">{attempt.code || '(empty)'}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
