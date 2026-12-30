import { fileURLToPath } from 'node:url'
import { Router } from 'express'

const bundleFile = fileURLToPath(new URL('./data/bundle.json', import.meta.url))

export function createApi() {
  const api = Router()

  // Read from disk on each request, so edits to the JSON show on the next refresh.
  api.get('/bundle', (_request, response) => {
    response.set('Cache-Control', 'no-cache')
    response.sendFile(bundleFile)
  })

  api.use((_request, response) => {
    response.status(404).json({ error: 'Not found' })
  })

  return api
}
