import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { AnswerMarker } from '../components/AnswerMarker.tsx'
import { CodeEditor } from '../components/CodeEditor.tsx'
import { SimulatorTryLink } from '../components/SimulatorTryLink.tsx'
import { SIMULATORS } from '../data/simulators.ts'
import { getPractice } from '../data/unit1Practice.ts'
import { nudgeHaptic, prefersReducedMotion, type AnswerTone } from '../lib/answerGrade.ts'
import { checkSketch } from '../lib/checks.ts'
import { formatDuration } from '../lib/dates.ts'
import { useProgress } from '../state/ProgressContext.tsx'
import { AskButton } from '../tutor/AskButton.tsx'
import { useTutor } from '../tutor/TutorContext.tsx'
import type { CheckResult, CheckRules, LineExplain } from '../types.ts'

type Variant = 'main' | 'remix' | 'debug'

export function PracticeEditor() {
  const { promptId = '' } = useParams()
  const prompt = getPractice(promptId)
  const { progress, saveAttempt } = useProgress()
  const { patchContext } = useTutor()
  const [variant, setVariant] = useState<Variant>('main')
  const startedAt = useMemo(() => Date.now(), [promptId, variant])

  const pack = useMemo(() => {
    if (!prompt) return null
    if (variant === 'remix') {
      return {
        title: `Remix: ${prompt.title}`,
        task: prompt.remixTask,
        starter: prompt.remixStarter,
        rules: prompt.remixRules,
        solution: prompt.remixSolution,
        lines: prompt.remixSolutionLines,
      }
    }
    if (variant === 'debug') {
      return {
        title: `Debug it: ${prompt.title}`,
        task: prompt.debugTask,
        starter: prompt.debugStarter,
        rules: prompt.debugRules,
        solution: prompt.debugSolution,
        lines: prompt.debugSolutionLines,
      }
    }
    return {
      title: prompt.title,
      task: prompt.task,
      starter: prompt.starter,
      rules: prompt.rules,
      solution: prompt.solution,
      lines: prompt.solutionLines,
    }
  }, [prompt, variant])

  const [code, setCode] = useState(prompt?.starter ?? '')
  const [hintLevel, setHintLevel] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [result, setResult] = useState<CheckResult | null>(null)
  const [tone, setTone] = useState<AnswerTone | null>(null)
  const [nudging, setNudging] = useState(false)
  const [fixNote, setFixNote] = useState<string | null>(null)
  const [nameMiss, setNameMiss] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [extrasUnlocked, setExtrasUnlocked] = useState(false)

  useEffect(() => {
    setVariant('main')
    setCode(prompt?.starter ?? '')
    setHintLevel(0)
    setAttempted(false)
    setResult(null)
    setTone(null)
    setNudging(false)
    setFixNote(null)
    setNameMiss(false)
    setShowSolution(false)
    setExtrasUnlocked(false)
  }, [promptId, prompt?.starter])

  useEffect(() => {
    if (!prompt || !pack) return
    patchContext({
      threadId: `practice:${prompt.id}:${variant}`,
      lessonTitle: pack.title,
      lessonText: `${pack.task}\nWiring: ${prompt.wiring}`,
      exercise: pack.task,
      code,
      answer: result ? result.messages.map((message) => `${message.ok ? 'Pass' : 'Look here'}: ${message.text}`).join('\n') : undefined,
      grade: tone ?? undefined,
      coaching: true,
    })
  }, [prompt, pack, variant, code, result, tone, patchContext])

  if (!prompt || !pack) {
    return (
      <p>
        Practice prompt not found.{' '}
        <Link to="/unit/1" className="inline-flex min-h-11 items-center text-copper-2">
          Back to Unit 1
        </Link>
      </p>
    )
  }

  const currentPrompt = prompt
  const currentPack = pack

  function switchVariant(next: Variant) {
    setVariant(next)
    const starter =
      next === 'remix' ? currentPrompt.remixStarter : next === 'debug' ? currentPrompt.debugStarter : currentPrompt.starter
    setCode(starter)
    setHintLevel(0)
    setAttempted(false)
    setResult(null)
    setTone(null)
    setNudging(false)
    setFixNote(null)
    setNameMiss(false)
    setShowSolution(false)
  }

  function runCheck(rules: CheckRules) {
    const checked = checkSketch(code, rules)
    const spacedSetup = /void\s+set\s+up\s*\(/i.test(code)
    const capitalSetup = /void\s+Setup\s*\(/.test(code)
    const fails = checked.messages.filter((message) => !message.ok).length
    const nextTone: AnswerTone = checked.passed ? 'correct' : spacedSetup || capitalSetup || fails === 1 ? 'near' : 'wrong'
    setResult(checked)
    setTone(nextTone)
    setAttempted(true)
    setFixNote(null)
    setNameMiss(spacedSetup || capitalSetup)
    if (nextTone !== 'correct') {
      nudgeHaptic()
      if (!prefersReducedMotion()) {
        setNudging(true)
        window.setTimeout(() => setNudging(false), 360)
      }
      if ((spacedSetup || capitalSetup) && !prefersReducedMotion()) {
        window.setTimeout(() => {
          setCode((current) => current.replace(/void\s+set\s+up\s*\(/gi, 'void setup(').replace(/void\s+Setup\s*\(/g, 'void setup('))
          setFixNote('Try this: setup')
        }, 380)
      }
    }
    saveAttempt(
      {
        id: `${currentPrompt.id}-${variant}-${Date.now()}`,
        promptId: currentPrompt.id,
        variant,
        code,
        startedAt: new Date(startedAt).toISOString(),
        submittedAt: new Date().toISOString(),
        durationMs: Date.now() - startedAt,
        passed: checked.passed,
      },
      currentPrompt.title,
    )
  }

  const relatedAttempts = progress.attempts.filter((attempt) => attempt.promptId === currentPrompt.id)

  return (
    <div className="space-y-4">
      <Link to="/unit/1" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Unit 1
      </Link>
      <p className="text-sm uppercase tracking-wide text-muted">{currentPrompt.level} practice</p>
      <h2 className="page-title">{currentPack.title}</h2>
      <p className="leading-7">{currentPack.task}</p>
      <AskButton draft="Give me a hint for this writing prompt." patch={{ code, coaching: true }} />
      <p className="toy-card p-4 text-sm">Wiring: {currentPrompt.wiring}</p>
      <SimulatorTryLink link={SIMULATORS.starter} />

      <div className="flex flex-wrap gap-2">
        {(['main', 'remix', 'debug'] as Variant[]).map((item) => (
          <button
            key={item}
            type="button"
            disabled={item !== 'main' && !extrasUnlocked}
            onClick={() => switchVariant(item)}
            className={`toy-btn min-h-11 px-3 text-sm ${variant === item ? 'bg-copper text-[#1a120c]' : 'bg-panel text-ink shadow-[0_6px_0_#08101f]'}`}
          >
            {item === 'main' ? 'Main prompt' : item === 'remix' ? 'Remix' : 'Debug it'}
          </button>
        ))}
      </div>
      {variant === 'main' && !attempted ? (
        <p className="text-sm text-muted">Remix and Debug it unlock after you try the main prompt and can open the solution.</p>
      ) : null}

      <div className={nudging ? 'answer-nudge' : ''}>
        <CodeEditor
          key={`${currentPrompt.id}-${variant}`}
          label="Your sketch"
          value={code}
          onChange={setCode}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          className="toy-btn toy-btn-sky min-h-12 bg-sky text-[#0c1428]"
          onClick={() => setHintLevel((level) => Math.min(3, level + 1))}
        >
          Hint {Math.min(3, hintLevel + 1)}
        </button>
        <button
          type="button"
          className="toy-btn min-h-12 bg-copper text-[#1a120c]"
          onClick={() => runCheck(currentPack.rules)}
        >
          Check sketch
        </button>
      </div>

      {hintLevel >= 1 ? <p className="toy-card p-4 text-sm">Hint 1, concept: {currentPrompt.hints.concept}</p> : null}
      {hintLevel >= 2 ? <p className="toy-card p-4 text-sm">Hint 2, pieces: {currentPrompt.hints.pieces}</p> : null}
      {hintLevel >= 3 ? (
        <div className="space-y-2">
          <p className="text-sm">Hint 3, partial code:</p>
          <CodeBlock code={currentPrompt.hints.partial} />
        </div>
      ) : null}

      {result ? (
        <section
          className={`space-y-2 rounded-[28px] border-4 p-4 ${
            tone === 'correct'
              ? 'border-led bg-[#12352f]'
              : tone === 'near'
                ? 'border-amber bg-[#2a2414]'
                : 'border-[#c98993] bg-[#2a1c22]'
          }`}
          aria-live="polite"
          data-answer-tone={tone ?? undefined}
        >
          <h3 className="font-semibold">
            {tone === 'correct'
              ? 'Ready to test on your board'
              : tone === 'near'
                ? nameMiss
                  ? "Almost! Code names can't have spaces."
                  : 'Almost! One check is still off.'
                : 'Not quite yet. Have another look and try again.'}
          </h3>
          {nameMiss ? (
            <AnswerMarker
              grade={{
                tone: 'near',
                message: '',
                shown: 'set up',
                markStart: 3,
                markEnd: 4,
              }}
            />
          ) : null}
          {fixNote ? <p className="answer-correction font-mono text-sm text-amber">{fixNote}</p> : null}
          {result.messages.map((message) => (
            <p key={message.text} className="text-sm">
              {message.ok ? 'Pass:' : 'Look here:'} {message.text}
            </p>
          ))}
        </section>
      ) : null}

      {attempted ? (
        <button
          type="button"
          className="toy-btn toy-btn-sky min-h-12 w-full bg-sky text-[#0c1428]"
          onClick={() => {
            setShowSolution(true)
            setExtrasUnlocked(true)
          }}
        >
          Show solution
        </button>
      ) : (
        <p className="text-sm text-muted">The solution stays hidden until you try a check.</p>
      )}

      {showSolution ? (
        <section className="space-y-3">
          <h3 className="text-xl font-semibold">Solution, line by line</h3>
          <CodeBlock code={currentPack.solution} />
          <ul className="space-y-2">
            {currentPack.lines.map((item: LineExplain, index) => (
              <li key={`${item.line}-${index}`} className="toy-card p-3 text-sm">
                <code className="font-mono text-copper-2">{item.line}</code>
                <p className="mt-1 text-muted">{item.explain}</p>
              </li>
            ))}
          </ul>
          {variant === 'main' ? (
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" className="toy-btn toy-btn-sky min-h-12 bg-sky text-[#0c1428]" onClick={() => switchVariant('remix')}>
                Try the Remix
              </button>
              <button type="button" className="toy-btn min-h-12 bg-copper text-[#1a120c]" onClick={() => switchVariant('debug')}>
                Try Debug it
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      <section>
        <h3 className="mb-2 text-lg font-semibold">Saved attempts</h3>
        {relatedAttempts.length === 0 ? (
          <p className="text-sm text-muted">No attempts yet for this prompt.</p>
        ) : (
          <ul className="space-y-2">
            {relatedAttempts.map((attempt) => (
              <li key={attempt.id} className="toy-card p-3 text-sm">
                <p>
                  {attempt.variant} · {attempt.passed ? 'passed' : 'needs work'} · {formatDuration(attempt.durationMs)}
                </p>
                <pre className="code-line-scroll mt-2 font-mono text-muted">{attempt.code || '(empty)'}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
