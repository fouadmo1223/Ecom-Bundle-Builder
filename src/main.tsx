import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/urbanist/wght.css'
import '@fontsource-variable/urbanist/wght-italic.css'
import './styles.css'
import { App } from './App'
import bundle from './data/bundle.json'
import type { Catalog } from './types'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App catalog={bundle as Catalog} />
  </StrictMode>,
)
