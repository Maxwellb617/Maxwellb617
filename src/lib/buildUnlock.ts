import type { BuildTask } from '../builds/types.ts'
import type { ProgressState } from '../types.ts'
import { UNIT4_LESSON_IDS } from '../data/builds.ts'
import { lessonsForUnit } from '../data/lessons.ts'

const CHALLENGE_DONE: Record<string, (progress: ProgressState) => boolean> = {
  'unit3-circuit-challenge': (progress) => progress.completedCircuitChallenge,
  'unit1-board-challenge': (progress) => progress.completedChallenge,
}

export function unitLessonsDone(progress: ProgressState, unitId: number): boolean {
  const lessons = lessonsForUnit(unitId)
  return lessons.length > 0 && lessons.every((lesson) => progress.completedLessonIds.includes(lesson.id))
}

export function missingUnlocks(build: BuildTask, progress: ProgressState): string[] {
  const missing: string[] = []
  const lessonIds = build.unlock.lessonIds ?? []
  const unfinished = lessonIds.filter((id) => !progress.completedLessonIds.includes(id))
  if (unfinished.length > 0) {
    missing.push(
      lessonIds.every((id) => UNIT4_LESSON_IDS.includes(id))
        ? 'Finish the Unit 4 lessons first.'
        : 'Finish the lessons for this Build first.',
    )
  }
  for (const unitId of build.unlock.unitIds ?? []) {
    if (!unitLessonsDone(progress, unitId)) missing.push(`Finish the Unit ${unitId} lessons first.`)
  }
  for (const challengeId of build.unlock.challengeIds ?? []) {
    const done = CHALLENGE_DONE[challengeId]?.(progress) ?? false
    if (!done && challengeId === 'unit3-circuit-challenge') {
      missing.push('Finish the Unit 3 LED circuit first.')
    } else if (!done) {
      missing.push('Finish the challenge for this Build first.')
    }
  }
  return missing
}

export function buildUnlocked(build: BuildTask, progress: ProgressState): boolean {
  return missingUnlocks(build, progress).length === 0
}
