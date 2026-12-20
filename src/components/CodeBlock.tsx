import { highlightArduino } from '../lib/highlight.ts'

// Read-only code with Arduino colors. Used in lessons and solutions.
export function CodeBlock({
  code,
  caption,
}: {
  code: string
  caption?: string
}) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-[#0d120c]">
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-ink sm:text-sm">
        <code dangerouslySetInnerHTML={{ __html: highlightArduino(code) }} />
      </pre>
      {caption ? (
        <figcaption className="border-t border-line px-4 py-2 text-sm text-muted">{caption}</figcaption>
      ) : null}
      <style>{`
        .tok-comment { color: #8aa07a; font-style: italic; }
        .tok-key { color: #e0a15a; }
        .tok-later { color: #7dffb3; }
        .tok-num { color: #f0c14a; }
        .tok-string { color: #f0c14a; }
        .tok-punct { color: #d7c7b0; }
      `}</style>
    </figure>
  )
}
