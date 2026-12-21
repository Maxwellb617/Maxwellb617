import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useProgress } from '../state/ProgressContext.tsx'

// Shared chrome: name, XP, streak, and the three main places to go.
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
    `toy-btn flex min-h-12 flex-1 items-center justify-center px-3 text-base ${
      isActive ? 'bg-copper text-[#1a120c]' : 'bg-panel text-ink shadow-[0_6px_0_#08101f]'
    }`

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col">
      <header className="sticky top-0 z-30 border-b-4 border-line bg-board/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-copper-2">Night bench</p>
            <h1 className="text-3xl leading-tight sm:text-4xl">Trace</h1>
          </div>
          <div className="flex gap-2 text-sm">
            <span className="toy-chip px-3 py-2">
              XP <strong>{progress.xp}</strong>
            </span>
            <span className="toy-chip bg-board-2 px-3 py-2">
              Streak <strong>{progress.streak}</strong>
            </span>
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 py-5 pb-44">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t-4 border-line bg-board/95 px-3 py-3">
        <div className="mx-auto flex max-w-3xl gap-2">
          <NavLink to="/" end className={linkClass}>
            Path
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
