import type { PracticeAttempt, ProgressState, WrongItem } from '../types.ts'
import { todayKey, yesterdayKey } from './dates.ts'
import { readJson, writeJson } from './storage.ts'
import { UNIT1_LESSONS } from '../data/unit1Lessons.ts'
import { UNIT1_PRACTICE } from '../data/unit1Practice.ts'

export const PROGRESS_KEY = 'trace.progress.v1'

export const EMPTY_PROGRESS: ProgressState = {
  xp: 0,
  streak: 0,
  lastStudyDate: null,
  completedLessonIds: [],
  completedExerciseIds: [],
  completedPracticeIds: [],
  completedChallenge: false,
  completedCircuitChallenge: false,
  wrongItems: [],
  attempts: [],
  badges: [],
}

export function loadProgress(): ProgressState {
  const stored = readJson<Partial<ProgressState>>(PROGRESS_KEY, {})
  return { ...EMPTY_PROGRESS, ...stored }
}

export function saveProgress(state: ProgressState): void {
  writeJson(PROGRESS_KEY, state)
}

function unique(list: string[]): string[] {
  return [...new Set(list)]
}

export function touchStreak(state: ProgressState): ProgressState {
  const today = todayKey()
  if (state.lastStudyDate === today) return state
  if (state.lastStudyDate === yesterdayKey()) {
    return { ...state, streak: state.streak + 1, lastStudyDate: today }
  }
  return { ...state, streak: 1, lastStudyDate: today }
}

export function addXp(state: ProgressState, amount: number): ProgressState {
  return { ...touchStreak(state), xp: state.xp + amount }
}

// Build XP is awarded by the Build screen only on the first "It works!".
export function awardBuildXp(state: ProgressState, amount: number): ProgressState {
  return addXp(state, amount)
}

export function recordExerciseResult(
  state: ProgressState,
  exerciseId: string,
  title: string,
  lessonId: string,
  correct: boolean,
): ProgressState {
  let next = touchStreak(state)
  if (correct) {
    const firstTime = !next.completedExerciseIds.includes(exerciseId)
    next = {
      ...next,
      completedExerciseIds: unique([...next.completedExerciseIds, exerciseId]),
      wrongItems: next.wrongItems.filter((item) => item.id !== exerciseId),
      xp: next.xp + (firstTime ? 10 : 2),
    }
  } else {
    const wrong: WrongItem = {
      kind: 'exercise',
      id: exerciseId,
      title,
      lessonId,
      lastWrongAt: new Date().toISOString(),
    }
    next = {
      ...next,
      wrongItems: [...next.wrongItems.filter((item) => item.id !== exerciseId), wrong],
    }
  }
  return next
}

export function completeLesson(state: ProgressState, lessonId: string): ProgressState {
  if (state.completedLessonIds.includes(lessonId)) return touchStreak(state)
  return addXp(
    {
      ...state,
      completedLessonIds: unique([...state.completedLessonIds, lessonId]),
    },
    25,
  )
}

export function recordPracticeAttempt(
  state: ProgressState,
  attempt: PracticeAttempt,
  title: string,
): ProgressState {
  let next = touchStreak(state)
  next = { ...next, attempts: [attempt, ...next.attempts].slice(0, 80) }

  if (attempt.passed && attempt.variant === 'main') {
    const first = !next.completedPracticeIds.includes(attempt.promptId)
    next = {
      ...next,
      completedPracticeIds: unique([...next.completedPracticeIds, attempt.promptId]),
      wrongItems: next.wrongItems.filter((item) => item.id !== attempt.promptId),
      xp: next.xp + (first ? 40 : 5),
    }
  }

  if (!attempt.passed && attempt.variant === 'main') {
    const wrong: WrongItem = {
      kind: 'practice',
      id: attempt.promptId,
      title,
      promptId: attempt.promptId,
      lastWrongAt: new Date().toISOString(),
    }
    next = {
      ...next,
      wrongItems: [...next.wrongItems.filter((item) => item.id !== attempt.promptId), wrong],
    }
  }

  return withBadges(next)
}

export function completeChallenge(state: ProgressState): ProgressState {
  if (state.completedChallenge) return touchStreak(state)
  return withBadges(
    addXp(
      {
        ...state,
        completedChallenge: true,
      },
      30,
    ),
  )
}

export function completeCircuitChallenge(state: ProgressState): ProgressState {
  if (state.completedCircuitChallenge) return touchStreak(state)
  return addXp(
    {
      ...state,
      completedCircuitChallenge: true,
    },
    30,
  )
}

export function unit1Complete(state: ProgressState): boolean {
  const lessonsDone = UNIT1_LESSONS.every((lesson) => state.completedLessonIds.includes(lesson.id))
  const practiceDone = UNIT1_PRACTICE.every((prompt) => state.completedPracticeIds.includes(prompt.id))
  return lessonsDone && practiceDone && state.completedChallenge
}

export function withBadges(state: ProgressState): ProgressState {
  const badges = new Set(state.badges)
  if (state.completedLessonIds.length > 0) badges.add('first-trace')
  if (state.completedChallenge) badges.add('sketch-reader')
  if (unit1Complete(state)) badges.add('unit-1')
  return { ...state, badges: [...badges] }
}

export function unit1ProgressRatio(state: ProgressState): number {
  const total = UNIT1_LESSONS.length + UNIT1_PRACTICE.length + 1
  const done =
    state.completedLessonIds.filter((id) => UNIT1_LESSONS.some((lesson) => lesson.id === id)).length +
    state.completedPracticeIds.filter((id) => UNIT1_PRACTICE.some((prompt) => prompt.id === id)).length +
    (state.completedChallenge ? 1 : 0)
  return done / total
}
