import { Link } from 'react-router-dom'
import type { AnswerTone } from '../lib/answerGrade.ts'
import { PartArt } from './parts/PartArt.tsx'

// One concept picture for the vertical slice: digitalWrite HIGH lights the L LED.
export function FeedbackVisual({ exerciseId, tone }: { exerciseId: string; tone: AnswerTone }) {
  if (exerciseId !== 'u4-mc-high') return null
  const on = tone === 'correct'
  const caption = on
    ? 'HIGH puts about 5V on pin 13, and the L LED turns on.'
    : 'The L LED stays off until the pin is driven HIGH.'

  return (
    <Link to="/parts/led" className="feedback-visual" aria-label="Open the LED part card">
      <PartArt part="uno" ledState={on ? 'on' : 'off'} highlightPin="13" title="Uno with the L LED" />
      <span>{caption}</span>
    </Link>
  )
}
