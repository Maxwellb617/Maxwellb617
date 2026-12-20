// Immediate feedback after an answer. Color is never the only signal:
// the panel also uses words and a mark.
export function FeedbackPanel({
  correct,
  explanation,
  analogy,
}: {
  correct: boolean
  explanation: string
  analogy?: string
}) {
  return (
    <div
      className={`correct-pop rounded-2xl border p-4 ${
        correct ? 'border-led bg-[#173022]' : 'border-coral bg-[#2a1b18]'
      }`}
      role="status"
    >
      <p className="mb-2 text-lg font-semibold">
        {correct ? 'Yes. That traces cleanly.' : 'Not quite. Here is the snag.'}
      </p>
      <p className="text-sm leading-6 text-ink">{explanation}</p>
      {analogy ? <p className="mt-2 text-sm leading-6 text-muted">Designer note: {analogy}</p> : null}
    </div>
  )
}
