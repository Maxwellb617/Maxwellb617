import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Exercise } from '../types.ts'
import { highlightArduino } from '../lib/highlight.ts'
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
import { playFeedbackSound } from '../lib/feedbackSound.ts'
import { AnswerMarker } from './AnswerMarker.tsx'
import { FeedbackVisual } from './FeedbackVisual.tsx'
import { CodeBlock } from './CodeBlock.tsx'
import { FeedbackPanel } from './FeedbackPanel.tsx'
import { AskButton } from '../tutor/AskButton.tsx'
import { useTutor } from '../tutor/TutorContext.tsx'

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
    const screen = document.querySelector('.lesson-screen')
    screen?.classList.toggle('lesson-has-feedback', Boolean(grade))
    screen?.classList.remove('lesson-tone-correct', 'lesson-tone-near', 'lesson-tone-wrong')
    if (grade) screen?.classList.add(`lesson-tone-${grade.tone}`)
    return () => {
      screen?.classList.remove('lesson-has-feedback', 'lesson-tone-correct', 'lesson-tone-near', 'lesson-tone-wrong')
    }
  }, [grade])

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

function LessonDock({ dock, children }: { dock: HTMLElement | null; children: ReactNode }) {
  if (!dock) return null
  return createPortal(children, dock)
}

// Renders one exercise and reports whether the learner got it right.
// A miss keeps the check available so they can try again.
export function ExerciseView({
  exercise,
  onResolved,
  onContinue,
  lessonMode = false,
  dock = null,
}: {
  exercise: Exercise
  onResolved: (correct: boolean) => void
  onContinue?: () => void
  lessonMode?: boolean
  dock?: HTMLElement | null
}) {
  const [locked, setLocked] = useState(false)
  const [grade, setGrade] = useState<AnswerGrade | null>(null)
  const [round, setRound] = useState(0)
  const [check, setCheck] = useState<{ label: string; disabled: boolean; run: () => void } | null>(null)
  const { nudging, showCorrection } = useMissMotion(grade, round)
  const { patchContext } = useTutor()
  const [answer, setAnswer] = useState('')
  const answerRef = useRef('')

  function noteAnswer(next: string) {
    answerRef.current = next
    setAnswer(next)
  }

  useEffect(() => {
    answerRef.current = ''
    setAnswer('')
    patchContext({
      exercise: exercise.prompt,
      code: 'code' in exercise ? exercise.code : 'snippet' in exercise ? exercise.snippet : 'lines' in exercise ? exercise.lines.join('\n') : undefined,
      answer: undefined,
      grade: undefined,
      coaching: true,
    })
  }, [exercise, patchContext])

  function finish(next: AnswerGrade) {
    setGrade(next)
    patchContext({ answer: answerRef.current, grade: next.tone, exercise: exercise.prompt, coaching: true })
    setRound((value) => value + 1)
    playFeedbackSound(next.tone === 'correct' ? 'correct' : 'nudge')
    if (next.tone === 'correct' && !prefersReducedMotion() && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8)
    }
    if (next.tone === 'correct') {
      setLocked(true)
      onResolved(true)
    } else {
      onResolved(false)
    }
  }

  function tryAgain() {
    setGrade(null)
    setLocked(false)
  }

  const shared = { locked, grade, nudging, showCorrection, lessonMode, onFinish: finish, onCheck: setCheck, onAnswer: noteAnswer }

  const sheetKind = grade ? (grade.tone === 'correct' ? 'correct' : grade.tone === 'near' ? 'near' : 'wrong') : null
  const dockPanel = (
    <div className={grade ? `lesson-sheet lesson-sheet-${sheetKind}` : 'lesson-sheet-closed'}>
      {grade ? (
        <div className="lesson-sheet-copy">
          <FeedbackPanel
            compact
            bare
            correct={grade.tone === 'correct'}
            tone={grade.tone}
            message={grade.message}
            explanation={exercise.explanation}
            visual={lessonMode ? <FeedbackVisual exerciseId={exercise.id} tone={grade.tone} /> : undefined}
          />
          {grade.tone !== 'correct' ? (
            <div className="mt-2">
              <AskButton draft="Why was I wrong?" patch={{ answer, grade: grade.tone, exercise: exercise.prompt, coaching: true }} />
            </div>
          ) : null}
        </div>
      ) : null}
      {grade?.tone === 'correct' ? (
        <button
          id="trace-lesson-actions"
          type="button"
          className="toy-btn toy-btn-teal min-h-12 w-full bg-led text-base text-[#0c1428]"
          onClick={onContinue}
        >
          Continue
        </button>
      ) : grade ? (
        <button type="button" className="toy-btn min-h-12 w-full bg-copper text-base text-[#1a120c]" onClick={tryAgain}>
          Try again
        </button>
      ) : (
        <button
          type="button"
          disabled={!check || check.disabled || locked}
          onClick={() => check?.run()}
          className="toy-btn min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
        >
          {check?.label ?? 'Check answer'}
        </button>
      )}
    </div>
  )

  return (
    <div className="space-y-2">
      <p className="lesson-prompt text-base font-semibold leading-6">{exercise.prompt}</p>
      {exercise.type === 'multiple-choice' || exercise.type === 'predict' ? (
        <ChoiceExercise exercise={exercise} {...shared} />
      ) : null}
      {exercise.type === 'fill-blank' ? <FillExercise exercise={exercise} {...shared} /> : null}
      {exercise.type === 'reorder' ? <ReorderExercise exercise={exercise} {...shared} /> : null}
      {exercise.type === 'spot-bug' ? <SpotBugExercise exercise={exercise} {...shared} /> : null}
      {exercise.type === 'match' ? <MatchExercise exercise={exercise} {...shared} /> : null}
      {lessonMode ? <LessonDock dock={dock}>{dockPanel}</LessonDock> : null}
      {!lessonMode && grade ? (
        <FeedbackPanel
          correct={grade.tone === 'correct'}
          tone={grade.tone}
          message={grade.message}
          explanation={exercise.explanation}
          analogy={exercise.analogy}
        />
      ) : null}
      {!lessonMode && grade && grade.tone !== 'correct' ? (
        <AskButton draft="Why was I wrong?" patch={{ answer, grade: grade.tone, exercise: exercise.prompt, coaching: true }} />
      ) : null}
    </div>
  )
}

interface ExerciseControls {
  locked: boolean
  grade: AnswerGrade | null
  nudging: boolean
  showCorrection: boolean
  lessonMode: boolean
  onFinish: (grade: AnswerGrade) => void
  onCheck: (check: { label: string; disabled: boolean; run: () => void }) => void
  onAnswer?: (answer: string) => void
}

function useCheckRegistration(
  lessonMode: boolean,
  onCheck: ExerciseControls['onCheck'],
  label: string,
  disabled: boolean,
  run: () => void,
) {
  const runRef = useRef(run)
  runRef.current = run
  useEffect(() => {
    if (!lessonMode) return
    onCheck({ label, disabled, run: () => runRef.current() })
  }, [lessonMode, onCheck, label, disabled])
}

function ChoiceExercise({
  exercise,
  locked,
  grade,
  nudging,
  lessonMode,
  onFinish,
  onCheck,
  onAnswer,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'multiple-choice' | 'predict' }>
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const correctLabel = exercise.choices.find((choice) => choice.id === exercise.answerId)?.label ?? ''
  const run = () => {
    const label = exercise.choices.find((choice) => choice.id === picked)?.label ?? ''
    onAnswer?.(label)
    onFinish(gradeChoice(label, correctLabel))
  }
  useCheckRegistration(lessonMode, onCheck, 'Check answer', !picked || locked, run)

  return (
    <div className={lessonMode ? 'lesson-choices' : 'space-y-2'}>
      {exercise.code ? <CodeBlock code={exercise.code} compact={lessonMode} /> : null}
      {exercise.choices.map((choice) => {
        const selected = picked === choice.id
        const missed = Boolean(grade && grade.tone !== 'correct' && selected)
        const hit = Boolean(grade?.tone === 'correct' && selected)
        const state = hit ? 'lesson-choice-correct lesson-answer-lit' : missed ? `${grade?.tone === 'near' ? 'lesson-choice-near' : 'lesson-choice-wrong'} lesson-answer-lit` : selected && !grade ? 'toy-choice-on border-copper bg-panel-2' : 'toy-choice border-line bg-panel'
        return (
          <button
            key={choice.id}
            type="button"
            disabled={locked}
            onClick={() => {
              setPicked(choice.id)
              onAnswer?.(choice.label)
            }}
            className={`lesson-tap flex w-full items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 text-left ${lessonMode ? 'lesson-choice text-sm' : 'min-h-12 border-4 py-3'} ${state} ${missed && nudging ? 'answer-nudge' : ''}`}
          >
            {missed ? (
              <span className={`answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                {choice.label}
              </span>
            ) : (
              <span>{choice.label}</span>
            )}
            {hit ? <span className="lesson-answer-icon" aria-hidden="true">✓</span> : null}
            {missed ? <span className="lesson-answer-icon" aria-hidden="true">{grade?.tone === 'near' ? '!' : '✕'}</span> : null}
          </button>
        )
      })}
      {!lessonMode ? (
        <button
          type="button"
          disabled={!picked || locked}
          onClick={run}
          className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
        >
          Check answer
        </button>
      ) : null}
    </div>
  )
}

function InlineSnippet({
  snippet,
  answers,
  values,
  locked,
  nudging,
  missed,
  correct,
  tone,
  onChange,
}: {
  snippet: string
  answers: string[]
  values: string[]
  locked: boolean
  nudging: boolean
  missed: boolean
  correct: boolean
  tone?: 'near' | 'wrong'
  onChange: (index: number, value: string) => void
}) {
  const parts = snippet.split('___')
  const missClass = tone === 'near' ? 'lesson-choice-near' : 'lesson-choice-wrong'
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
  }, [snippet, values])

  return (
    <figure className={`code-frame overflow-hidden rounded-2xl border-2 bg-lcd ${overflows ? 'code-overflows' : ''} ${correct ? 'lesson-answer-lit lesson-choice-correct' : missed ? `lesson-answer-lit ${missClass}` : 'border-sky'}`}>
      <pre ref={preRef} className="code-scroll p-2.5 font-mono leading-6 text-lcd-ink">
        {parts.map((part, index) => (
          <span key={`${part}-${index}`}>
            <code dangerouslySetInnerHTML={{ __html: highlightArduino(part) }} />
            {index < parts.length - 1 ? (
              <input
                aria-label={`Blank ${index + 1}`}
                value={values[index] ?? ''}
                disabled={locked}
                size={Math.max(answers[index]?.length ?? 4, values[index]?.length ?? 0, 2) + 1}
                onChange={(event) => onChange(index, event.target.value)}
                className={`lesson-blank mx-0.5 inline-block rounded-md border-2 px-1 py-0.5 font-mono text-ink caret-amber ${
                  correct ? 'lesson-choice-correct' : missed ? missClass : 'border-amber bg-[#132038]'
                } ${missed && nudging ? 'answer-nudge' : ''}`}
                style={{ width: `max(2.75rem, ${Math.max(answers[index]?.length ?? 4, values[index]?.length ?? 0, 3) + 2}ch)` }}
              />
            ) : null}
          </span>
        ))}
        {correct ? <span className="lesson-answer-icon ml-2" aria-hidden="true">✓</span> : null}
        {missed ? <span className="lesson-answer-icon ml-2" aria-hidden="true">{tone === 'near' ? '!' : '✕'}</span> : null}
      </pre>
    </figure>
  )
}

function FillExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  lessonMode,
  onFinish,
  onCheck,
  onAnswer,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'fill-blank' }>
}) {
  const [values, setValues] = useState<string[]>(() => exercise.answers.map(() => ''))
  const [hintOpen, setHintOpen] = useState(false)
  const incomplete = values.some((value) => !value.trim())
  const run = () => {
    onAnswer?.(values.join(' | '))
    onFinish(gradeBlanks(values, exercise.answers))
  }
  useCheckRegistration(lessonMode, onCheck, 'Check answer', locked || incomplete, run)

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
    <div className="space-y-2">
      {lessonMode ? (
        <InlineSnippet
          snippet={exercise.snippet}
          answers={exercise.answers}
          values={values}
          locked={locked}
          nudging={nudging}
          missed={Boolean(grade && grade.tone !== 'correct')}
          correct={grade?.tone === 'correct'}
          tone={grade?.tone === 'near' ? 'near' : grade?.tone === 'wrong' ? 'wrong' : undefined}
          onChange={(index, value) => {
            const next = [...values]
            next[index] = value
            setValues(next)
            onAnswer?.(next.join(' | '))
          }}
        />
      ) : (
        <CodeBlock code={exercise.snippet} />
      )}
      {grade && grade.tone !== 'correct' ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      {exercise.hint ? (
        <div>
          <button
            type="button"
            className="min-h-11 rounded-xl border-2 border-line bg-panel px-3 text-sm text-copper-2"
            aria-expanded={hintOpen}
            onClick={() => setHintOpen((open) => !open)}
          >
            Hint
          </button>
          {hintOpen ? <p className="mt-1 text-sm text-muted">{exercise.hint}</p> : null}
        </div>
      ) : null}
      {!lessonMode
        ? exercise.answers.map((_, index) => (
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
                className="mt-1 min-h-12 w-full rounded-2xl border-4 border-line bg-panel px-3 font-mono text-ink caret-amber"
              />
            </label>
          ))
        : null}
      {!lessonMode ? (
        <button
          type="button"
          disabled={locked || incomplete}
          onClick={run}
          className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
        >
          Check answer
        </button>
      ) : null}
    </div>
  )
}

function ReorderExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  lessonMode,
  onFinish,
  onCheck,
  onAnswer,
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

  const run = () => {
    onAnswer?.(lines.join('\n'))
    onFinish(gradeOrder(lines, exercise.lines))
  }
  useCheckRegistration(lessonMode, onCheck, 'Check order', locked, run)
  const firstOff = grade && grade.tone !== 'correct' ? lines.findIndex((line, index) => line !== exercise.lines[index]) : -1

  return (
    <div className={`space-y-2 ${grade ? 'lesson-answer-lit' : ''}`}>
      {lines.map((line, index) => (
        <div
          key={`${line}-${index}`}
          className={`flex items-center gap-2 rounded-2xl border-2 bg-panel px-2 py-1 ${
            index === firstOff ? (grade?.tone === 'near' ? 'border-amber' : 'border-[#c98993]') : 'border-line'
          } ${index === firstOff && nudging ? 'answer-nudge' : ''}`}
        >
          <code className="code-line-scroll min-w-0 flex-1 font-mono">
            {index === firstOff ? (
              <span className={`answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                {line || ' '}
              </span>
            ) : (
              line || ' '
            )}
          </code>
          <button type="button" className="toy-btn toy-btn-sky lesson-tap min-w-11 bg-sky text-[#0c1428]" disabled={locked} onClick={() => move(index, -1)} aria-label={`Move line ${index + 1} up`}>
            ↑
          </button>
          <button type="button" className="toy-btn toy-btn-sky lesson-tap min-w-11 bg-sky text-[#0c1428]" disabled={locked} onClick={() => move(index, 1)} aria-label={`Move line ${index + 1} down`}>
            ↓
          </button>
        </div>
      ))}
      {grade && grade.tone !== 'correct' && !lessonMode ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      {!lessonMode ? (
        <button type="button" disabled={locked} onClick={run} className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c]">
          Check order
        </button>
      ) : null}
    </div>
  )
}

function SpotBugExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  lessonMode,
  onFinish,
  onCheck,
  onAnswer,
}: ExerciseControls & {
  exercise: Extract<Exercise, { type: 'spot-bug' }>
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const run = () => {
    onAnswer?.(exercise.lines[picked ?? 0] ?? '')
    onFinish(gradeSpotBug(picked ?? -1, exercise.bugLineIndex, exercise.lines[picked ?? 0] ?? ''))
  }
  useCheckRegistration(lessonMode, onCheck, 'Check line', picked === null || locked, run)

  return (
    <div className="space-y-1.5">
      {exercise.lines.map((line, index) => {
        const missed = Boolean(grade && grade.tone !== 'correct' && picked === index)
        return (
          <button
            key={`${line}-${index}`}
            type="button"
            disabled={locked}
            onClick={() => {
              setPicked(index)
              onAnswer?.(exercise.lines[index] ?? '')
            }}
            className={`lesson-tap flex w-full items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 text-left font-mono ${
              grade?.tone === 'correct' && picked === index
                ? 'lesson-choice-correct lesson-answer-lit'
                : missed
                  ? `${grade?.tone === 'near' ? 'lesson-choice-near' : 'lesson-choice-wrong'} lesson-answer-lit`
                  : picked === index && !grade
                    ? 'toy-choice-on border-copper bg-panel-2'
                    : 'toy-choice border-line bg-panel'
            } ${missed && nudging ? 'answer-nudge' : ''}`}
          >
            {missed ? (
              <span className={`code-line-scroll min-w-0 flex-1 answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                {line || ' '}
              </span>
            ) : (
              <span className="code-line-scroll min-w-0 flex-1">{line || ' '}</span>
            )}
            {grade?.tone === 'correct' && picked === index ? <span className="lesson-answer-icon" aria-hidden="true">✓</span> : null}
            {missed ? <span className="lesson-answer-icon" aria-hidden="true">{grade?.tone === 'near' ? '!' : '✕'}</span> : null}
          </button>
        )
      })}
      {grade && grade.tone !== 'correct' && !lessonMode ? <MissNotes grade={grade} showCorrection={showCorrection} /> : null}
      {!lessonMode ? (
        <button
          type="button"
          disabled={picked === null || locked}
          onClick={run}
          className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
        >
          Check line
        </button>
      ) : null}
    </div>
  )
}

function MatchExercise({
  exercise,
  locked,
  grade,
  nudging,
  showCorrection,
  lessonMode,
  onFinish,
  onCheck,
  onAnswer,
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
  const run = () => {
    onAnswer?.(
      exercise.pairs.map((pair) => `${pair.code} → ${map[pair.id] ?? ''}`).join('; '),
    )
    onFinish(gradeMatches(exercise.pairs, map))
  }
  useCheckRegistration(lessonMode, onCheck, 'Check matches', !complete || locked, run)
  const firstWrong = grade && grade.tone !== 'correct' ? exercise.pairs.find((pair) => map[pair.id] !== pair.behavior) : undefined

  return (
    <div className={`${lessonMode ? 'lesson-match' : 'space-y-4'} ${grade ? 'lesson-answer-lit' : ''}`}>
      <div className="space-y-1.5">
        <p className="text-xs text-muted">1. Tap a line of code</p>
        {exercise.pairs.map((pair) => {
          const missed = firstWrong?.id === pair.id
          return (
            <button
              key={pair.id}
              type="button"
              disabled={locked}
              onClick={() => setSelectedCode(pair.id)}
              className={`lesson-tap w-full rounded-2xl border-2 py-2 text-left font-mono ${lessonMode ? 'px-2' : 'min-h-12 border-4 px-3'} ${
                selectedCode === pair.id ? 'toy-choice-on border-copper bg-panel-2' : 'toy-choice border-line bg-panel'
              } ${missed && nudging ? 'answer-nudge' : ''}`}
            >
              {missed ? (
                <span className={`code-line-scroll block answer-marker ${grade?.tone === 'near' ? 'answer-marker-near' : 'answer-marker-wrong'}`}>
                  {pair.code}
                </span>
              ) : (
                <span className="code-line-scroll block">{pair.code}</span>
              )}
              {map[pair.id] ? <span className="mt-0.5 block truncate font-sans text-xs text-sky">Matched: {map[pair.id]}</span> : null}
            </button>
          )
        })}
      </div>
      <div className="space-y-1.5">
        <p className="text-xs text-muted">2. Tap the matching behavior</p>
        {behaviors.map((behavior) => (
          <button
            key={behavior}
            type="button"
            disabled={locked || !selectedCode}
            onClick={() => chooseBehavior(behavior)}
            className={`toy-choice lesson-tap w-full rounded-2xl border-2 border-line bg-board-2 px-2 py-2 text-left text-sm disabled:opacity-70 ${
              lessonMode ? '' : 'min-h-12 border-4 px-3'
            }`}
          >
            {behavior}
          </button>
        ))}
      </div>
      {grade && grade.tone !== 'correct' && !lessonMode ? (
        <div className="sm:col-span-2">
          <MissNotes grade={grade} showCorrection={showCorrection} />
        </div>
      ) : null}
      {!lessonMode ? (
        <button
          type="button"
          disabled={!complete || locked}
          onClick={run}
          className="toy-btn relative z-10 min-h-12 w-full bg-copper text-[#1a120c] disabled:bg-board-2 disabled:text-ink"
        >
          Check matches
        </button>
      ) : null}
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
      lessonMode={false}
      onCheck={() => undefined}
      onAnswer={() => undefined}
      onFinish={(next) => {
        setGrade(next)
        setRound((value) => value + 1)
        onFinish(next)
      }}
    />
  )
}
