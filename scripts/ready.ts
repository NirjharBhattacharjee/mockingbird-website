// Makes every page, script and style of the site once, and compresses them as far
// as they go. It's run while the site's image is built (Dockerfile), and
// app/ready.ts sends what it made. Drawn and compressed again for every visitor,
// the home page took a free server seven seconds.
//
//   bun run ready && READY=ready NODE_ENV=production bun server.ts

import { createHash } from 'node:crypto'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, gzipSync } from 'node:zlib'
import { isCompressibleMimeType } from 'remix/mime'

import { ENCODINGS, type Made } from '../app/ready.ts'
import { crawl } from './crawl.ts'

const OUT = 'ready'
const COMPRESS = { br: (body: Buffer) => brotliCompressSync(body), gzip: (body: Buffer) => gzipSync(body, { level: 9 }) }
/** As small as they get: public/ has them, and the server sends them as they are. */
const SMALL_ALREADY = /\.(avif|webp|png|jpe?g|gif|ico|woff2|mp4)$/
/** What's only true of the answer the app gave. */
const ITS_OWN = ['accept-ranges', 'content-length', 'etag', 'last-modified', 'vary']

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT)
const made: Record<string, Made> = {}
let size = 0
for await (let { path, response, text } of crawl((path) => SMALL_ALREADY.test(path))) {
  // an address that has moved, or a file that compressing makes no smaller
  if (!response.ok || !isCompressibleMimeType(response.headers.get('Content-Type') ?? '')) continue
  let body = text === undefined ? Buffer.from(await response.arrayBuffer()) : Buffer.from(text)
  let hash = createHash('sha256').update(body).digest('hex').slice(0, 16)
  for (let encoding of ENCODINGS) {
    let bytes = COMPRESS[encoding](body)
    if (encoding === 'br') size += bytes.length
    writeFileSync(join(OUT, `${hash}.${encoding}`), bytes)
  }
  let headers = Object.fromEntries([...response.headers].filter(([name]) => !ITS_OWN.includes(name)))
  // pages too: a browser asks whether its copy is still the newest
  made[path] = { hash, headers: { 'cache-control': 'no-cache', ...headers } }
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify(made))
console.log(`ready/: ${Object.keys(made).length} pages and files, ${(size / 1e6).toFixed(1)} MB compressed`)
