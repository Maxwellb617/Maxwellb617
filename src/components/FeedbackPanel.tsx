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
      className={`correct-pop relative z-0 mt-3 rounded-[28px] border-4 p-4 ${
        correct ? 'border-led bg-[#12352f] shadow-[0_8px_0_#0d5c4e]' : 'border-coral bg-[#3a1820] shadow-[0_8px_0_#8a2434]'
      }`}
      role="status"
    >
      <p className="mb-2 text-2xl">
        {correct ? 'Yes! That traces cleanly.' : 'Oops. Not quite. Here is the snag.'}
      </p>
      <p className="text-sm leading-6 text-ink">{explanation}</p>
      {analogy ? <p className="mt-2 text-sm leading-6 text-muted">Designer note: {analogy}</p> : null}
    </div>
  )
}
