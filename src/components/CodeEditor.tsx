import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { highlightArduino } from '../lib/highlight.ts'

// Unit 1 autocomplete pieces only. Later functions are not required here.
const SUGGESTIONS = [
  { label: 'void setup() {', insert: 'void setup() {\n  \n}' },
  { label: 'void loop() {', insert: 'void loop() {\n  \n}' },
  { label: 'void', insert: 'void' },
  { label: 'setup', insert: 'setup' },
  { label: 'loop', insert: 'loop' },
  { label: '// comment', insert: '// ' },
  { label: '{ }', insert: '{\n  \n}' },
  { label: ';', insert: ';' },
]

export function CodeEditor({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (next: string) => void
  label: string
}) {
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)
  const [open, setOpen] = useState(false)
  const highlighted = useMemo(() => highlightArduino(value || ' '), [value])

  const prefix = useMemo(() => {
    const caret = areaRef.current?.selectionStart ?? value.length
    const before = value.slice(0, caret)
    const match = before.match(/[A-Za-z/]*$/)
    return match?.[0] ?? ''
  }, [value])

  const visible = SUGGESTIONS.filter((item) =>
    prefix ? item.label.toLowerCase().includes(prefix.toLowerCase()) || item.insert.startsWith(prefix) : true,
  )

  function insertSnippet(snippet: string) {
    const area = areaRef.current
    const start = area?.selectionStart ?? value.length
    const end = area?.selectionEnd ?? value.length
    const before = value.slice(0, start)
    const token = before.match(/[A-Za-z/]*$/)?.[0] ?? ''
    const next = `${before.slice(0, before.length - token.length)}${snippet}${value.slice(end)}`
    onChange(next)
    setOpen(false)
    requestAnimationFrame(() => {
      area?.focus()
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === ' ') {
      event.preventDefault()
      setOpen(true)
    }
    if (event.key === 'Escape') setOpen(false)
    if (event.key === 'Tab' && open && visible[0]) {
      event.preventDefault()
      insertSnippet(visible[0].insert)
    }
  }

  return (
    <div className="relative">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="trace-editor" className="font-medium">
          {label}
        </label>
        <button
          type="button"
          className="toy-btn toy-btn-sky min-h-11 bg-sky px-3 text-sm text-[#0c1428]"
          onClick={() => setOpen((current) => !current)}
        >
          Autocomplete
        </button>
      </div>
      <div className="relative overflow-hidden rounded-[28px] border-4 border-sky bg-lcd shadow-[0_8px_0_#08101f]">
        <pre
          ref={highlightRef}
          aria-hidden="true"
          className="code-scroll pointer-events-none absolute inset-0 overflow-auto p-4 font-mono leading-7 text-lcd-ink sm:p-5"
          dangerouslySetInnerHTML={{ __html: `${highlighted}\n` }}
        />
        <textarea
          id="trace-editor"
          ref={areaRef}
          value={value}
          spellCheck={false}
          onChange={(event) => {
            onChange(event.target.value)
            setOpen(true)
          }}
          onKeyDown={onKeyDown}
          onScroll={(event) => {
            const highlight = highlightRef.current
            if (!highlight) return
            highlight.scrollTop = event.currentTarget.scrollTop
            highlight.scrollLeft = event.currentTarget.scrollLeft
          }}
          className="relative min-h-72 w-full resize-y overflow-auto whitespace-pre bg-transparent p-4 font-mono text-[max(13px,0.8125rem)] leading-7 text-transparent caret-amber outline-none sm:p-5 sm:text-[max(13px,0.875rem)]"
        />
      </div>
      <p className="mt-2 text-xs text-muted">Tip: press Ctrl+Space or tap Autocomplete. Tab accepts the first suggestion.</p>
      {open ? (
        <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4" aria-label="Arduino suggestions">
          {visible.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                className="min-h-11 w-full rounded-2xl border-4 border-line bg-panel px-2 font-mono text-sm text-ink shadow-[0_4px_0_#08101f]"
                onClick={() => insertSnippet(item.insert)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
