import type { AnswerGrade } from '../lib/answerGrade.ts'

// Shows the submitted answer and slides an underline under the part that is off.
export function AnswerMarker({ grade }: { grade: AnswerGrade }) {
  if (!grade.shown || grade.markStart === undefined || grade.markEnd === undefined) return null
  const start = Math.max(0, grade.markStart)
  const end = Math.max(start, grade.markEnd)
  const before = grade.shown.slice(0, start)
  const marked = grade.shown.slice(start, end) || ' '
  const after = grade.shown.slice(end)
  const tone = grade.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'

  return (
    <p className="font-mono text-sm leading-6 text-ink" aria-hidden="true">
      {before}
      <span className={`answer-marker ${tone}`}>{marked === ' ' ? '\u00a0' : marked}</span>
      {after}
    </p>
  )
}
