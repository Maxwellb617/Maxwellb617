import type { ReactNode } from 'react'
import type { AnswerTone } from '../lib/answerGrade.ts'

// Immediate feedback after an answer. Color is never the only signal:
// the panel also uses words and a mark.
export function FeedbackPanel({
  correct,
  tone,
  message,
  explanation,
  analogy,
  visual,
  compact = false,
  bare = false,
}: {
  correct: boolean
  tone?: AnswerTone
  message?: string
  explanation: string
  analogy?: string
  visual?: ReactNode
  compact?: boolean
  bare?: boolean
}) {
  const kind = correct ? 'correct' : tone === 'near' ? 'near' : 'wrong'
  const heading =
    message ??
    (kind === 'correct' ? 'Yes! That traces cleanly.' : kind === 'near' ? 'Almost! Have another look.' : 'Not quite. Try again.')

  return (
    <div
      className={`relative z-0 ${bare ? 'lesson-sheet-copy-text' : `rounded-xl ${compact ? 'border p-2' : 'mt-3 border p-4'} ${
        kind === 'correct'
          ? 'border-led bg-[#12352f]'
          : kind === 'near'
            ? 'border-amber bg-[#2a2414]'
            : 'border-[#c98993] bg-[#2a1c22]'
      }`}`}
      role="status"
    >
      <p className={bare ? 'lesson-sheet-heading' : `font-semibold ${compact ? 'mb-0.5 text-sm leading-5' : 'mb-2 text-2xl'}`}>{heading}</p>
      <p className={bare ? 'lesson-sheet-explain' : `${compact ? 'text-xs leading-4' : 'text-sm leading-5'} text-ink`}>{explanation}</p>
      {visual}
      {analogy && !compact ? <p className="mt-2 text-sm leading-6 text-muted">Designer note: {analogy}</p> : null}
    </div>
  )
}
