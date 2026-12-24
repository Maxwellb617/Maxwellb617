import { Link, Navigate, useParams } from 'react-router-dom'
import { lessonsForUnit } from '../data/lessons.ts'
import { UNIT1_PRACTICE } from '../data/unit1Practice.ts'
import { UNITS } from '../data/units.ts'
import { useProgress } from '../state/ProgressContext.tsx'

export function UnitOverview() {
  const { unitId = '1' } = useParams()
  const unitNumber = Number(unitId)
  const unit = UNITS.find((item) => item.id === unitNumber)
  const lessons = lessonsForUnit(unitNumber)
  const { progress, unitDone } = useProgress()

  if (!unit || lessons.length === 0) return <Navigate to="/" replace />

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Back to path
      </Link>
      <section className="toy-card p-5">
        <p className="text-sm text-copper-2">Unit {unit.id}</p>
        <h2 className="page-title">{unit.title}</h2>
        <p className="mt-2 text-muted">
          {unitNumber === 1
            ? 'Learn setup(), loop(), comments, braces, and semicolons. Short lessons, then writing practice, then a read-only board challenge.'
            : unitNumber === 3
              ? 'Learn voltage, current, resistance, and a complete circuit. The hands-on challenge uses a 220 ohm or 330 ohm resistor. Never wire an LED from 5V to GND with no resistor.'
              : 'Learn pinMode, digitalWrite HIGH and LOW, and delay. Spot a missing pinMode and a commented-out line. The onboard LED already has a resistor on the board.'}
        </p>
        {unitNumber === 1 && unitDone ? (
          <p className="mt-3 font-semibold text-led">Unit badge earned: Sketch structure</p>
        ) : null}
      </section>

      <section>
        <h3 className="mb-3 text-xl font-semibold">Lessons</h3>
        <div className="space-y-2">
          {lessons.map((lesson, index) => {
            const done = progress.completedLessonIds.includes(lesson.id)
            return (
              <Link
                key={lesson.id}
                to={`/unit/${unitNumber}/lesson/${lesson.id}`}
                className="toy-card flex min-h-14 items-center justify-between px-4 py-3"
              >
                <span>
                  <span className="block text-xs text-muted">
                    Lesson {index + 1} · {lesson.minutes} min
                  </span>
                  <span className="font-medium">{lesson.title}</span>
                </span>
                <span className="text-sm text-copper-2">{done ? 'Done' : 'Open'}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {unitNumber === 3 ? (
        <section>
          <h3 className="mb-3 text-xl font-semibold">Hands-on challenge</h3>
          <Link
            to="/unit/3/challenge"
            className="toy-card flex min-h-14 items-center justify-between px-4 py-3"
          >
            <span>
              <span className="block text-xs text-muted">Use your parts</span>
              <span className="font-medium">Build one complete LED circuit</span>
            </span>
            <span className="text-sm text-copper-2">{progress.completedCircuitChallenge ? 'Done' : 'Open'}</span>
          </Link>
        </section>
      ) : null}

      {unitNumber === 4 ? (
        <section>
          <h3 className="mb-3 text-xl font-semibold">Build</h3>
          <Link to="/builds" className="toy-card flex min-h-14 items-center justify-between px-4 py-3">
            <span>
              <span className="block text-xs text-muted">After these lessons and the Unit 3 circuit</span>
              <span className="font-medium">Blink an external LED</span>
            </span>
            <span className="text-sm text-copper-2">Builds</span>
          </Link>
        </section>
      ) : null}

      {unitNumber === 1 ? (
        <>
          <section>
            <h3 className="mb-3 text-xl font-semibold">Board challenge</h3>
            <Link
              to="/unit/1/challenge"
              className="toy-card flex min-h-14 items-center justify-between px-4 py-3"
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
                    className="toy-card flex min-h-14 items-center justify-between px-4 py-3"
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
        </>
      ) : null}
    </div>
  )
}
