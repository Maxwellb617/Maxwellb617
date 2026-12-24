import { Link } from 'react-router-dom'
import { PLAYABLE_UNIT_IDS, UNITS } from '../data/units.ts'
import { unit1ProgressRatio } from '../lib/progress.ts'
import { useProgress } from '../state/ProgressContext.tsx'

// Home path: completed, current, and locked units on a chunky jumper-wire trail.
export function HomePath() {
  const { progress, unitDone } = useProgress()
  const ratio = unit1ProgressRatio(progress)

  return (
    <div>
      <section className="toy-card board-holes mb-6 p-5">
        <p className="text-sm font-semibold text-copper-2">Maxwell’s bench</p>
        <h2 className="page-title mt-1">Follow the jumper path</h2>
        <p className="mt-2 text-muted">
          Unit 2 is still unbuilt and is not marked complete. The circuit unit and Digital output are open so you can play the new work. Later units stay locked.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 text-center text-sm sm:grid-cols-3">
          <div className="rounded-3xl bg-board-2 p-3 shadow-[0_5px_0_#08101f]">
            <p className="text-muted">XP</p>
            <p className="text-2xl">{progress.xp}</p>
          </div>
          <div className="rounded-3xl bg-[#1c3a5c] p-3 shadow-[0_5px_0_#08101f]">
            <p className="text-muted">Streak</p>
            <p className="text-2xl">{progress.streak}d</p>
          </div>
          <div className="rounded-3xl bg-[#3a2418] p-3 shadow-[0_5px_0_#08101f]">
            <p className="text-muted">Unit 1</p>
            <p className="text-2xl">{Math.round(ratio * 100)}%</p>
          </div>
        </div>
        <div className="mt-4 h-5 overflow-hidden rounded-full border-4 border-line bg-board">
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
          const playable = PLAYABLE_UNIT_IDS.has(unit.id)
          const locked = !playable
          const completed = unit.id === 1 && unitDone
          const current = unit.id === 1 && !unitDone
          const open = playable && unit.id !== 1
          const status = completed
            ? 'Completed'
            : current
              ? 'Current'
              : unit.id === 2
                ? 'Not built yet'
                : open
                  ? 'Open'
                  : 'Locked'
          const body = (
            <div
              className={`toy-card ml-12 p-4 ${
                locked ? 'toy-card-locked' : current ? 'toy-card-current' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold uppercase tracking-wide text-muted">Unit {unit.id}</p>
                  <h3 className="text-2xl">{unit.title}</h3>
                  <p className="mt-1 text-sm text-muted">{unit.blurb}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
                    completed
                      ? 'bg-led text-[#0c1428]'
                      : current || open
                        ? 'bg-copper text-[#1a120c]'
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
                    : current || open
                      ? 'bead-bounce border-copper bg-amber'
                      : 'border-line bg-panel'
                }`}
                aria-hidden="true"
              />
              {playable ? (
                <Link to={`/unit/${unit.id}`} className="block">
                  {body}
                </Link>
              ) : (
                <div aria-disabled="true">{body}</div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
