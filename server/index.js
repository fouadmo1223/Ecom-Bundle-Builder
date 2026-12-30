import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { createApi } from './api.js'

const isDev = process.argv.includes('--dev')
const port = Number(process.env.PORT) || (isDev ? 5173 : 3000)
const dist = fileURLToPath(new URL('../dist', import.meta.url))

if (!isDev && !existsSync(dist)) {
  console.error('No build found. Run "npm run build" first, or "npm run dev" to work on the app.')
  process.exit(1)
}

const app = express()
const server = createServer(app)

app.disable('x-powered-by')
app.use('/api', createApi())

if (isDev) {
  // Vite runs inside this server, so the app and the API share one port.
  const { createServer: createVite } = await import('vite')
  const vite = await createVite({ server: { middlewareMode: true, hmr: { server } } })
  app.use(vite.middlewares)
} else {
  app.use(express.static(dist))
}

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error
  console.error(`Port ${port} is already in use. Set PORT to use another one.`)
  process.exit(1)
})

server.listen(port, () => console.log(`Bundle builder running at http://localhost:${port}`))
