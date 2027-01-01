import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Schrift (selbst ausgeliefert, kein fremder Server): Atkinson Hyperlegible Next, Gewichte 200–800
import '@fontsource-variable/atkinson-hyperlegible-next'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
