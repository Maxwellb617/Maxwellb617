import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { TutorContext } from './types.ts'

type TutorApi = {
  open: boolean
  draft: string
  context: TutorContext
  setOpen: (open: boolean) => void
  setDraft: (draft: string) => void
  setContext: (context: TutorContext) => void
  patchContext: (patch: Partial<TutorContext>) => void
  askAbout: (draft: string, patch?: Partial<TutorContext>) => void
}

const TutorState = createContext<TutorApi | null>(null)

export function TutorProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [context, setContextState] = useState<TutorContext>({ threadId: 'general' })

  const setContext = useCallback((next: TutorContext) => {
    setContextState(next)
  }, [])

  const patchContext = useCallback((patch: Partial<TutorContext>) => {
    setContextState((current) => ({ ...current, ...patch }))
  }, [])

  const askAbout = useCallback((nextDraft: string, patch?: Partial<TutorContext>) => {
    if (patch) setContextState((current) => ({ ...current, ...patch }))
    setDraft(nextDraft)
    setOpen(true)
  }, [])

  const value = useMemo(
    () => ({ open, draft, context, setOpen, setDraft, setContext, patchContext, askAbout }),
    [open, draft, context, setContext, patchContext, askAbout],
  )

  return <TutorState.Provider value={value}>{children}</TutorState.Provider>
}

export function useTutor() {
  const value = useContext(TutorState)
  if (!value) throw new Error('TutorProvider is missing')
  return value
}
