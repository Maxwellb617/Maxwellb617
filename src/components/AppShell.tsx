import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useProgress } from '../state/ProgressContext.tsx'

// Shared chrome: name, XP, streak, and the main places to go.
export function AppShell() {
  const { progress } = useProgress()
  const { pathname } = useLocation()
  const lessonFocus = /\/unit\/\d+\/lesson\//.test(pathname)

  if (lessonFocus) {
    return (
      <div className="lesson-focus-root">
        <Outlet />
      </div>
    )
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `toy-btn flex min-h-12 min-w-0 flex-1 items-center justify-center px-1 text-center text-sm sm:text-base ${
      isActive ? 'bg-copper text-[#1a120c]' : 'bg-panel text-ink shadow-[0_6px_0_#08101f]'
    }`

  return (
    <div className="app-shell mx-auto flex w-full max-w-3xl flex-col">
      <header className="app-header shrink-0 border-b-4 border-line bg-board/95 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-copper-2">Night bench</p>
            <h1 className="app-title">Trace</h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="toy-chip px-3 py-2">
              XP <strong>{progress.xp}</strong>
            </span>
            <span className="toy-chip bg-board-2 px-3 py-2">
              Streak <strong>{progress.streak}</strong>
            </span>
          </div>
        </div>
      </header>
      <main className="app-main min-h-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <nav className="app-nav shrink-0 border-t-4 border-line bg-board/95">
        <div className="app-nav-row mx-auto grid max-w-3xl grid-cols-4 gap-2">
          <NavLink to="/" end className={linkClass}>
            Path
          </NavLink>
          <NavLink to="/builds" className={linkClass}>
            Builds
          </NavLink>
          <NavLink to="/review" className={linkClass}>
            Review
          </NavLink>
          <NavLink to="/progress" className={linkClass}>
            Progress
          </NavLink>
        </div>
      </nav>
    </div>
  )
}
