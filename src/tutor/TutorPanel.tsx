import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { highlightArduino } from '../lib/highlight.ts'
import { readJson, writeJson } from '../lib/storage.ts'
import { useTutor } from './TutorContext.tsx'
import type { TutorMessage } from './types.ts'

const CHIPS = ['Explain simpler', 'Give me a hint', 'Why was I wrong?', 'What does this line do?', 'How do I wire this?']

function historyKey(threadId: string) {
  return `trace.tutor.v1.${threadId}`
}

function MessageBody({ content }: { content: string }) {
  const parts = content.split(/```(?:\w+)?\n?/)
  return (
    <div className="space-y-2">
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const code = part.replace(/\n$/, '')
          return (
            <figure key={index} className="overflow-hidden rounded-2xl border-2 border-sky bg-lcd">
              <pre className="code-scroll p-3 font-mono text-sm text-lcd-ink">
                <code dangerouslySetInnerHTML={{ __html: highlightArduino(code) }} />
              </pre>
              <button
                type="button"
                className="min-h-11 w-full border-t border-sky/40 text-sm text-sky"
                onClick={() => void navigator.clipboard?.writeText(code)}
              >
                Copy code
              </button>
            </figure>
          )
        }
        return part ? (
          <p key={index} className="whitespace-pre-wrap text-sm leading-6">
            {part}
          </p>
        ) : null
      })}
    </div>
  )
}

export function TutorPanel() {
  const { open, setOpen, draft, setDraft, context } = useTutor()
  const { pathname } = useLocation()
  const lessonFocus = /\/unit\/\d+\/lesson\//.test(pathname)
  const [messages, setMessages] = useState<TutorMessage[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [remaining, setRemaining] = useState<number | null>(null)
  const [ready, setReady] = useState(true)
  const listRef = useRef<HTMLDivElement>(null)
  const lastUser = useRef('')

  useEffect(() => {
    setMessages(readJson<TutorMessage[]>(historyKey(context.threadId), []))
    setError(null)
  }, [context.threadId])

  useEffect(() => {
    if (!open) return
    void fetch('/api/tutor')
      .then(async (response) => {
        const body = (await response.json()) as { remaining?: number; ready?: boolean; error?: string }
        if (!response.ok) throw new Error(body.error || 'The tutor is unavailable.')
        setRemaining(body.remaining ?? null)
        setReady(body.ready !== false)
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'The tutor is unavailable.')
      })
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight)
  }, [messages, busy])

  async function send(text: string) {
    const message = text.trim()
    if (!message || busy) return
    lastUser.current = message
    setDraft('')
    setError(null)
    setBusy(true)
    const history = messages
    const nextMessages = [...history, { role: 'user' as const, content: message }]
    setMessages(nextMessages)
    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, history, context }),
      })
      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => null)) as { error?: string; remaining?: number } | null
        if (typeof body?.remaining === 'number') setRemaining(body.remaining)
        throw new Error(body?.error || 'The tutor could not answer.')
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let reply = ''
      setMessages([...nextMessages, { role: 'assistant', content: '' }])
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const frames = buffer.split('\n\n')
        buffer = frames.pop() ?? ''
        for (const frame of frames) {
          const line = frame.split('\n').find((item) => item.startsWith('data:'))
          if (!line) continue
          const payload = JSON.parse(line.slice(5).trim()) as { text?: string; error?: string; remaining?: number }
          if (payload.error) throw new Error(payload.error)
          if (payload.text) {
            reply += payload.text
            setMessages([...nextMessages, { role: 'assistant', content: reply }])
          }
          if (typeof payload.remaining === 'number') setRemaining(payload.remaining)
        }
      }
      const saved = [...nextMessages, { role: 'assistant' as const, content: reply }]
      setMessages(saved)
      writeJson(historyKey(context.threadId), saved)
    } catch (reason) {
      setMessages(history)
      setDraft(message)
      setError(reason instanceof Error ? reason.message : 'The tutor could not answer.')
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    if (lessonFocus) return null
    return (
      <button type="button" className="tutor-ask toy-btn bg-copper text-[#1a120c]" onClick={() => setOpen(true)}>
        Ask
      </button>
    )
  }

  return (
    <section className="tutor-panel" role="dialog" aria-label="Trace tutor">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Ask Trace</h2>
          <p className="text-xs text-muted">
            {remaining === null ? 'Tutor' : `${remaining} messages left today`}
            {ready ? '' : ' · key not set on this server'}
          </p>
        </div>
        <button type="button" className="min-h-11 px-3 text-sm text-copper-2" onClick={() => setOpen(false)}>
          Close
        </button>
      </header>
      <div ref={listRef} className="tutor-log">
        {messages.length === 0 ? <p className="text-sm text-muted">Ask about the lesson, the code, or a part.</p> : null}
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={message.role === 'user' ? 'tutor-user' : 'tutor-assistant'}>
            {message.role === 'assistant' ? <MessageBody content={message.content || '…'} /> : <p className="text-sm leading-6">{message.content}</p>}
          </div>
        ))}
        {busy ? <p className="text-sm text-muted">Tutor is writing…</p> : null}
        {error ? (
          <div className="space-y-2">
            <p className="text-sm text-coral">{error}</p>
            <button type="button" className="toy-btn min-h-11 bg-panel px-3 text-sm" onClick={() => void send(lastUser.current || draft)}>
              Retry
            </button>
          </div>
        ) : null}
      </div>
      <div className="tutor-chips">
        {CHIPS.map((chip) => (
          <button key={chip} type="button" className="min-h-11 rounded-full border-2 border-line px-3 text-sm" onClick={() => void send(chip)} disabled={busy}>
            {chip}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          void send(draft)
        }}
      >
        <label className="sr-only" htmlFor="tutor-input">
          Question for the tutor
        </label>
        <input
          id="tutor-input"
          className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-board px-3 text-ink"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask a question"
        />
        <button type="submit" className="toy-btn min-h-12 bg-copper px-4 text-[#1a120c]" disabled={busy || !draft.trim()}>
          Send
        </button>
      </form>
    </section>
  )
}
