import { highlightArduino } from '../lib/highlight.ts'

// Read-only code on a toy LCD screen. Used in lessons and solutions.
export function CodeBlock({
  code,
  caption,
}: {
  code: string
  caption?: string
}) {
  return (
    <figure className="overflow-hidden rounded-[28px] border-4 border-sky bg-lcd shadow-[0_8px_0_#154ea8]">
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-lcd-ink sm:text-sm">
        <code dangerouslySetInnerHTML={{ __html: highlightArduino(code) }} />
      </pre>
      {caption ? (
        <figcaption className="border-t-4 border-sky/40 px-4 py-2 text-sm text-[#d7ecff]">{caption}</figcaption>
      ) : null}
    </figure>
  )
}
