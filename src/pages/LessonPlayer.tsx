import { useEffect, useMemo, useState } from 'react'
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
  const { markExercise, markLesson } = useProgress()
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [resolved, setResolved] = useState(false)
  const [lastCorrect, setLastCorrect] = useState(false)

  // The same player is reused when the route lesson changes, so start fresh.
  useEffect(() => {
    setStarted(false)
    setIndex(0)
    setResolved(false)
    setLastCorrect(false)
  }, [lessonId])

  const exercise = lesson?.exercises[index]
  const nextLesson = useMemo(() => {
    const current = lessons.findIndex((item) => item.id === lessonId)
    return lessons[current + 1]
  }, [lessonId, lessons])

  if (lessons.length === 0) return <Navigate to="/" replace />

  if (!lesson || !lessons.some((item) => item.id === lesson.id)) {
    return (
      <p>
        Lesson not found. <Link to={`/unit/${unitNumber}`}>Back to Unit {unitNumber}</Link>
      </p>
    )
  }

  function handleResolved(correct: boolean) {
    if (!exercise || !lesson) return
    markExercise(exercise.id, exercise.prompt, lesson.id, correct)
    // A miss keeps Check answer available so the learner can try again.
    if (!correct) {
      setResolved(false)
      requestAnimationFrame(() => {
        document.querySelector('[role="status"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      })
      return
    }
    setResolved(true)
    setLastCorrect(true)
    // Keep the continue button and the new feedback above the bottom nav.
    requestAnimationFrame(() => {
      document.getElementById('trace-lesson-actions')?.scrollIntoView({ block: 'end', behavior: 'smooth' })
    })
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
    <div className="space-y-4">
      <Link to={`/unit/${unitNumber}`} className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Unit {unitNumber}
      </Link>
      <p className="text-sm text-muted">
        {lesson.minutes} min · {started ? `Exercise ${index + 1} of ${lesson.exercises.length}` : 'Intro'}
      </p>
      <h2 className="page-title">{lesson.title}</h2>

      {!started ? (
        <div className="space-y-4">
          <p className="leading-7">{lesson.intro}</p>
          {lesson.analogy ? <p className="toy-card p-4 text-sm text-muted">Designer note: {lesson.analogy}</p> : null}
          {lesson.laterSkillNote ? (
            <p className="rounded-[28px] border-4 border-amber bg-[#2a2414] p-4 text-sm text-ink shadow-[0_8px_0_#08101f]">{lesson.laterSkillNote}</p>
          ) : null}
          {lesson.exampleCode ? <CodeBlock code={lesson.exampleCode} caption={lesson.exampleCaption} /> : null}
          {lesson.preview ? <SimulationPreview kind={lesson.preview} /> : null}
          <SimulatorTryLink link={simulatorForLesson(lesson.id)} />
          <button
            type="button"
            className="toy-btn min-h-12 w-full bg-copper text-lg text-[#1a120c]"
            onClick={() => setStarted(true)}
          >
            Start exercises
          </button>
        </div>
      ) : exercise ? (
        <div className="space-y-4">
          <ExerciseView key={exercise.id} exercise={exercise} onResolved={handleResolved} />
          {resolved ? (
            <button
              id="trace-lesson-actions"
              type="button"
              className="toy-btn toy-btn-teal relative z-10 mb-4 min-h-12 w-full scroll-mb-44 bg-led text-lg text-[#0c1428]"
              onClick={goNext}
            >
              {lastCorrect ? 'Continue' : 'Continue after reading the explanation'}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
