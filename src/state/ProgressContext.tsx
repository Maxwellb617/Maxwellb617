import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { PracticeAttempt, ProgressState } from '../types.ts'
import {
  awardBuildXp,
  completeChallenge,
  completeCircuitChallenge,
  completeLesson,
  loadProgress,
  recordExerciseResult,
  recordPracticeAttempt,
  saveProgress,
  unit1Complete,
  withBadges,
} from '../lib/progress.ts'

interface ProgressApi {
  progress: ProgressState
  unitDone: boolean
  markExercise: (exerciseId: string, title: string, lessonId: string, correct: boolean) => void
  markLesson: (lessonId: string) => void
  markChallenge: () => void
  markCircuitChallenge: () => void
  saveAttempt: (attempt: PracticeAttempt, title: string) => void
  awardBuildXp: (amount: number) => void
}

const ProgressContext = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => withBadges(loadProgress()))

  const api = useMemo<ProgressApi>(() => {
    // Always update from the latest saved state so two marks in one click
    // cannot overwrite each other.
    function commit(updater: (current: ProgressState) => ProgressState) {
      setProgress((current) => {
        const next = withBadges(updater(current))
        saveProgress(next)
        return next
      })
    }

    return {
      progress,
      unitDone: unit1Complete(progress),
      markExercise(exerciseId, title, lessonId, correct) {
        commit((current) => recordExerciseResult(current, exerciseId, title, lessonId, correct))
      },
      markLesson(lessonId) {
        commit((current) => completeLesson(current, lessonId))
      },
      markChallenge() {
        commit((current) => completeChallenge(current))
      },
      markCircuitChallenge() {
        commit((current) => completeCircuitChallenge(current))
      },
      saveAttempt(attempt, title) {
        commit((current) => recordPracticeAttempt(current, attempt, title))
      },
      awardBuildXp(amount) {
        commit((current) => awardBuildXp(current, amount))
      },
    }
  }, [progress])

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressApi {
  const value = useContext(ProgressContext)
  if (!value) {
    throw new Error('useProgress must be used inside ProgressProvider')
  }
  return value
}
