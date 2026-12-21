import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { ExerciseView } from '../components/ExerciseView.tsx'
import { SimulationPreview } from '../components/SimulationPreview.tsx'
import { SimulatorTryLink } from '../components/SimulatorTryLink.tsx'
import { simulatorForLesson } from '../data/simulators.ts'
import { getLesson, lessonsForUnit } from '../data/lessons.ts'
import { useProgress } from '../state/ProgressContext.tsx'

export function LessonPlayer() {
  const { lessonId = '', unitId = '1' } = useParams()
  const unitNumber = Number(unitId)
  const lessons = lessonsForUnit(unitNumber)
  const lesson = getLesson(lessonId)
  const navigate = useNavigate()
  const { progress, markExercise, markLesson } = useProgress()
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [resolved, setResolved] = useState(false)
  const [dock, setDock] = useState<HTMLElement | null>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const sync = () => body.style.setProperty('--lesson-body-h', `${body.clientHeight}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(body)
    return () => observer.disconnect()
  }, [lessonId])

  // The same player is reused when the route lesson changes, so start fresh.
  useEffect(() => {
    setStarted(false)
    setIndex(0)
    setResolved(false)
  }, [lessonId])

  const exercise = lesson?.exercises[index]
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
    markLesson(lesson.id)
    if (nextLesson) navigate(`/unit/${unitNumber}/lesson/${nextLesson.id}`)
    else navigate(`/unit/${unitNumber}`)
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
      </header>

      <div className="lesson-body" ref={bodyRef}>
        <div className="lesson-scrim" aria-hidden="true" />
        <div className="lesson-spacer" aria-hidden="true" />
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
