import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ExamDataProvider } from '@/context/ExamDataContext'
import './index.css'
import '@/styles/variables.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ExamDataProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ExamDataProvider>
  </StrictMode>,
)
