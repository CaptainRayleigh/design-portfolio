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

/** Preloads the two fonts used above the fold, so headings don't render in a fallback font first. */
function preloadFonts(): Plugin {
  const wanted = [/inter-latin-700-normal-[\w-]+\.woff2$/, /instrument-serif-latin-400-italic-[\w-]+\.woff2$/]
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      const files = Object.keys(ctx.bundle ?? {}).filter((f) => wanted.some((re) => re.test(f)))
      return files.map((f) => ({
        tag: 'link',
        attrs: { rel: 'preload', href: '/' + f, as: 'font', type: 'font/woff2', crossorigin: '' },
        injectTo: 'head' as const,
      }))
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Make server-only settings from .env.local (e.g. IG_ACCESS_TOKEN) visible to the local API.
  Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ''), ...process.env })
  return {
    plugins: [react(), localApi(), preloadFonts()],
    // Built files (content-hashed names) go to /static, apart from public/assets (fixed names), so public/_headers can
    // let browsers cache /static forever without ever caching an image that keeps its name across changes.
    build: { assetsDir: 'static' },
  }
})
