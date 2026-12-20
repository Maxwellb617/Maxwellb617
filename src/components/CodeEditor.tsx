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
          className="min-h-11 rounded-xl bg-panel-2 px-3 text-sm"
          onClick={() => setOpen((current) => !current)}
        >
          Autocomplete
        </button>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-line bg-[#0d120c]">
        <pre
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-auto whitespace-pre p-4 font-mono text-[13px] leading-6 text-ink sm:text-sm"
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
          className="relative min-h-64 w-full resize-y whitespace-pre bg-transparent p-4 font-mono text-[13px] leading-6 text-transparent caret-led outline-none sm:text-sm"
        />
      </div>
      <p className="mt-2 text-xs text-muted">Tip: press Ctrl+Space or tap Autocomplete. Tab accepts the first suggestion.</p>
      {open ? (
        <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Arduino suggestions">
          {visible.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                className="min-h-11 w-full rounded-xl border border-line bg-panel px-2 font-mono text-xs"
                onClick={() => insertSnippet(item.insert)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <style>{`
        .tok-comment { color: #8aa07a; font-style: italic; }
        .tok-key { color: #e0a15a; }
        .tok-later { color: #7dffb3; }
        .tok-num { color: #f0c14a; }
        .tok-string { color: #f0c14a; }
        .tok-punct { color: #d7c7b0; }
      `}</style>
    </div>
  )
}
