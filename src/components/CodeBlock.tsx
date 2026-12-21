import { highlightArduino } from '../lib/highlight.ts'

// Read-only code on a toy LCD screen. Used in lessons and solutions.
export function CodeBlock({
  code,
  caption,
  compact = false,
}: {
  code: string
  caption?: string
  compact?: boolean
}) {
  return (
    <figure className={`overflow-hidden border-sky bg-lcd ${compact ? 'lesson-code rounded-2xl border-2' : 'rounded-[28px] border-4 shadow-[0_8px_0_#08101f]'}`}>
      <pre className={`overflow-x-auto font-mono text-lcd-ink ${compact ? 'whitespace-pre-wrap px-2.5 py-2 text-[13px] leading-5' : 'p-5 text-sm leading-7 sm:text-base'}`}>
        <code dangerouslySetInnerHTML={{ __html: highlightArduino(code) }} />
      </pre>
      {caption ? (
        <figcaption className={`border-t border-sky/40 text-sky ${compact ? 'px-3 py-1 text-xs' : 'border-t-4 px-4 py-2 text-sm'}`}>{caption}</figcaption>
      ) : null}
    </figure>
  )
}
