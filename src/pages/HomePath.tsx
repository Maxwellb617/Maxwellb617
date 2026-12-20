import { Link } from 'react-router-dom'
import { UNITS } from '../data/units.ts'
import { unit1ProgressRatio } from '../lib/progress.ts'
import { useProgress } from '../state/ProgressContext.tsx'

// Home path: completed, current, and locked units on a copper trace.
export function HomePath() {
  const { progress, unitDone } = useProgress()
  const ratio = unit1ProgressRatio(progress)

  return (
    <div>
      <section className="board-holes mb-6 rounded-3xl border border-line bg-panel p-5">
        <p className="text-sm text-copper-2">Maxwell’s bench</p>
        <h2 className="mt-1 text-3xl font-bold">Follow the copper path</h2>
        <p className="mt-2 text-muted">
          Unit 1 is open. Later units stay locked until a future slice. Your Inland Uno can wait on the desk.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-2xl bg-board p-3">
            <p className="text-muted">XP</p>
            <p className="text-xl font-bold">{progress.xp}</p>
          </div>
          <div className="rounded-2xl bg-board p-3">
            <p className="text-muted">Streak</p>
            <p className="text-xl font-bold">{progress.streak}d</p>
          </div>
          <div className="rounded-2xl bg-board p-3">
            <p className="text-muted">Unit 1</p>
            <p className="text-xl font-bold">{Math.round(ratio * 100)}%</p>
          </div>
        </div>
        {progress.badges.length > 0 ? (
          <p className="mt-3 text-sm text-led">Badges: {progress.badges.join(', ')}</p>
        ) : (
          <p className="mt-3 text-sm text-muted">No badges yet. Finish a lesson to light the first one.</p>
        )}
      </section>

      <ol className="trace-path relative space-y-4 pl-2">
        {UNITS.map((unit) => {
          const locked = unit.id !== 1
          const completed = unit.id === 1 && unitDone
          const current = unit.id === 1 && !unitDone
          const status = completed ? 'Completed' : current ? 'Current' : 'Locked'
          const body = (
            <div
              className={`ml-10 rounded-3xl border p-4 ${
                locked ? 'border-line bg-board-2 opacity-70' : 'border-copper bg-panel'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">Unit {unit.id}</p>
                  <h3 className="text-xl font-semibold">{unit.title}</h3>
                  <p className="mt-1 text-sm text-muted">{unit.blurb}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    completed ? 'bg-led text-board' : current ? 'bg-copper text-board' : 'bg-panel-2 text-muted'
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>
          )

          return (
            <li key={unit.id} className="relative">
              <span
                className={`absolute left-3 top-5 h-6 w-6 rounded-full border-4 ${
                  completed
                    ? 'border-led bg-led'
                    : current
                      ? 'border-copper bg-copper-2'
                      : 'border-line bg-board'
                }`}
                aria-hidden="true"
              />
              {locked ? (
                <div aria-disabled="true">{body}</div>
              ) : (
                <Link to="/unit/1" className="block">
                  {body}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
