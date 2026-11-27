import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Serves the Vercel function in api/instagram.ts at /api/instagram during `npm run dev`. */
function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/instagram', async (_req, res) => {
        try {
          const { GET } = await server.ssrLoadModule('/api/instagram.ts')
          const response: Response = await GET()
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        } catch (e) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: (e as Error).message }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Make server-only settings from .env.local (e.g. IG_ACCESS_TOKEN) visible to the local API.
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ''), ...process.env })
  return { plugins: [react(), localApi()] }
})
