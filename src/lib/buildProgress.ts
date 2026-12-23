import type { BuildBeat, BuildProgress } from '../builds/types.ts'
import { readJson, writeJson } from './storage.ts'

export const BUILD_PROGRESS_KEY = 'trace.builds.v1'

export const EMPTY_BUILD_PROGRESS: BuildProgress = {
  completedBuildIds: [],
  checked: {},
  videoPlanOn: false,
  scriptEdits: {},
}

export function loadBuildProgress(): BuildProgress {
  const stored = readJson<Partial<BuildProgress>>(BUILD_PROGRESS_KEY, {})
  return {
    ...EMPTY_BUILD_PROGRESS,
    ...stored,
    completedBuildIds: stored.completedBuildIds ?? [],
    checked: stored.checked ?? {},
    scriptEdits: stored.scriptEdits ?? {},
    videoPlanOn: Boolean(stored.videoPlanOn),
  }
}

export function saveBuildProgress(state: BuildProgress): void {
  writeJson(BUILD_PROGRESS_KEY, state)
}

export function toggleBuildCheck(state: BuildProgress, buildId: string, checkId: string): BuildProgress {
  const current = state.checked[buildId] ?? []
  const next = current.includes(checkId) ? current.filter((id) => id !== checkId) : [...current, checkId]
  return { ...state, checked: { ...state.checked, [buildId]: next } }
}

export function markBuildComplete(state: BuildProgress, buildId: string): BuildProgress {
  if (state.completedBuildIds.includes(buildId)) return state
  return { ...state, completedBuildIds: [...state.completedBuildIds, buildId] }
}

export function setVideoPlanOn(state: BuildProgress, on: boolean): BuildProgress {
  return { ...state, videoPlanOn: on }
}

export function saveScriptEdits(state: BuildProgress, buildId: string, beats: BuildBeat[]): BuildProgress {
  return { ...state, scriptEdits: { ...state.scriptEdits, [buildId]: beats } }
}
