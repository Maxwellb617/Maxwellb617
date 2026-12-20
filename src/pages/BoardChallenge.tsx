import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { MatchBoard } from '../components/ExerciseView.tsx'
import { FeedbackPanel } from '../components/FeedbackPanel.tsx'
import { SimulationPreview } from '../components/SimulationPreview.tsx'
import { SimulatorTryLink } from '../components/SimulatorTryLink.tsx'
import { BOARD_CHALLENGE } from '../data/boardChallenge.ts'
import { SIMULATORS } from '../data/simulators.ts'
import { useProgress } from '../state/ProgressContext.tsx'

export function BoardChallenge() {
  const { markChallenge, markExercise } = useProgress()
  const [locked, setLocked] = useState(false)
  const [correct, setCorrect] = useState(false)
  const [round, setRound] = useState(0)

  return (
    <div className="space-y-4">
      <Link to="/unit/1" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Unit 1
      </Link>
      <h2 className="text-3xl font-bold">{BOARD_CHALLENGE.title}</h2>
      <p className="toy-card p-4 text-sm">Wiring: {BOARD_CHALLENGE.wiring}</p>
      <p className="text-sm text-muted">{BOARD_CHALLENGE.note}</p>
      <CodeBlock code={BOARD_CHALLENGE.sketch} caption="Reading example. Later LED skills are labeled in the matches." />
      <SimulationPreview kind="blink-later" />
      <SimulatorTryLink link={SIMULATORS.blink} />
      <MatchBoard
        key={round}
        pairs={BOARD_CHALLENGE.pairs}
        locked={locked}
        onFinish={(ok) => {
          setLocked(true)
          setCorrect(ok)
          markExercise(BOARD_CHALLENGE.id, BOARD_CHALLENGE.title, 'board-challenge', ok)
          if (ok) markChallenge()
        }}
      />
      {locked ? (
        <FeedbackPanel
          correct={correct}
          explanation={
            correct
              ? 'You matched the sketch without wiring anything. That is the Unit 1 board challenge.'
              : 'One or more matches are off. Read each line again: comments, setup, loop, then the later LED lines.'
          }
        />
      ) : null}
      {locked && !correct ? (
        <button
          type="button"
          className="toy-btn min-h-12 w-full bg-copper text-[#1a120c]"
          onClick={() => {
            setLocked(false)
            setCorrect(false)
            setRound((value) => value + 1)
          }}
        >
          Try the matches again
        </button>
      ) : null}
    </div>
  )
}
