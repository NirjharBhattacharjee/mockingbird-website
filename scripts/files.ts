// Serves dist/ the way GitHub Pages would, to try an export before it's online.
//
//   bun run files              on http://localhost:44200
//   PORT=8000 bun run files    on another port
import { existsSync, statSync } from 'node:fs'
import { join, normalize } from 'node:path'

// Bun's own types, except where GitHub Pages sends something else
const TYPES: Record<string, string> = { ts: 'video/mp2t', tsx: 'application/octet-stream' }

const isFile = (path: string) => existsSync(path) && statSync(path).isFile()

function answer(request: Request, root: string): Response {
  let url = new URL(request.url)
  let path: string
  try {
    path = join(root, normalize(decodeURIComponent(url.pathname)))
  } catch {
    return new Response('Bad Request', { status: 400 })
  }
  let file = [path, `${path}.html`].find((one) => !one.endsWith('/') && isFile(one))
  if (!file && isFile(join(path, 'index.html'))) {
    if (!url.pathname.endsWith('/')) return new Response(null, { status: 301, headers: { Location: `${url.pathname}/${url.search}` } })
    file = join(path, 'index.html')
  }
  let found = Bun.file(file ?? join(root, '404.html'))
  let type = TYPES[found.name!.split('.').pop()!] ?? found.type
  let headers: Record<string, string> = { 'Content-Type': type, 'Cache-Control': 'max-age=600' }
  let status = file ? 200 : 404
  if (/^text|javascript|json|xml/.test(type) && request.headers.get('accept-encoding')?.includes('gzip')) {
    return new Response(found.stream().pipeThrough(new CompressionStream('gzip')), { status, headers: { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } })
  }
  return new Response(found, { status, headers })
}

export function serveFiles(port = 0, root = 'dist'): { url: string; stop: () => void } {
  if (!isFile(join(root, 'index.html'))) throw new Error(`There's no site in ${root}/. Run: bun run export`)
  let server = Bun.serve({ port, hostname: 'localhost', fetch: (request) => answer(request, root) })
  return { url: `http://localhost:${server.port}`, stop: () => void server.stop(true) }
}

if (import.meta.main) console.log(`dist/ is on ${serveFiles(Number(process.env.PORT ?? 44200)).url}`)
