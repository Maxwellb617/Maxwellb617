import type { Lesson } from '../types.ts'
import { UNIT1_LESSONS } from './unit1Lessons.ts'
import { UNIT3_CIRCUIT_LESSONS } from './unit3CircuitLessons.ts'
import { UNIT4_LESSONS } from './unit4Lessons.ts'

export function lessonsForUnit(unitId: number): Lesson[] {
  if (unitId === 1) return UNIT1_LESSONS
  if (unitId === 3) return UNIT3_CIRCUIT_LESSONS
  if (unitId === 4) return UNIT4_LESSONS
  return []
}

export function getLesson(lessonId: string): Lesson | undefined {
  return [...UNIT1_LESSONS, ...UNIT3_CIRCUIT_LESSONS, ...UNIT4_LESSONS].find((lesson) => lesson.id === lessonId)
}

export function unitIdForLesson(lessonId: string): number {
  if (UNIT3_CIRCUIT_LESSONS.some((lesson) => lesson.id === lessonId)) return 3
  if (UNIT4_LESSONS.some((lesson) => lesson.id === lessonId)) return 4
  return 1
}
