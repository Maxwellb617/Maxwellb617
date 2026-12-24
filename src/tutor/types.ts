export type TutorContext = {
  threadId: string
  lessonTitle?: string
  lessonText?: string
  exercise?: string
  code?: string
  answer?: string
  grade?: string
  partName?: string
  partNotes?: string
  coaching?: boolean
}

export type TutorMessage = {
  role: 'user' | 'assistant'
  content: string
}
