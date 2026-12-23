import { Link } from 'react-router-dom'
import { BUILDS, BUILD_TRACKS } from '../data/builds.ts'
import { buildUnlocked, missingUnlocks } from '../lib/buildUnlock.ts'
import { useBuilds } from '../state/BuildContext.tsx'
import { useProgress } from '../state/ProgressContext.tsx'

export function BuildsPage() {
  const { progress } = useProgress()
  const { builds } = useBuilds()

  return (
    <div className="space-y-5">
      <h2 className="page-title">Builds</h2>
      <p className="text-muted">Bench tasks for the board you have. A Build opens after the lessons that make it safe.</p>
      <p className="flex flex-wrap gap-3">
        <Link to="/builds/log" className="inline-flex min-h-11 items-center text-copper-2">
          Build log
        </Link>
      </p>

      {BUILD_TRACKS.map((track) => (
        <section key={track.id} className="space-y-2">
          <h3 className="text-xl font-semibold">{track.title}</h3>
          <p className="text-sm text-muted">{track.blurb}</p>
          {track.open
            ? BUILDS.filter((build) => build.trackId === track.id).map((build) => {
                const done = builds.completedBuildIds.includes(build.id)
                const open = buildUnlocked(build, progress)
                const missing = missingUnlocks(build, progress)
                const body = (
                  <>
                    <span>
                      <span className="block text-xs text-muted">{build.board.voltage} · {build.xp} Build XP</span>
                      <span className="font-medium">{build.title}</span>
                      {!open ? <span className="mt-1 block text-sm text-muted">{missing.join(' ')}</span> : null}
                    </span>
                    <span className="text-sm text-copper-2">{done ? 'Done' : open ? 'Ready' : 'Locked'}</span>
                  </>
                )
                return open ? (
                  <Link key={build.id} to={`/builds/${build.id}`} className="toy-card flex min-h-14 flex-col items-start gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    {body}
                  </Link>
                ) : (
                  <div key={build.id} className="toy-card toy-card-locked flex min-h-14 flex-col items-start gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    {body}
                  </div>
                )
              })
            : null}
        </section>
      ))}
    </div>
  )
}
