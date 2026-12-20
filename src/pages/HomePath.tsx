import { Link } from 'react-router-dom'
import { UNITS } from '../data/units.ts'
import { unit1ProgressRatio } from '../lib/progress.ts'
import { useProgress } from '../state/ProgressContext.tsx'

// Home path: completed, current, and locked units on a chunky jumper-wire trail.
export function HomePath() {
  const { progress, unitDone } = useProgress()
  const ratio = unit1ProgressRatio(progress)

  return (
    <div>
      <section className="toy-card board-holes mb-6 p-5">
        <p className="text-sm font-extrabold text-copper-2">Maxwell’s bench</p>
        <h2 className="mt-1 text-4xl">Follow the jumper path</h2>
        <p className="mt-2 text-muted">
          Unit 1 is open. Later units stay locked until a future slice. Your Inland Uno can wait on the desk.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-3xl bg-board-2 p-3 shadow-[0_5px_0_#e0b24a]">
            <p className="text-muted">XP</p>
            <p className="text-2xl">{progress.xp}</p>
          </div>
          <div className="rounded-3xl bg-[#d7ecff] p-3 shadow-[0_5px_0_#8bb8ef]">
            <p className="text-muted">Streak</p>
            <p className="text-2xl">{progress.streak}d</p>
          </div>
          <div className="rounded-3xl bg-[#ffe0d2] p-3 shadow-[0_5px_0_#f0a888]">
            <p className="text-muted">Unit 1</p>
            <p className="text-2xl">{Math.round(ratio * 100)}%</p>
          </div>
        </div>
        <div className="mt-4 h-5 overflow-hidden rounded-full border-4 border-line bg-white">
          <div
            className="h-full rounded-full bg-copper"
            style={{ width: `${Math.max(8, Math.round(ratio * 100))}%` }}
            aria-hidden="true"
          />
        </div>
        <p className="sr-only">Unit 1 is {Math.round(ratio * 100)} percent complete.</p>
        {progress.badges.length > 0 ? (
          <p className="mt-3 text-sm text-led">Badges: {progress.badges.join(', ')}</p>
        ) : (
          <p className="mt-3 text-sm text-muted">No badges yet. Finish a lesson to light the first one.</p>
        )}
      </section>

      <ol className="trace-path relative space-y-5 pl-2">
        {UNITS.map((unit) => {
          const locked = unit.id !== 1
          const completed = unit.id === 1 && unitDone
          const current = unit.id === 1 && !unitDone
          const status = completed ? 'Completed' : current ? 'Current' : 'Locked'
          const body = (
            <div
              className={`toy-card ml-12 p-4 ${
                locked ? 'opacity-80' : current ? 'border-copper shadow-[0_8px_0_#c2410c]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-muted">Unit {unit.id}</p>
                  <h3 className="text-2xl">{unit.title}</h3>
                  <p className="mt-1 text-sm text-muted">{unit.blurb}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    completed
                      ? 'bg-led text-white'
                      : current
                        ? 'bg-copper text-ink'
                        : 'bg-board-2 text-ink'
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
                className={`absolute left-2 top-5 h-8 w-8 rounded-full border-4 ${
                  completed
                    ? 'border-led bg-led'
                    : current
                      ? 'bead-bounce border-copper bg-amber'
                      : 'border-line bg-white'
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
