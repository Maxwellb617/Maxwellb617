// Build tasks are bench work after a lesson. Progress for photos lives in IndexedDB.

export type TrackId = 'uno' | 'esp32-cyd' | 'pi'

export interface BuildUnlock {
  lessonIds?: string[]
  unitIds?: number[]
  challengeIds?: string[]
}

export interface BuildStep {
  n: number
  text: string
  highlight?: string
}

export interface BuildBeat {
  id: string
  title: string
  say: string
  show: string
}

export interface BuildTask {
  id: string
  trackId: TrackId
  title: string
  goal: string
  unlock: BuildUnlock
  board: {
    name: string
    voltage: '5V' | '3.3V'
    reminder: string
  }
  partIds: string[]
  extraParts: string[]
  steps: BuildStep[]
  diagram: {
    id: string
    alt: string
    uncertainty: string[]
  }
  safety: string[]
  starterCode: string
  wokwiUrl: string
  wokwiNote: string
  troubleshooting: { symptom: string; check: string }[]
  remix: { title: string; task: string }
  checklist: { id: string; label: string }[]
  videoBeats: BuildBeat[]
  xp: number
}

export interface BuildTrack {
  id: TrackId
  title: string
  blurb: string
  open: boolean
}

export interface BuildProgress {
  completedBuildIds: string[]
  checked: Record<string, string[]>
  videoPlanOn: boolean
  scriptEdits: Record<string, BuildBeat[]>
}

export interface BuildPhoto {
  id: string
  mime: 'image/jpeg'
  width: number
  height: number
  blob: Blob
}

export interface BuildLogEntry {
  id: string
  buildId: string
  createdAt: string
  note: string
  minutes?: number
  worked: boolean
  photos: BuildPhoto[]
}
