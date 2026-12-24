import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function tutorApi(): Plugin {
  return {
    name: 'trace-tutor-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0]
        if (path !== '/api/tutor') {
          next()
          return
        }
        try {
          const mod = (await server.ssrLoadModule('/api/tutor.ts')) as {
            GET: (request: Request) => Promise<Response>
            POST: (request: Request) => Promise<Response>
          }
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value)
            else if (Array.isArray(value)) headers.set(key, value.join(', '))
          }
          const request = new Request(`http://127.0.0.1${req.url ?? '/api/tutor'}`, {
            method: req.method,
            headers,
            body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
          })
          const response = req.method === 'GET' ? await mod.GET(request) : await mod.POST(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          if (!response.body) {
            res.end()
            return
          }
          const reader = response.body.getReader()
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            res.write(value)
          }
          res.end()
        } catch (error) {
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Tutor failed' }))
        }
      })
    },
  }
}

// Vite config: React for the UI, Tailwind for styling, and the local tutor route.
export default defineConfig({
  plugins: [react(), tailwindcss(), tutorApi()],
})
