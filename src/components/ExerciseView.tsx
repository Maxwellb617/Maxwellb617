import { useMemo, useState } from 'react'
import type { Exercise } from '../types.ts'
import { CodeBlock } from './CodeBlock.tsx'
import { FeedbackPanel } from './FeedbackPanel.tsx'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function normalizeAnswer(value: string): string {
  return value.trim()
}

// Renders one exercise and reports whether the learner got it right.
export function ExerciseView({
  exercise,
  onResolved,
}: {
  exercise: Exercise
  onResolved: (correct: boolean) => void
}) {
  const [locked, setLocked] = useState(false)
  const [correct, setCorrect] = useState(false)

  function finish(ok: boolean) {
    setLocked(true)
    setCorrect(ok)
    onResolved(ok)
  }

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold leading-7">{exercise.prompt}</p>
      {exercise.type === 'multiple-choice' || exercise.type === 'predict' ? (
        <ChoiceExercise exercise={exercise} locked={locked} onFinish={finish} />
      ) : null}
      {exercise.type === 'fill-blank' ? (
        <FillExercise exercise={exercise} locked={locked} onFinish={finish} />
      ) : null}
      {exercise.type === 'reorder' ? (
        <ReorderExercise exercise={exercise} locked={locked} onFinish={finish} />
      ) : null}
      {exercise.type === 'spot-bug' ? (
        <SpotBugExercise exercise={exercise} locked={locked} onFinish={finish} />
      ) : null}
      {exercise.type === 'match' ? (
        <MatchExercise exercise={exercise} locked={locked} onFinish={finish} />
      ) : null}
      {locked ? (
        <div className="relative z-0 pt-2">
          <FeedbackPanel correct={correct} explanation={exercise.explanation} analogy={exercise.analogy} />
        </div>
      ) : null}
    </div>
  )
}

function ChoiceExercise({
  exercise,
  locked,
  onFinish,
}: {
  exercise: Extract<Exercise, { type: 'multiple-choice' | 'predict' }>
  locked: boolean
  onFinish: (ok: boolean) => void
}) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="space-y-3">
      {exercise.code ? <CodeBlock code={exercise.code} caption={exercise.codeCaption} /> : null}
      {exercise.choices.map((choice) => {
        const selected = picked === choice.id
        return (
          <button
            key={choice.id}
            type="button"
            disabled={locked}
            onClick={() => setPicked(choice.id)}
            className={`min-h-12 w-full rounded-2xl border-4 px-4 py-3 text-left ${
              selected ? 'border-copper bg-panel-2 shadow-[0_6px_0_#c2410c]' : 'border-line bg-panel shadow-[0_6px_0_#e0b24a]'
            }`}
          >
            {choice.label}
          </button>
        )
      })}
      <button
        type="button"
        disabled={!picked || locked}
        onClick={() => onFinish(picked === exercise.answerId)}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-ink disabled:bg-board-2 disabled:text-ink"
      >
        Check answer
      </button>
    </div>
  )
}

function FillExercise({
  exercise,
  locked,
  onFinish,
}: {
  exercise: Extract<Exercise, { type: 'fill-blank' }>
  locked: boolean
  onFinish: (ok: boolean) => void
}) {
  const [values, setValues] = useState<string[]>(() => exercise.answers.map(() => ''))
  return (
    <div className="space-y-3">
      <CodeBlock code={exercise.snippet} />
      {exercise.answers.map((_, index) => (
        <label key={index} className="block text-sm">
          Blank {index + 1}
          <input
            value={values[index]}
            disabled={locked}
            onChange={(event) => {
              const next = [...values]
              next[index] = event.target.value
              setValues(next)
            }}
            className="mt-1 min-h-12 w-full rounded-2xl border-4 border-line bg-panel px-3 font-mono"
          />
        </label>
      ))}
      {exercise.hint ? <p className="text-sm text-muted">{exercise.hint}</p> : null}
      <button
        type="button"
        disabled={locked || values.some((value) => !value.trim())}
        onClick={() =>
          onFinish(values.every((value, index) => normalizeAnswer(value) === exercise.answers[index]))
        }
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-ink disabled:bg-board-2 disabled:text-ink"
      >
        Check answer
      </button>
    </div>
  )
}

function ReorderExercise({
  exercise,
  locked,
  onFinish,
}: {
  exercise: Extract<Exercise, { type: 'reorder' }>
  locked: boolean
  onFinish: (ok: boolean) => void
}) {
  const [lines, setLines] = useState(() => {
    let next = shuffle(exercise.lines)
    if (next.join('\n') === exercise.lines.join('\n')) next = shuffle(exercise.lines)
    return next
  })

  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= lines.length) return
    const next = [...lines]
    ;[next[index], next[target]] = [next[target], next[index]]
    setLines(next)
  }

  return (
    <div className="space-y-2">
      {lines.map((line, index) => (
        <div key={`${line}-${index}`} className="flex items-center gap-2 rounded-3xl border-4 border-line bg-panel p-2 shadow-[0_5px_0_#e0b24a]">
          <code className="flex-1 font-mono text-sm">{line || ' '}</code>
          <button type="button" className="toy-btn toy-btn-sky min-h-11 min-w-11 bg-sky text-white" disabled={locked} onClick={() => move(index, -1)} aria-label={`Move line ${index + 1} up`}>
            ↑
          </button>
          <button type="button" className="toy-btn toy-btn-sky min-h-11 min-w-11 bg-sky text-white" disabled={locked} onClick={() => move(index, 1)} aria-label={`Move line ${index + 1} down`}>
            ↓
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={locked}
        onClick={() => onFinish(lines.join('\n') === exercise.lines.join('\n'))}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-ink"
      >
        Check order
      </button>
    </div>
  )
}

function SpotBugExercise({
  exercise,
  locked,
  onFinish,
}: {
  exercise: Extract<Exercise, { type: 'spot-bug' }>
  locked: boolean
  onFinish: (ok: boolean) => void
}) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="space-y-2">
      {exercise.lines.map((line, index) => (
        <button
          key={`${line}-${index}`}
          type="button"
          disabled={locked}
          onClick={() => setPicked(index)}
          className={`min-h-12 w-full rounded-2xl border-4 px-3 py-2 text-left font-mono text-sm ${
            picked === index ? 'border-copper bg-panel-2 shadow-[0_6px_0_#c2410c]' : 'border-line bg-panel shadow-[0_6px_0_#e0b24a]'
          }`}
        >
          {line || ' '}
        </button>
      ))}
      <button
        type="button"
        disabled={picked === null || locked}
        onClick={() => onFinish(picked === exercise.bugLineIndex)}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-ink disabled:bg-board-2 disabled:text-ink"
      >
        Check line
      </button>
    </div>
  )
}

function MatchExercise({
  exercise,
  locked,
  onFinish,
}: {
  exercise: Extract<Exercise, { type: 'match' }>
  locked: boolean
  onFinish: (ok: boolean) => void
}) {
  const behaviors = useMemo(() => shuffle(exercise.pairs.map((pair) => pair.behavior)), [exercise])
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [map, setMap] = useState<Record<string, string>>({})

  function chooseBehavior(behavior: string) {
    if (!selectedCode || locked) return
    setMap((current) => ({ ...current, [selectedCode]: behavior }))
    setSelectedCode(null)
  }

  const complete = exercise.pairs.every((pair) => map[pair.id])

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm text-muted">1. Tap a line of code</p>
        {exercise.pairs.map((pair) => (
          <button
            key={pair.id}
            type="button"
            disabled={locked}
            onClick={() => setSelectedCode(pair.id)}
            className={`min-h-12 w-full rounded-2xl border-4 px-3 py-2 text-left font-mono text-sm ${
              selectedCode === pair.id ? 'border-copper bg-panel-2 shadow-[0_6px_0_#c2410c]' : 'border-line bg-panel shadow-[0_6px_0_#e0b24a]'
            }`}
          >
            {pair.code}
            {map[pair.id] ? <span className="mt-1 block font-sans text-xs text-sky">Matched: {map[pair.id]}</span> : null}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        <p className="text-sm text-muted">2. Tap the matching behavior</p>
        {behaviors.map((behavior) => (
          <button
            key={behavior}
            type="button"
            disabled={locked || !selectedCode}
            onClick={() => chooseBehavior(behavior)}
            className="min-h-12 w-full rounded-2xl border-4 border-line bg-board-2 px-3 py-2 text-left text-sm shadow-[0_5px_0_#e0b24a] disabled:opacity-50"
          >
            {behavior}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={!complete || locked}
        onClick={() => onFinish(exercise.pairs.every((pair) => map[pair.id] === pair.behavior))}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-ink disabled:bg-board-2 disabled:text-ink"
      >
        Check matches
      </button>
    </div>
  )
}

export function MatchBoard({
  pairs,
  locked,
  onFinish,
}: {
  pairs: { id: string; code: string; behavior: string }[]
  locked: boolean
  onFinish: (ok: boolean) => void
}) {
  return (
    <MatchExercise
      exercise={{
        id: 'board',
        type: 'match',
        prompt: '',
        explanation: '',
        pairs,
      }}
      locked={locked}
      onFinish={onFinish}
    />
  )
}
