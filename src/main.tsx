import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/urbanist/wght.css'
import '@fontsource-variable/urbanist/wght-italic.css'
import './styles.css'
import { App } from './App'
import { StatusScreen } from './components/StatusScreen'
import { loadCatalog } from './lib/catalog'

const root = createRoot(document.getElementById('root')!)

async function start() {
  root.render(<StatusScreen message="Loading your system…" />)
  try {
    const catalog = await loadCatalog()
    root.render(
      <StrictMode>
        <App catalog={catalog} />
      </StrictMode>,
    )
  } catch {
    root.render(<StatusScreen message="We couldn’t load the products." onRetry={start} />)
  }
}

start()
