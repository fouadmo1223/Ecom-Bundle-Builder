import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/urbanist/wght.css'
import '@fontsource-variable/urbanist/wght-italic.css'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <h1>Bundle builder</h1>
  </StrictMode>,
)
