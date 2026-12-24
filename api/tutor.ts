import { requireIdentity } from '../cursor/identity.ts'
import { sql } from '../server/db.ts'
import { TUTOR_CAP, TUTOR_SYSTEM, clip } from '../server/tutorPrompt.ts'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'private, no-store' },
  })
}

function todayKey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

async function viewerKey(request: Request) {
  const identity = await requireIdentity(request)
  if (identity instanceof Response) return identity
  if (identity.kind !== 'person') return json({ error: 'Only the signed-in owner can use the tutor.' }, 403)
  return `${identity.stage}:${identity.sub}`
}

async function usedToday(viewer: string) {
  const rows = await sql<{ used: number }>('select used from tutor_daily_usage where viewer = $1 and day = $2', [
    viewer,
    todayKey(),
  ])
  return rows[0]?.used ?? 0
}

async function takeTurn(viewer: string) {
  const rows = await sql<{ used: number }>(
    `insert into tutor_daily_usage (viewer, day, used)
     values ($1, $2, 1)
     on conflict (viewer, day) do update
       set used = tutor_daily_usage.used + 1
       where tutor_daily_usage.used < $3
     returning used`,
    [viewer, todayKey(), TUTOR_CAP],
  )
  return rows[0]?.used ?? null
}

export async function GET(request: Request) {
  const viewer = await viewerKey(request)
  if (viewer instanceof Response) return viewer
  try {
    const used = await usedToday(viewer)
    return json({
      cap: TUTOR_CAP,
      remaining: Math.max(0, TUTOR_CAP - used),
      ready: Boolean(process.env.XAI_API_KEY?.trim()),
    })
  } catch {
    return json({ error: 'The tutor could not read today’s limit.' }, 500)
  }
}

export async function POST(request: Request) {
  const viewer = await viewerKey(request)
  if (viewer instanceof Response) return viewer

  const key = process.env.XAI_API_KEY?.trim() ?? ''
  if (!key) return json({ error: 'The tutor key is not set on this server.' }, 503)

  let body: { message?: unknown; history?: unknown; context?: unknown }
  try {
    body = (await request.json()) as { message?: unknown; history?: unknown; context?: unknown }
  } catch {
    return json({ error: 'The tutor could not read that message.' }, 400)
  }

  const message = clip(body.message, 2000)
  if (!message) return json({ error: 'Write a question first.' }, 400)

  const history = Array.isArray(body.history)
    ? body.history
        .slice(-12)
        .map((item) => {
          const row = item as { role?: unknown; content?: unknown }
          const role = row.role === 'assistant' ? 'assistant' : row.role === 'user' ? 'user' : null
          const content = clip(row.content, 2000)
          return role && content ? { role, content } : null
        })
        .filter((item): item is ChatMessage => item !== null)
    : []

  const context = body.context && typeof body.context === 'object' ? (body.context as Record<string, unknown>) : {}
  const study = [
    clip(context.lessonTitle, 200) && `Lesson: ${clip(context.lessonTitle, 200)}`,
    clip(context.lessonText, 2500) && `Lesson text:\n${clip(context.lessonText, 2500)}`,
    clip(context.exercise, 1000) && `Current question: ${clip(context.exercise, 1000)}`,
    clip(context.code, 4000) && `Code on screen:\n${clip(context.code, 4000)}`,
    clip(context.answer, 1000) && `Learner answer: ${clip(context.answer, 1000)}`,
    clip(context.grade, 40) && `Answer result: ${clip(context.grade, 40)}`,
    clip(context.partName, 80) && `Open part card: ${clip(context.partName, 80)}`,
    clip(context.partNotes, 1500) && `Part notes:\n${clip(context.partNotes, 1500)}`,
    context.coaching === true ? 'This is an exercise or writing prompt. Hint first unless the learner asks for the full answer.' : '',
  ]
    .filter(Boolean)
    .join('\n\n')

  let used: number | null
  try {
    used = await takeTurn(viewer)
  } catch {
    return json({ error: 'The tutor could not update today’s limit.' }, 500)
  }
  if (used === null) return json({ error: `Today’s tutor limit is ${TUTOR_CAP} messages. Try again tomorrow.`, remaining: 0 }, 429)

  const upstream = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'grok-4.7',
      stream: true,
      temperature: 0.4,
      max_tokens: 700,
      messages: [
        { role: 'system', content: TUTOR_SYSTEM },
        { role: 'system', content: study ? `Current study context:\n${study}` : 'No lesson is open.' },
        ...history,
        { role: 'user', content: message },
      ],
    }),
  })

  if (!upstream.ok || !upstream.body) {
    return json({ error: 'The tutor could not reach the model. Try again.' }, 502)
  }

  const encoder = new TextEncoder()
  const decoder = new TextDecoder()
  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body!.getReader()
      let buffer = ''
      const send = (payload: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`))
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''
          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed.startsWith('data:')) continue
            const data = trimmed.slice(5).trim()
            if (data === '[DONE]') continue
            try {
              const parsed = JSON.parse(data) as { choices?: { delta?: { content?: string } }[] }
              const text = parsed.choices?.[0]?.delta?.content
              if (text) send({ text })
            } catch {
              // A partial provider frame is ignored. The next chunk completes it only if the line was whole.
            }
          }
        }
        send({ done: true, remaining: Math.max(0, TUTOR_CAP - used) })
      } catch {
        send({ error: 'The tutor reply stopped early. Try again.' })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'private, no-store',
    },
  })
}
