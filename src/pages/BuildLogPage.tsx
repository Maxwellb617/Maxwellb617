import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { BuildPhoto } from '../builds/types.ts'
import { BUILDS, getBuild } from '../data/builds.ts'
import { buildVideoPlanMarkdown, downloadText } from '../lib/buildExport.ts'
import { compressPhoto } from '../lib/compressPhoto.ts'
import { formatWhen } from '../lib/dates.ts'
import { useBuilds } from '../state/BuildContext.tsx'

function PhotoThumb({ photo, alt }: { photo: BuildPhoto; alt: string }) {
  const url = useMemo(() => URL.createObjectURL(photo.blob), [photo.blob])
  return <img src={url} alt={alt} className="build-photo" />
}

export function BuildLogPage() {
  const { builds, log, logError, addLogEntry } = useBuilds()
  const [params] = useSearchParams()
  const [buildId, setBuildId] = useState(params.get('build') || BUILDS[0]?.id || '')
  const [note, setNote] = useState('')
  const [minutes, setMinutes] = useState('')
  const [worked, setWorked] = useState(params.get('worked') === '1')
  const [photos, setPhotos] = useState<BuildPhoto[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function onPhotos(files: FileList | null) {
    if (!files) return
    const next: BuildPhoto[] = []
    let failed = false
    for (const file of Array.from(files)) {
      try {
        const compressed = await compressPhoto(file)
        next.push({
          id: crypto.randomUUID(),
          mime: 'image/jpeg',
          width: compressed.width,
          height: compressed.height,
          blob: compressed.blob,
        })
      } catch {
        failed = true
      }
    }
    setPhotos((current) => [...current, ...next])
    if (failed) setMessage('A photo was not saved. The note can still be saved.')
  }

  async function saveEntry() {
    const build = getBuild(buildId)
    if (!build) return
    setSaving(true)
    const parsed = Number(minutes)
    try {
      await addLogEntry({
        id: crypto.randomUUID(),
        buildId: build.id,
        createdAt: new Date().toISOString(),
        note: note.trim(),
        minutes: minutes.trim() && Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
        worked,
        photos,
      })
      setNote('')
      setMinutes('')
      setPhotos([])
      setMessage('Saved on this device.')
    } catch {
      setMessage('The note was not saved. The Build log could not write on this device.')
    } finally {
      setSaving(false)
    }
  }

  function exportPlan() {
    const text = buildVideoPlanMarkdown(builds, log)
    downloadText('trace-build-video-plan.md', text)
  }

  return (
    <div className="space-y-5">
      <Link to="/builds" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Builds
      </Link>
      <h2 className="page-title">Build log</h2>
      <p className="text-muted">Photos stay on this device. They are compressed, and the saved copy does not keep photo location data.</p>
      {logError ? <p className="text-sm text-coral">{logError}</p> : null}

      <form
        className="toy-card space-y-3 p-4"
        onSubmit={(event) => {
          event.preventDefault()
          void saveEntry()
        }}
      >
        <label className="block text-sm">
          Build
          <select
            className="mt-1 min-h-12 w-full rounded-2xl border-2 border-line bg-board px-3 text-ink"
            value={buildId}
            onChange={(event) => setBuildId(event.target.value)}
          >
            {BUILDS.map((build) => (
              <option key={build.id} value={build.id}>
                {build.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Notes
          <textarea
            className="mt-1 min-h-24 w-full rounded-2xl border-2 border-line bg-board px-3 py-2 text-ink"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <label className="block text-sm">
          Minutes, optional
          <input
            className="mt-1 min-h-12 w-full rounded-2xl border-2 border-line bg-board px-3 text-ink"
            inputMode="numeric"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </label>
        <label className="flex min-h-12 items-center gap-3 text-sm">
          <input type="checkbox" className="h-5 w-5" checked={worked} onChange={(event) => setWorked(event.target.checked)} />
          It worked
        </label>
        <label className="block text-sm">
          Photos
          <input
            className="mt-1 block w-full text-sm"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => void onPhotos(event.target.files)}
          />
        </label>
        {photos.length > 0 ? <p className="text-sm text-muted">{photos.length} photo{photos.length === 1 ? '' : 's'} ready to save.</p> : null}
        <button type="submit" disabled={saving} className="toy-btn min-h-12 w-full bg-copper text-lg text-[#1a120c]">
          Save log entry
        </button>
        {message ? <p className="text-sm text-led">{message}</p> : null}
      </form>

      <button type="button" className="toy-btn min-h-12 w-full bg-panel px-4 text-ink shadow-[0_6px_0_#08101f]" onClick={exportPlan}>
        Export video plan
      </button>

      <ol className="space-y-3">
        {log.length === 0 ? <li className="text-muted">No log entries yet.</li> : null}
        {log.map((entry) => {
          const build = getBuild(entry.buildId)
          return (
            <li key={entry.id} className="toy-card space-y-2 p-4">
              <p className="text-sm text-muted">{formatWhen(entry.createdAt)}</p>
              <h3 className="text-lg font-semibold">{build?.title ?? entry.buildId}</h3>
              <p className="text-sm">{entry.worked ? 'Marked as working.' : 'Not marked as working.'}</p>
              {entry.minutes ? <p className="text-sm text-muted">{entry.minutes} min</p> : null}
              {entry.note ? <p>{entry.note}</p> : null}
              {entry.photos.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {entry.photos.map((photo, index) => (
                    <PhotoThumb key={photo.id} photo={photo} alt={`${build?.title ?? 'Build'} photo ${index + 1}`} />
                  ))}
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
