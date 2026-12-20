import { NavLink, Outlet } from 'react-router-dom'
import { useProgress } from '../state/ProgressContext.tsx'

// Shared chrome: name, XP, streak, and the three main places to go.
export function AppShell() {
  const { progress } = useProgress()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-12 flex-1 items-center justify-center rounded-xl px-3 text-sm font-semibold ${
      isActive ? 'bg-copper text-board' : 'text-muted'
    }`

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-board/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-copper-2">Personal path</p>
            <h1 className="text-2xl font-bold">Trace</h1>
          </div>
          <div className="flex gap-2 text-sm">
            <span className="rounded-full bg-panel px-3 py-2">
              XP <strong>{progress.xp}</strong>
            </span>
            <span className="rounded-full bg-panel px-3 py-2">
              Streak <strong>{progress.streak}</strong>
            </span>
          </div>
        </div>
      </header>
      <main className="flex-1 px-4 py-5 pb-28">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-board/95 px-3 py-3">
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
