import { useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { BlinkDiagram } from '../components/builds/BlinkDiagram.tsx'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { getBuild } from '../data/builds.ts'
import { getPart } from '../data/parts.ts'
import { beatsForBuild } from '../lib/buildExport.ts'
import { buildUnlocked, missingUnlocks } from '../lib/buildUnlock.ts'
import { useBuilds } from '../state/BuildContext.tsx'
import { useProgress } from '../state/ProgressContext.tsx'

export function BuildPage() {
  const { buildId = '' } = useParams()
  const build = getBuild(buildId)
  const { progress, awardBuildXp } = useProgress()
  const { builds, toggleCheck, completeBuild, setPlanOn, saveBeats } = useBuilds()
  const [highlight, setHighlight] = useState<string | undefined>(build?.steps[0]?.highlight)
  const [copied, setCopied] = useState(false)
  const [celebrated, setCelebrated] = useState(false)
  const awarded = useRef(false)

  const beats = useMemo(() => {
    if (!build) return []
    return beatsForBuild(build.id, builds, build.videoBeats)
  }, [build, builds])

  if (!build) return <Navigate to="/builds" replace />

  const open = buildUnlocked(build, progress)
  const missing = missingUnlocks(build, progress)
  const checked = builds.checked[build.id] ?? []
  const allChecked = build.checklist.every((item) => checked.includes(item.id))
  const done = builds.completedBuildIds.includes(build.id)

  async function copyCode() {
    if (!build) return
    try {
      await navigator.clipboard.writeText(build.starterCode)
      setCopied(true)
      return
    } catch {
      // Some browsers block the clipboard API. Fall back to a selected textarea.
    }
    const area = document.createElement('textarea')
    area.value = build.starterCode
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.left = '-9999px'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    setCopied(ok)
  }

  function onWorks() {
    if (!build || !allChecked || awarded.current) return
    const first = completeBuild(build.id)
    if (first) {
      awarded.current = true
      awardBuildXp(build.xp)
      setCelebrated(true)
    }
  }

  if (!open) {
    return (
      <div className="space-y-4">
        <Link to="/builds" className="inline-flex min-h-11 items-center text-sm text-copper-2">
          ← Builds
        </Link>
        <h2 className="page-title">{build.title}</h2>
        <p>{missing.join(' ')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <Link to="/builds" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Builds
      </Link>
      <header>
        <p className="text-sm text-copper-2">Uno Build</p>
        <h2 className="page-title">{build.title}</h2>
        <h3 className="mt-3 text-lg font-semibold">Goal</h3>
        <p className="mt-1">{build.goal}</p>
      </header>

      {celebrated || done ? (
        <section className={`toy-card p-4 ${celebrated ? 'build-celebrate' : ''}`}>
          <h3 className="text-xl font-semibold">{celebrated ? 'It works.' : 'This Build is saved.'}</h3>
          <p className="mt-1 text-sm text-muted">
            {celebrated ? `Build XP +${build.xp}. Add a photo to the log if you want one for the video plan.` : 'A later check can add another log entry. Build XP is given once.'}
          </p>
          <Link to={`/builds/log?build=${build.id}&worked=1`} className="mt-3 inline-flex min-h-11 items-center text-copper-2">
            Add a photo or note
          </Link>
        </section>
      ) : null}

      <section className="toy-card p-4">
        <h3 className="text-lg font-semibold">Board and voltage</h3>
        <p className="mt-1 font-semibold">{build.board.name} · {build.board.voltage}</p>
        <p className="mt-2 text-sm leading-6">{build.board.reminder}</p>
      </section>

      <section>
        <h3 className="mb-2 text-lg font-semibold">Parts</h3>
        <ul className="flex flex-wrap gap-2">
          {build.partIds.map((id) => {
            const part = getPart(id)
            if (!part) return null
            return part.ready ? (
              <li key={id}>
                <Link to={`/parts/${part.id}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-line px-3 text-sm text-copper-2">
                  {part.name} card
                </Link>
              </li>
            ) : (
              <li key={id} className="inline-flex min-h-11 items-center rounded-full border-2 border-line px-3 text-sm text-muted">
                {part.name}
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-sm text-muted">Also: {build.extraParts.join(', ')}.</p>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">Wiring</h3>
        <BlinkDiagram highlight={highlight} alt={build.diagram.alt} />
        <ol className="space-y-2">
          {build.steps.map((step) => (
            <li key={step.n}>
              <button
                type="button"
                className="toy-card flex min-h-12 w-full items-start gap-3 p-4 text-left text-sm leading-6"
                onClick={() => setHighlight(step.highlight)}
              >
                <span className="font-semibold text-copper-2">{step.n}</span>
                <span>{step.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          {build.diagram.uncertainty.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="toy-card p-4">
        <h3 className="text-lg font-semibold">Safety</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">
          {build.safety.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">Starter code</h3>
        <CodeBlock code={build.starterCode} caption="pinMode, digitalWrite, and delay. Pin 13 also drives the onboard L LED." />
        <button type="button" className="toy-btn min-h-12 w-full bg-panel px-4 text-ink shadow-[0_6px_0_#08101f]" onClick={() => void copyCode()}>
          {copied ? 'Copied' : 'Copy starter code'}
        </button>
        <a
          className="toy-btn toy-btn-sky inline-flex min-h-12 w-full items-center justify-center bg-sky px-4 text-[#0c1428]"
          href={build.wokwiUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open Wokwi blink
        </a>
        <p className="text-sm text-muted">{build.wokwiNote}</p>
      </section>

      <section>
        <h3 className="mb-2 text-lg font-semibold">Troubleshooting</h3>
        <ul className="space-y-2">
          {build.troubleshooting.map((item) => (
            <li key={item.symptom} className="toy-card p-4 text-sm leading-6">
              <p className="font-semibold">{item.symptom}</p>
              <p className="mt-1 text-muted">{item.check}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="toy-card p-4">
        <h3 className="text-lg font-semibold">{build.remix.title}</h3>
        <p className="mt-2 text-sm leading-6">{build.remix.task}</p>
      </section>

      <fieldset className="space-y-2">
        <legend className="text-lg font-semibold">Checklist</legend>
        {build.checklist.map((item) => (
          <label key={item.id} className="toy-card flex min-h-12 items-start gap-3 p-4 text-sm leading-6">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5"
              checked={checked.includes(item.id)}
              onChange={() => toggleCheck(build.id, item.id)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>

      <button
        type="button"
        disabled={!allChecked}
        className="toy-btn min-h-12 w-full bg-copper text-lg text-[#1a120c]"
        onClick={onWorks}
      >
        It works!
      </button>
      {!allChecked ? <p className="text-sm text-muted">Check each line before It works.</p> : null}

      <section className="space-y-3">
        <label className="flex min-h-12 items-center gap-3">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={builds.videoPlanOn}
            onChange={(event) => setPlanOn(event.target.checked)}
          />
          <span>Video plan</span>
        </label>
        {builds.videoPlanOn ? (
          <div className="space-y-3">
            {beats.map((beat, index) => (
              <article key={beat.id} className="toy-card space-y-2 p-4">
                <h3 className="font-semibold">{beat.title}</h3>
                <label className="block text-sm">
                  Say
                  <textarea
                    className="mt-1 min-h-20 w-full rounded-2xl border-2 border-line bg-board px-3 py-2 text-ink"
                    value={beat.say}
                    onChange={(event) => {
                      const next = beats.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, say: event.target.value } : item,
                      )
                      saveBeats(build.id, next)
                    }}
                  />
                </label>
                <label className="block text-sm">
                  Show
                  <textarea
                    className="mt-1 min-h-20 w-full rounded-2xl border-2 border-line bg-board px-3 py-2 text-ink"
                    value={beat.show}
                    onChange={(event) => {
                      const next = beats.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, show: event.target.value } : item,
                      )
                      saveBeats(build.id, next)
                    }}
                  />
                </label>
              </article>
            ))}
            <Link to="/builds/log" className="inline-flex min-h-11 items-center text-copper-2">
              Export the plan from the Build log
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  )
}
