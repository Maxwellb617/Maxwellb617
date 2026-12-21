import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { MatchBoard } from '../components/ExerciseView.tsx'
import { FeedbackPanel } from '../components/FeedbackPanel.tsx'
import { SimulationPreview } from '../components/SimulationPreview.tsx'
import { SimulatorTryLink } from '../components/SimulatorTryLink.tsx'
import { BOARD_CHALLENGE } from '../data/boardChallenge.ts'
import { SIMULATORS } from '../data/simulators.ts'
import type { AnswerGrade } from '../lib/answerGrade.ts'
import { useProgress } from '../state/ProgressContext.tsx'
import { AskButton } from '../tutor/AskButton.tsx'
import { useTutor } from '../tutor/TutorContext.tsx'

export function BoardChallenge() {
  const { markChallenge, markExercise } = useProgress()
  const [locked, setLocked] = useState(false)
  const [grade, setGrade] = useState<AnswerGrade | null>(null)
  const [round, setRound] = useState(0)
  const correct = grade?.tone === 'correct'
  const { patchContext } = useTutor()

  useEffect(() => {
    patchContext({
      threadId: 'board-challenge',
      lessonTitle: BOARD_CHALLENGE.title,
      lessonText: `${BOARD_CHALLENGE.wiring}\n${BOARD_CHALLENGE.note}`,
      code: BOARD_CHALLENGE.sketch,
      grade: grade?.tone,
      coaching: true,
    })
  }, [grade, patchContext])

  return (
    <div className="space-y-4">
      <Link to="/unit/1" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Unit 1
      </Link>
      <h2 className="page-title">{BOARD_CHALLENGE.title}</h2>
      <p className="toy-card p-4 text-sm">Wiring: {BOARD_CHALLENGE.wiring}</p>
      <p className="text-sm text-muted">{BOARD_CHALLENGE.note}</p>
      <AskButton draft="Give me a hint for these matches." />
      <CodeBlock code={BOARD_CHALLENGE.sketch} caption="Reading example. Later LED skills are labeled in the matches." />
      <SimulationPreview kind="blink-later" />
      <SimulatorTryLink link={SIMULATORS.blink} />
      <MatchBoard
        key={round}
        pairs={BOARD_CHALLENGE.pairs}
        locked={locked}
        onFinish={(next) => {
          setGrade(next)
          const ok = next.tone === 'correct'
          setLocked(ok)
          markExercise(BOARD_CHALLENGE.id, BOARD_CHALLENGE.title, 'board-challenge', ok)
          if (ok) markChallenge()
        }}
      />
      {grade ? (
        <FeedbackPanel
          correct={correct}
          tone={grade.tone}
          message={grade.message}
          explanation={
            correct
              ? 'You matched the sketch without wiring anything. That is the Unit 1 board challenge.'
              : 'Read each line again: comments, setup, loop, then the later LED lines.'
          }
        />
      ) : null}
      {grade && !correct ? (
        <button
          type="button"
          className="toy-btn min-h-12 w-full bg-copper text-[#1a120c]"
          onClick={() => {
            setLocked(false)
            setGrade(null)
            setRound((value) => value + 1)
          }}
        >
          Try the matches again
        </button>
      ) : null}
    </div>
  )
}
