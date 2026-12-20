import { Link } from 'react-router-dom'
import { UNIT1_LESSONS } from '../data/unit1Lessons.ts'
import { UNIT1_PRACTICE } from '../data/unit1Practice.ts'
import { useProgress } from '../state/ProgressContext.tsx'

export function UnitOverview() {
  const { progress, unitDone } = useProgress()

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Back to path
      </Link>
      <section className="rounded-3xl border border-line bg-panel p-5">
        <p className="text-sm text-copper-2">Unit 1</p>
        <h2 className="text-3xl font-bold">Sketch structure</h2>
        <p className="mt-2 text-muted">
          Learn setup(), loop(), comments, braces, and semicolons. Short lessons, then writing practice, then a read-only board challenge.
        </p>
        {unitDone ? <p className="mt-3 font-semibold text-led">Unit badge earned: Sketch structure</p> : null}
      </section>

      <section>
        <h3 className="mb-3 text-xl font-semibold">Lessons</h3>
        <div className="space-y-2">
          {UNIT1_LESSONS.map((lesson, index) => {
            const done = progress.completedLessonIds.includes(lesson.id)
            return (
              <Link
                key={lesson.id}
                to={`/unit/1/lesson/${lesson.id}`}
                className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-panel px-4 py-3"
              >
                <span>
                  <span className="block text-xs text-muted">Lesson {index + 1} · {lesson.minutes} min</span>
                  <span className="font-medium">{lesson.title}</span>
                </span>
                <span className="text-sm text-copper-2">{done ? 'Done' : 'Open'}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-xl font-semibold">Board challenge</h3>
        <Link
          to="/unit/1/challenge"
          className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-panel px-4 py-3"
        >
          <span>
            <span className="block text-xs text-muted">Read, do not wire</span>
            <span className="font-medium">Match each line of a blink sketch</span>
          </span>
          <span className="text-sm text-copper-2">{progress.completedChallenge ? 'Done' : 'Open'}</span>
        </Link>
      </section>

      <section>
        <h3 className="mb-3 text-xl font-semibold">Writing practice</h3>
        <div className="space-y-2">
          {UNIT1_PRACTICE.map((prompt) => {
            const done = progress.completedPracticeIds.includes(prompt.id)
            return (
              <Link
                key={prompt.id}
                to={`/unit/1/practice/${prompt.id}`}
                className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-panel px-4 py-3"
              >
                <span>
                  <span className="block text-xs text-muted">{prompt.level}</span>
                  <span className="font-medium">{prompt.title}</span>
                </span>
                <span className="text-sm text-copper-2">{done ? 'Done' : 'Open'}</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
