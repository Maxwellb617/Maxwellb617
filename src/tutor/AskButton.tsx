import { useTutor } from './TutorContext.tsx'
import type { TutorContext } from './types.ts'

export function AskButton({
  label = 'Ask about this',
  draft,
  patch,
}: {
  label?: string
  draft: string
  patch?: Partial<TutorContext>
}) {
  const { askAbout } = useTutor()
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center rounded-full border-2 border-line px-3 text-sm text-copper-2"
      onClick={() => askAbout(draft, patch)}
    >
      {label}
    </button>
  )
}
