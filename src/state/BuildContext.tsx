import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { BuildBeat, BuildLogEntry, BuildProgress } from '../builds/types.ts'
import { listBuildLog, saveBuildLogEntry } from '../lib/buildLog.ts'
import {
  loadBuildProgress,
  markBuildComplete,
  saveBuildProgress,
  saveScriptEdits,
  setVideoPlanOn,
  toggleBuildCheck,
} from '../lib/buildProgress.ts'

interface BuildApi {
  builds: BuildProgress
  log: BuildLogEntry[]
  logError: string | null
  toggleCheck: (buildId: string, checkId: string) => void
  completeBuild: (buildId: string) => boolean
  setPlanOn: (on: boolean) => void
  saveBeats: (buildId: string, beats: BuildBeat[]) => void
  addLogEntry: (entry: BuildLogEntry) => Promise<void>
}

const BuildContext = createContext<BuildApi | null>(null)

export function BuildProvider({ children }: { children: ReactNode }) {
  const [builds, setBuilds] = useState<BuildProgress>(() => loadBuildProgress())
  const [log, setLog] = useState<BuildLogEntry[]>([])
  const [logError, setLogError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    listBuildLog()
      .then((entries) => {
        if (!cancelled) setLog(entries)
      })
      .catch(() => {
        if (!cancelled) setLogError('The Build log could not be opened on this device.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const api = useMemo<BuildApi>(() => {
    function commit(updater: (current: BuildProgress) => BuildProgress) {
      setBuilds((current) => {
        const next = updater(current)
        saveBuildProgress(next)
        return next
      })
    }

    return {
      builds,
      log,
      logError,
      toggleCheck(buildId, checkId) {
        commit((current) => toggleBuildCheck(current, buildId, checkId))
      },
      completeBuild(buildId) {
        const first = !builds.completedBuildIds.includes(buildId)
        commit((current) => markBuildComplete(current, buildId))
        return first
      },
      setPlanOn(on) {
        commit((current) => setVideoPlanOn(current, on))
      },
      saveBeats(buildId, beats) {
        commit((current) => saveScriptEdits(current, buildId, beats))
      },
      async addLogEntry(entry) {
        await saveBuildLogEntry(entry)
        setLog((current) => [entry, ...current.filter((item) => item.id !== entry.id)])
        setLogError(null)
      },
    }
  }, [builds, log, logError])

  return <BuildContext.Provider value={api}>{children}</BuildContext.Provider>
}

export function useBuilds(): BuildApi {
  const value = useContext(BuildContext)
  if (!value) throw new Error('useBuilds must be used inside BuildProvider')
  return value
}
