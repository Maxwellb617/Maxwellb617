import type { SimulatorLink } from '../data/simulators.ts'

// Opens a real public simulator page in a new tab.
export function SimulatorTryLink({ link }: { link: SimulatorLink }) {
  return (
    <div className="space-y-2">
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="toy-btn toy-btn-sky inline-flex min-h-12 w-full items-center justify-center bg-sky px-4 text-center text-[#0c1428]"
      >
        Try it in the simulator
      </a>
      <p className="text-sm leading-6 text-muted">{link.note}</p>
    </div>
  )
}
