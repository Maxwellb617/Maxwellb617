import { formatDuration, formatWhen } from '../lib/dates.ts'
import { unit1ProgressRatio } from '../lib/progress.ts'
import { useProgress } from '../state/ProgressContext.tsx'

export function ProgressView() {
  const { progress, unitDone } = useProgress()

  return (
    <div className="space-y-5">
      <h2 className="text-3xl font-bold">Progress</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-panel p-4">
          <p className="text-sm text-muted">XP</p>
          <p className="text-3xl font-bold">{progress.xp}</p>
        </div>
        <div className="rounded-2xl bg-panel p-4">
          <p className="text-sm text-muted">Daily streak</p>
          <p className="text-3xl font-bold">{progress.streak}</p>
        </div>
      </div>
      <section className="rounded-2xl bg-panel p-4">
        <h3 className="font-semibold">Unit completion</h3>
        <p className="mt-2 text-sm text-muted">Unit 1 is {Math.round(unit1ProgressRatio(progress) * 100)}% complete.</p>
        <p className="mt-1 text-sm">{unitDone ? 'Badge: Unit 1 Sketch structure' : 'Unit 1 badge is still dark.'}</p>
        <p className="mt-2 text-sm text-muted">
          Badges: {progress.badges.length ? progress.badges.join(', ') : 'none yet'}
        </p>
      </section>
      <section>
        <h3 className="mb-2 text-lg font-semibold">Saved practice attempts</h3>
        {progress.attempts.length === 0 ? (
          <p className="text-sm text-muted">Practice attempts will show the code you tried and how long it took.</p>
        ) : (
          <ul className="space-y-2">
            {progress.attempts.map((attempt) => (
              <li key={attempt.id} className="rounded-2xl border border-line bg-panel p-3">
                <p className="text-sm">
                  {attempt.promptId} · {attempt.variant} · {attempt.passed ? 'passed' : 'not yet'} ·{' '}
                  {formatDuration(attempt.durationMs)} · {formatWhen(attempt.submittedAt)}
                </p>
                <pre className="mt-2 overflow-x-auto font-mono text-xs text-muted">{attempt.code || '(empty)'}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
