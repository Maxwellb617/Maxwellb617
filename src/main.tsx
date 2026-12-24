import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { BuildProvider } from './state/BuildContext.tsx'
import { ProgressProvider } from './state/ProgressContext.tsx'
import { TutorProvider } from './tutor/TutorContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ProgressProvider>
        <BuildProvider>
          <TutorProvider>
            <App />
          </TutorProvider>
        </BuildProvider>
      </ProgressProvider>
    </BrowserRouter>
  </StrictMode>,
)
