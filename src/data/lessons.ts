import type { Lesson } from '../types.ts'
import { UNIT1_LESSONS } from './unit1Lessons.ts'
import { UNIT3_LESSONS } from './unit3Lessons.ts'

export function lessonsForUnit(unitId: number): Lesson[] {
  if (unitId === 1) return UNIT1_LESSONS
  if (unitId === 3) return UNIT3_LESSONS
  return []
}

export function getLesson(lessonId: string): Lesson | undefined {
  return [...UNIT1_LESSONS, ...UNIT3_LESSONS].find((lesson) => lesson.id === lessonId)
}

export function unitIdForLesson(lessonId: string): number {
  if (UNIT3_LESSONS.some((lesson) => lesson.id === lessonId)) return 3
  return 1
}
