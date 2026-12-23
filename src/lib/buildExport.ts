import type { BuildBeat, BuildLogEntry, BuildProgress } from '../builds/types.ts'
import { getBuild } from '../data/builds.ts'

function photoName(buildId: string, entryId: string, index: number): string {
  return `${buildId}-${entryId}-${index + 1}.jpg`
}

export function beatsForBuild(buildId: string, progress: BuildProgress, fallback: BuildBeat[]): BuildBeat[] {
  return progress.scriptEdits[buildId] ?? fallback
}

// Markdown for planning a video. Photos stay on this device.
export function buildVideoPlanMarkdown(progress: BuildProgress, entries: BuildLogEntry[]): string {
  const lines = ['# Trace Build video plan', '']
  const completed = progress.completedBuildIds
  if (completed.length === 0) {
    lines.push('No Build is marked done yet.', '')
  }

  for (const buildId of completed) {
    const build = getBuild(buildId)
    if (!build) continue
    lines.push(`## ${build.title}`, '', build.goal, '')
    lines.push(`Board: ${build.board.name}, ${build.board.voltage}`, '')
    const beats = beatsForBuild(buildId, progress, build.videoBeats)
    for (const beat of beats) {
      lines.push(`### ${beat.title}`, '', `Say: ${beat.say}`, '', `Show: ${beat.show}`, '')
    }
    const related = entries.filter((entry) => entry.buildId === buildId)
    if (related.length === 0) {
      lines.push('No log entries yet.', '')
      continue
    }
    lines.push('### Log', '')
    for (const entry of related) {
      lines.push(`- ${entry.createdAt}${entry.worked ? ' · worked' : ''}${entry.minutes ? ` · ${entry.minutes} min` : ''}`)
      if (entry.note) lines.push(`  - ${entry.note}`)
      entry.photos.forEach((_, index) => {
        lines.push(`  - Photo: ${photoName(buildId, entry.id, index)}`)
      })
    }
    lines.push('')
  }

  lines.push('Photo files stay on this device. This plan lists their names only.', '')
  return lines.join('\n')
}

export function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
