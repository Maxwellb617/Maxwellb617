import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { AppShell } from './components/AppShell.tsx'
import { BuildLogPage } from './pages/BuildLogPage.tsx'
import { BuildPage } from './pages/BuildPage.tsx'
import { BuildsPage } from './pages/BuildsPage.tsx'
import { BoardChallenge } from './pages/BoardChallenge.tsx'
import { CircuitChallenge } from './pages/CircuitChallenge.tsx'
import { CreditsPage } from './pages/CreditsPage.tsx'
import { PartCardPage } from './pages/PartCardPage.tsx'
import { PartsLibrary } from './pages/PartsLibrary.tsx'
import { HomePath } from './pages/HomePath.tsx'
import { LessonPlayer } from './pages/LessonPlayer.tsx'
import { PracticeEditor } from './pages/PracticeEditor.tsx'
import { ProgressView } from './pages/ProgressView.tsx'
import { ReviewMode } from './pages/ReviewMode.tsx'
import { UnitOverview } from './pages/UnitOverview.tsx'
import { TutorPanel } from './tutor/TutorPanel.tsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function LessonRoute() {
  const { lessonId } = useParams()
  return <LessonPlayer key={lessonId} />
}

function PracticeRoute() {
  const { promptId } = useParams()
  return <PracticeEditor key={promptId} />
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <TutorPanel />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePath />} />
          <Route path="/builds" element={<BuildsPage />} />
          <Route path="/builds/log" element={<BuildLogPage />} />
          <Route path="/builds/:buildId" element={<BuildPage />} />
          <Route path="/progress" element={<ProgressView />} />
          <Route path="/parts" element={<PartsLibrary />} />
          <Route path="/parts/:partId" element={<PartCardPage />} />
          <Route path="/credits" element={<CreditsPage />} />
          <Route path="/review" element={<ReviewMode />} />
          <Route path="/unit/:unitId" element={<UnitOverview />} />
          <Route path="/unit/:unitId/lesson/:lessonId" element={<LessonRoute />} />
          <Route path="/unit/1/practice/:promptId" element={<PracticeRoute />} />
          <Route path="/unit/1/challenge" element={<BoardChallenge />} />
          <Route path="/unit/3/challenge" element={<CircuitChallenge />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
