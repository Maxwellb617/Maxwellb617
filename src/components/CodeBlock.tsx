import { useEffect, useRef, useState } from 'react'
import { highlightArduino } from '../lib/highlight.ts'
import { AskButton } from '../tutor/AskButton.tsx'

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
  const preRef = useRef<HTMLPreElement>(null)
  const [overflows, setOverflows] = useState(false)

  useEffect(() => {
    const pre = preRef.current
    if (!pre) return
    const sync = () => setOverflows(pre.scrollWidth - pre.clientWidth - pre.scrollLeft > 2)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(pre)
    pre.addEventListener('scroll', sync)
    return () => {
      observer.disconnect()
      pre.removeEventListener('scroll', sync)
    }
  }, [code])

  return (
    <figure className={`overflow-hidden border-sky bg-lcd ${compact ? 'lesson-code rounded-2xl border-2' : 'rounded-[28px] border-4 shadow-[0_8px_0_#08101f]'}`}>
      <div className={`code-frame ${overflows ? 'code-overflows' : ''}`}>
        <pre ref={preRef} className={`code-scroll font-mono text-lcd-ink ${compact ? 'px-2.5 py-2' : 'p-5'}`}>
          <code dangerouslySetInnerHTML={{ __html: highlightArduino(code) }} />
        </pre>
      </div>
      {caption ? (
        <figcaption className={`border-t border-sky/40 text-sky ${compact ? 'px-3 py-1 text-xs' : 'border-t-4 px-4 py-2 text-sm'}`}>{caption}</figcaption>
      ) : null}
      <div className={`flex justify-end border-t border-sky/30 ${compact ? 'px-2 py-1' : 'px-3 py-2'}`}>
        <AskButton draft="What does this code do?" patch={{ code }} />
      </div>
    </figure>
  )
}
