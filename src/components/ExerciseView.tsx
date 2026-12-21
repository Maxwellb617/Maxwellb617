import { useEffect, useMemo, useState } from 'react'
import type { Exercise } from '../types.ts'
import {
  gradeBlanks,
  gradeChoice,
  gradeMatches,
  gradeOrder,
  gradeSpotBug,
  nudgeHaptic,
  prefersReducedMotion,
  type AnswerGrade,
} from '../lib/answerGrade.ts'
import { AnswerMarker } from './AnswerMarker.tsx'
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

function useMissMotion(grade: AnswerGrade | null, round: number) {
  const [nudging, setNudging] = useState(false)
  const [showCorrection, setShowCorrection] = useState(false)

  useEffect(() => {
    if (!grade || grade.tone === 'correct') {
      setNudging(false)
      setShowCorrection(false)
      return
    }
    nudgeHaptic()
    if (prefersReducedMotion()) {
      setNudging(false)
      setShowCorrection(false)
      return
    }
    setNudging(true)
    setShowCorrection(false)
    const nudgeDone = window.setTimeout(() => setNudging(false), 360)
    const correction = window.setTimeout(() => setShowCorrection(Boolean(grade.correction)), 380)
    return () => {
      window.clearTimeout(nudgeDone)
      window.clearTimeout(correction)
    }
  }, [grade, round])

  return { nudging, showCorrection }
}

function MissNotes({ grade, showCorrection }: { grade: AnswerGrade; showCorrection: boolean }) {
  if (grade.tone === 'correct') return null
  return (
    <div className="space-y-1" data-answer-tone={grade.tone}>
      <AnswerMarker grade={grade} />
      {showCorrection && grade.correction ? (
        <p className="answer-correction font-mono text-sm text-amber">Try this: {grade.correction}</p>
      ) : null}
    </div>
  )
}

// Renders one exercise and reports whether the learner got it right.
// A miss keeps the check button available so they can try again.
export function ExerciseView({
  exercise,
  onResolved,
}: {
  exercise: Exercise
  onResolved: (correct: boolean) => void
}) {
  const [locked, setLocked] = useState(false)
  const [grade, setGrade] = useState<AnswerGrade | null>(null)
  const [round, setRound] = useState(0)
  const { nudging, showCorrection } = useMissMotion(grade, round)

  function finish(next: AnswerGrade) {
    setGrade(next)
    setRound((value) => value + 1)
    if (next.tone === 'correct') {
      setLocked(true)
      onResolved(true)
    } else {
      onResolved(false)
    }
  }

  const shared = { locked, grade, nudging, showCorrection, onFinish: finish }

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold leading-7">{exercise.prompt}</p>
      {exercise.type === 'multiple-choice' || exercise.type === 'predict' ? (
        <ChoiceExercise exercise={exercise} {...shared} />
      ) : null}
      {exercise.type === 'fill-blank' ? <FillExercise exercise={exercise} {...shared} /> : null}
      {exercise.type === 'reorder' ? <ReorderExercise exercise={exercise} {...shared} /> : null}
      {exercise.type === 'spot-bug' ? <SpotBugExercise exercise={exercise} {...shared} /> : null}
      {exercise.type === 'match' ? <MatchExercise exercise={exercise} {...shared} /> : null}
      {grade ? (
        <div className="relative z-0 pt-2">
          <FeedbackPanel
            correct={grade.tone === 'correct'}
            tone={grade.tone}
            message={grade.message}
            explanation={exercise.explanation}
            analogy={exercise.analogy}
          />
        </div>
      ) : null}
    </div>
  )
}

interface ExerciseControls {
  locked: boolean
  grade: AnswerGrade | null
  nudging: boolean
  showCorrection: boolean
  onFinish: (grade: AnswerGrade) => void
}

function ChoiceExercise({
  exercise,
  locked,
  grade,
  nudging,
  onFinish,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'multiple-choice' | 'predict' }>
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const correctLabel = exercise.choices.find((choice) => choice.id === exercise.answerId)?.label ?? ''
  return (
    <div className="space-y-3">
      {exercise.code ? <CodeBlock code={exercise.code} caption={exercise.codeCaption} /> : null}
      {exercise.choices.map((choice) => {
        const selected = picked === choice.id
        const missed = Boolean(grade && grade.tone !== 'correct' && selected)
        return (
          <button
            key={choice.id}
            type="button"
            disabled={locked}
            onClick={() => setPicked(choice.id)}
            className={`min-h-12 w-full rounded-2xl border-4 px-4 py-3 text-left ${
              selected ? 'toy-choice-on border-copper bg-panel-2' : 'toy-choice border-line bg-panel'
            } ${missed && nudging ? 'answer-nudge' : ''}`}
          >
            {missed ? (
              <span className={`answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                {choice.label}
              </span>
            ) : (
              choice.label
            )}
          </button>
        )
      })}
      <button
        type="button"
        disabled={!picked || locked}
        onClick={() => {
          const label = exercise.choices.find((choice) => choice.id === picked)?.label ?? ''
          onFinish(gradeChoice(label, correctLabel))
        }}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
      >
        Check answer
      </button>
    </div>
  )
}

function FillExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  onFinish,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'fill-blank' }>
}) {
  const [values, setValues] = useState<string[]>(() => exercise.answers.map(() => ''))

  useEffect(() => {
    if (!showCorrection || !grade?.correction) return
    setValues((current) => {
      const index = current.findIndex((value, blank) => value.trim() !== exercise.answers[blank])
      if (index < 0) return current
      const next = [...current]
      next[index] = grade.correction ?? next[index]
      return next
    })
  }, [showCorrection, grade, exercise.answers])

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
            className={`mt-1 min-h-12 w-full rounded-2xl border-4 border-line bg-panel px-3 font-mono text-ink caret-amber ${
              nudging && grade && grade.tone !== 'correct' ? 'answer-nudge' : ''
            }`}
          />
        </label>
      ))}
      {grade && grade.tone !== 'correct' ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      {exercise.hint ? <p className="text-sm text-muted">{exercise.hint}</p> : null}
      <button
        type="button"
        disabled={locked || values.some((value) => !value.trim())}
        onClick={() => onFinish(gradeBlanks(values, exercise.answers))}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
      >
        Check answer
      </button>
    </div>
  )
}

function ReorderExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  onFinish,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'reorder' }>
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

  const firstOff = grade && grade.tone !== 'correct' ? lines.findIndex((line, index) => line !== exercise.lines[index]) : -1

  return (
    <div className="space-y-2">
      {lines.map((line, index) => (
        <div
          key={`${line}-${index}`}
          className={`flex items-center gap-2 rounded-3xl border-4 bg-panel p-2 shadow-[0_5px_0_#08101f] ${
            index === firstOff
              ? grade?.tone === 'near'
                ? 'border-amber'
                : 'border-[#c98993]'
              : 'border-line'
          } ${index === firstOff && nudging ? 'answer-nudge' : ''}`}
        >
          <code className="flex-1 font-mono text-sm">
            {index === firstOff ? (
              <span className={`answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                {line || ' '}
              </span>
            ) : (
              line || ' '
            )}
          </code>
          <button type="button" className="toy-btn toy-btn-sky min-h-11 min-w-11 bg-sky text-[#0c1428]" disabled={locked} onClick={() => move(index, -1)} aria-label={`Move line ${index + 1} up`}>
            ↑
          </button>
          <button type="button" className="toy-btn toy-btn-sky min-h-11 min-w-11 bg-sky text-[#0c1428]" disabled={locked} onClick={() => move(index, 1)} aria-label={`Move line ${index + 1} down`}>
            ↓
          </button>
        </div>
      ))}
      {grade && grade.tone !== 'correct' ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      <button
        type="button"
        disabled={locked}
        onClick={() => onFinish(gradeOrder(lines, exercise.lines))}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c]"
      >
        Check order
      </button>
    </div>
  )
}

function SpotBugExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  onFinish,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'spot-bug' }>
}) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="space-y-2">
      {exercise.lines.map((line, index) => {
        const missed = Boolean(grade && grade.tone !== 'correct' && picked === index)
        return (
          <button
            key={`${line}-${index}`}
            type="button"
            disabled={locked}
            onClick={() => setPicked(index)}
            className={`min-h-12 w-full rounded-2xl border-4 px-3 py-2 text-left font-mono text-sm ${
              picked === index ? 'toy-choice-on border-copper bg-panel-2' : 'toy-choice border-line bg-panel'
            } ${missed && nudging ? 'answer-nudge' : ''}`}
          >
            {missed ? (
              <span className={`answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                {line || ' '}
              </span>
            ) : (
              line || ' '
            )}
          </button>
        )
      })}
      {grade && grade.tone !== 'correct' ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      <button
        type="button"
        disabled={picked === null || locked}
        onClick={() => onFinish(gradeSpotBug(picked ?? -1, exercise.bugLineIndex, exercise.lines[picked ?? 0] ?? ''))}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
      >
        Check line
      </button>
    </div>
  )
}

function MatchExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  onFinish,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'match' }>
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
  const firstWrong = grade && grade.tone !== 'correct' ? exercise.pairs.find((pair) => map[pair.id] !== pair.behavior) : undefined

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm text-muted">1. Tap a line of code</p>
        {exercise.pairs.map((pair) => {
          const missed = firstWrong?.id === pair.id
          return (
            <button
              key={pair.id}
              type="button"
              disabled={locked}
              onClick={() => setSelectedCode(pair.id)}
              className={`min-h-12 w-full rounded-2xl border-4 px-3 py-2 text-left font-mono text-sm ${
                selectedCode === pair.id ? 'toy-choice-on border-copper bg-panel-2' : 'toy-choice border-line bg-panel'
              } ${missed && nudging ? 'answer-nudge' : ''}`}
            >
              {missed ? (
                <span className={`answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                  {pair.code}
                </span>
              ) : (
                pair.code
              )}
              {map[pair.id] ? <span className="mt-1 block font-sans text-xs text-sky">Matched: {map[pair.id]}</span> : null}
            </button>
          )
        })}
      </div>
      <div className="space-y-2">
        <p className="text-sm text-muted">2. Tap the matching behavior</p>
        {behaviors.map((behavior) => (
          <button
            key={behavior}
            type="button"
            disabled={locked || !selectedCode}
            onClick={() => chooseBehavior(behavior)}
            className="toy-choice min-h-12 w-full rounded-2xl border-4 border-line bg-board-2 px-3 py-2 text-left text-sm disabled:opacity-70"
          >
            {behavior}
          </button>
        ))}
      </div>
      {grade && grade.tone !== 'correct' ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      <button
        type="button"
        disabled={!complete || locked}
        onClick={() => onFinish(gradeMatches(exercise.pairs, map))}
        className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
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
  onFinish: (grade: AnswerGrade) => void
}) {
  const [grade, setGrade] = useState<AnswerGrade | null>(null)
  const [round, setRound] = useState(0)
  const { nudging, showCorrection } = useMissMotion(grade, round)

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
      grade={grade}
      nudging={nudging}
      showCorrection={showCorrection}
      onFinish={(next) => {
        setGrade(next)
        setRound((value) => value + 1)
        onFinish(next)
      }}
    />
  )
}
