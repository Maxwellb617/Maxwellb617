import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ProgressProvider } from './state/ProgressContext.tsx'
import { TutorProvider } from './tutor/TutorContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ProgressProvider>
        <TutorProvider>
          <App />
        </TutorProvider>
      </ProgressProvider>
    </BrowserRouter>
  </StrictMode>,
)
