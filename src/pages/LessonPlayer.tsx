import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { getPart } from '../data/parts.ts'
import { ExerciseView } from '../components/ExerciseView.tsx'
import { SimulationPreview } from '../components/SimulationPreview.tsx'
import { SimulatorTryLink } from '../components/SimulatorTryLink.tsx'
import { simulatorForLesson } from '../data/simulators.ts'
import { getBuild, LAST_UNIT4_LESSON_ID, LED_BLINK_BUILD_ID } from '../data/builds.ts'
import { getLesson, lessonsForUnit } from '../data/lessons.ts'
import { buildUnlocked, missingUnlocks } from '../lib/buildUnlock.ts'
import type { Lesson } from '../types.ts'
import { useProgress } from '../state/ProgressContext.tsx'
import { AskButton } from '../tutor/AskButton.tsx'
import { useTutor } from '../tutor/TutorContext.tsx'

function mentionedParts(lesson: Lesson) {
  const text = JSON.stringify(lesson)
  return ['led']
    .map((id) => getPart(id))
    .filter((part) => part?.ready && (lesson.partIds?.includes(part.id) || /\bLED\b/.test(text)))
    .filter((part) => part !== undefined)
}

export function LessonPlayer() {
  const { lessonId = '', unitId = '1' } = useParams()
  const unitNumber = Number(unitId)
  const lessons = lessonsForUnit(unitNumber)
  const lesson = getLesson(lessonId)
  const navigate = useNavigate()
  const { progress, markExercise, markLesson } = useProgress()
  const { patchContext, setOpen } = useTutor()
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [resolved, setResolved] = useState(false)
  const [dock, setDock] = useState<HTMLElement | null>(null)
  const [finished, setFinished] = useState(false)
  const [lessonXpAwarded, setLessonXpAwarded] = useState(false)

  // The same player is reused when the route lesson changes, so start fresh.
  useEffect(() => {
    setStarted(false)
    setIndex(0)
    setResolved(false)
    setFinished(false)
    setLessonXpAwarded(false)
  }, [lessonId])

  const exercise = lesson?.exercises[index]

  useEffect(() => {
    if (!lesson) return
    patchContext({
      threadId: lesson.id,
      lessonTitle: lesson.title,
      lessonText: [lesson.intro, lesson.analogy, lesson.laterSkillNote].filter(Boolean).join('\n'),
      exercise: started ? exercise?.prompt : undefined,
      ...(started ? {} : { code: lesson.exampleCode }),
      coaching: started,
    })
  }, [lesson, started, exercise, patchContext])
  const nextLesson = useMemo(() => {
    const current = lessons.findIndex((item) => item.id === lessonId)
    return lessons[current + 1]
  }, [lessonId, lessons])

  if (lessons.length === 0) return <Navigate to="/" replace />

  if (!lesson || !lessons.some((item) => item.id === lesson.id)) {
    return (
      <p className="p-4">
        Lesson not found.{' '}
        <Link to={`/unit/${unitNumber}`} className="inline-flex min-h-11 items-center text-copper-2">
          Back to Unit {unitNumber}
        </Link>
      </p>
    )
  }

  const total = lesson.exercises.length
  const done = started ? index + (resolved ? 1 : 0) : 0
  const progressRatio = total === 0 ? 0 : done / total

  function handleResolved(correct: boolean) {
    if (!exercise || !lesson) return
    markExercise(exercise.id, exercise.prompt, lesson.id, correct)
    // A miss keeps the learner on this exercise. The sheet offers Try again.
    if (!correct) {
      setResolved(false)
      return
    }
    setResolved(true)
  }

  function goNext() {
    if (!lesson) return
    if (index < lesson.exercises.length - 1) {
      setIndex(index + 1)
      setResolved(false)
      return
    }
    const firstFinish = !progress.completedLessonIds.includes(lesson.id)
    markLesson(lesson.id)
    // The last Unit 4 lesson can unlock the LED Build, so it ends on a done screen.
    if (lesson.id === LAST_UNIT4_LESSON_ID) {
      setLessonXpAwarded(firstFinish)
      setFinished(true)
      return
    }
    if (nextLesson) navigate(`/unit/${unitNumber}/lesson/${nextLesson.id}`)
    else navigate(`/unit/${unitNumber}`)
  }

  if (finished) {
    const build = getBuild(LED_BLINK_BUILD_ID)
    // markLesson updates progress after this render, so count this lesson as done.
    const progressAfterLesson = progress.completedLessonIds.includes(lesson.id)
      ? progress
      : { ...progress, completedLessonIds: [...progress.completedLessonIds, lesson.id] }
    const open = build ? buildUnlocked(build, progressAfterLesson) : false
    const missing = build ? missingUnlocks(build, progressAfterLesson) : []
    return (
      <div className="lesson-screen">
        <div className="lesson-body">
          <div className="lesson-stage space-y-4">
            <p className="lesson-kicker text-xs font-semibold tracking-wide text-muted uppercase">Lesson done</p>
            <h2 className="lesson-intro-title text-2xl font-bold leading-8">{lesson.title}</h2>
            <p>{lessonXpAwarded ? 'Lesson XP +25' : 'This lesson was already complete.'}</p>
            {open && build ? (
              <Link to={`/builds/${build.id}`} className="toy-btn inline-flex min-h-12 w-full items-center justify-center bg-copper text-lg text-[#1a120c]">
                Start the Build
              </Link>
            ) : (
              <p className="text-sm text-muted">{missing.join(' ') || 'The Build stays locked until the circuit check is saved.'}</p>
            )}
            <Link to={`/unit/${unitNumber}`} className="inline-flex min-h-11 items-center text-copper-2">
              Back to the unit
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="lesson-screen">
      <header className="lesson-header flex shrink-0 items-center py-2">
        <button
          type="button"
          className="lesson-close flex items-center justify-center rounded-2xl border-2 border-line bg-panel text-lg text-ink"
          aria-label="Close lesson"
          onClick={() => navigate(`/unit/${unitNumber}`)}
        >
          ✕
        </button>
        <div
          className="lesson-progress h-3 overflow-hidden rounded-full bg-board-2"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-label="Lesson progress"
        >
          <div className="h-full rounded-full bg-copper" style={{ width: `${Math.round(progressRatio * 100)}%` }} />
        </div>
        <p className="lesson-xp text-right text-sm text-ink">
          XP <strong>{progress.xp}</strong>
        </p>
        <button type="button" className="lesson-ask min-h-11 shrink-0 rounded-2xl border-2 border-line px-2 text-sm text-copper-2" onClick={() => setOpen(true)}>
          Ask
        </button>
      </header>

      <div className="lesson-scrim" aria-hidden="true" />
      <div className="lesson-body">
        <div className="lesson-stage">
          <p className="lesson-kicker text-xs font-semibold tracking-wide text-muted uppercase">
            {started ? `Exercise ${index + 1} of ${lesson.exercises.length}` : `${lesson.minutes} min · Intro`}
          </p>
          <h2 className={started ? 'lesson-exercise-title text-sm font-semibold leading-5 text-muted' : 'lesson-intro-title text-2xl font-bold leading-8'}>
            {lesson.title}
          </h2>

          {!started ? (
            <div className="mt-6 space-y-3">
              <p className="lesson-intro text-base leading-7">{lesson.intro}</p>
              {lesson.analogy ? (
                <p className="lesson-note text-sm leading-6 text-muted">
                  <span className="font-semibold text-copper-2">Designer note. </span>
                  {lesson.analogy}
                </p>
              ) : null}
              {lesson.laterSkillNote ? (
                <p className="rounded-2xl border-2 border-amber bg-[#2a2414] p-3 text-sm leading-6 text-ink">{lesson.laterSkillNote}</p>
              ) : null}
              {mentionedParts(lesson).length ? (
                <p className="flex flex-wrap gap-2">
                  {mentionedParts(lesson).map((part) => (
                    <Link key={part.id} to={`/parts/${part.id}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-line px-3 text-sm text-copper-2">
                      {part.name} card
                    </Link>
                  ))}
                </p>
              ) : null}
              <AskButton draft="Explain this lesson more simply." />
              {lesson.exampleCode ? <CodeBlock code={lesson.exampleCode} caption={lesson.exampleCaption} compact /> : null}
              {lesson.preview ? <SimulationPreview kind={lesson.preview} /> : null}
              <SimulatorTryLink link={simulatorForLesson(lesson.id)} />
            </div>
          ) : exercise ? (
            <div className="lesson-exercise">
              <ExerciseView
                key={exercise.id}
                exercise={exercise}
                lessonMode
                onResolved={handleResolved}
                onContinue={goNext}
                dock={dock}
              />
            </div>
          ) : null}
        </div>
      </div>

      {!started ? (
        <div className="lesson-dock">
          <button
            type="button"
            className="toy-btn min-h-12 w-full bg-copper text-lg text-[#1a120c]"
            onClick={() => setStarted(true)}
          >
            Start exercises
          </button>
        </div>
      ) : (
        <div id="trace-lesson-dock" className="lesson-dock" ref={setDock} />
      )}
    </div>
  )
}
