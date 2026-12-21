// Shared types for Trace. Keep these readable: they describe lessons, exercises, and saved progress.

export type ExerciseType =
  | 'multiple-choice'
  | 'fill-blank'
  | 'reorder'
  | 'predict'
  | 'spot-bug'
  | 'match'

export type PreviewKind = 'setup-loop' | 'blink-later'

export interface Choice {
  id: string
  label: string
}

export interface MatchPair {
  id: string
  code: string
  behavior: string
}

interface ExerciseBase {
  id: string
  type: ExerciseType
  prompt: string
  explanation: string
  analogy?: string
}

export interface MultipleChoiceExercise extends ExerciseBase {
  type: 'multiple-choice' | 'predict'
  code?: string
  codeCaption?: string
  choices: Choice[]
  answerId: string
}

export interface FillBlankExercise extends ExerciseBase {
  type: 'fill-blank'
  // Use ___ for each blank, in order.
  snippet: string
  answers: string[]
  hint?: string
}

export interface ReorderExercise extends ExerciseBase {
  type: 'reorder'
  lines: string[]
}

export interface SpotBugExercise extends ExerciseBase {
  type: 'spot-bug'
  lines: string[]
  bugLineIndex: number
}

export interface MatchExercise extends ExerciseBase {
  type: 'match'
  pairs: MatchPair[]
}

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | ReorderExercise
  | SpotBugExercise
  | MatchExercise

export interface Lesson {
  id: string
  title: string
  minutes: number
  intro: string
  analogy?: string
  exampleCode?: string
  exampleCaption?: string
  preview?: PreviewKind
  laterSkillNote?: string
  partIds?: string[]
  exercises: Exercise[]
}

export interface HintSet {
  concept: string
  pieces: string
  partial: string
}

export interface LineExplain {
  line: string
  explain: string
}

export interface CheckRules {
  requireSetup: boolean
  requireLoop: boolean
  requireComment: boolean
  minComments: number
  requireSetupComment?: boolean
  requireLoopComment?: boolean
}

export interface PracticePrompt {
  id: string
  title: string
  level: 'guided' | 'partial' | 'blank'
  task: string
  wiring: string
  starter: string
  hints: HintSet
  solution: string
  solutionLines: LineExplain[]
  rules: CheckRules
  remixTask: string
  remixStarter: string
  remixRules: CheckRules
  remixSolution: string
  remixSolutionLines: LineExplain[]
  debugTask: string
  debugStarter: string
  debugRules: CheckRules
  debugSolution: string
  debugSolutionLines: LineExplain[]
}

export interface UnitCard {
  id: number
  title: string
  blurb: string
}

export interface PracticeAttempt {
  id: string
  promptId: string
  variant: 'main' | 'remix' | 'debug'
  code: string
  startedAt: string
  submittedAt: string
  durationMs: number
  passed: boolean
}

export interface WrongItem {
  kind: 'exercise' | 'practice'
  id: string
  title: string
  lessonId?: string
  promptId?: string
  lastWrongAt: string
}

export interface ProgressState {
  xp: number
  streak: number
  lastStudyDate: string | null
  completedLessonIds: string[]
  completedExerciseIds: string[]
  completedPracticeIds: string[]
  completedChallenge: boolean
  completedCircuitChallenge: boolean
  wrongItems: WrongItem[]
  attempts: PracticeAttempt[]
  badges: string[]
}

export interface CheckMessage {
  ok: boolean
  text: string
}

export interface CheckResult {
  passed: boolean
  messages: CheckMessage[]
}
