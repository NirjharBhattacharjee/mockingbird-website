// Draws the pictures shown when someone shares a page:  bun run share [name ...]
//
// The site's own look in Mocha: the bird and the wordmark in pixels, and real pictures of the
// app breaking up into pixels along their left edge. What each one says is in app/share.ts.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { bands, hex, rgb } from '../app/actions/public/lib/palette.ts'
import { layout, measure } from '../app/actions/public/lib/pixel-font.ts'
import { credit } from '../app/credits.ts'
import { media } from '../app/media.ts'
import { SHARES, SHARE_SIZE, type Share, type ShareName } from '../app/share.ts'
import { openChrome } from './site.ts'

const root = new URL('..', import.meta.url).pathname
const data = (path: string, type: string) => `data:${type};base64,${readFileSync(join(root, path)).toString('base64')}`
const font = (weight: number, file: string) => `@font-face { font-family: Mono; font-weight: ${weight}; src: url(${data(`public/fonts/jetbrains-mono-nerd-${file}.woff2`, 'font/woff2')}) }`

/** A part of an app picture (`from`, in its own 3200x2000 pixels) and where it goes. */
interface Piece {
  from: [x: number, y: number, width: number, height: number]
  to: [x: number, y: number, width: number]
  /** How far in from the left it breaks up into pixels. */
  breaks?: number
}

const PIECES: Record<ShareName, Piece[]> = {
  // the finished title, out of the video panel, and the timeline it's on
  home: [
    { from: [2142, 154, 1016, 414], to: [490, 62, 710], breaks: 150 },
    { from: [577, 1368, 2623, 465], to: [0, 417, 1200] },
  ],
  start: [{ from: [330, 130, 1760, 1180], to: [480, 130, 720], breaks: 110 }],
  editor: [{ from: [0, 0, 3200, 2000], to: [480, 120, 816], breaks: 130 }],
  make: [{ from: [2105, 130, 1095, 1080], to: [540, 0, 660], breaks: 130 }],
  tools: [
    // a shot with its grade wiped across, and the colours it was pushed with
    { from: [2136, 144, 1028, 580], to: [540, 30, 660], breaks: 130 },
    { from: [590, 1440, 1706, 530], to: [540, 412, 660] },
  ],
  help: [{ from: [690, 420, 1580, 1170], to: [500, 50, 700], breaks: 130 }],
  claude: [{ from: [560, 130, 2640, 1700], to: [470, 90, 900], breaks: 130 }],
  agents: [{ from: [2105, 130, 1095, 1080], to: [540, 0, 660], breaks: 130 }],
  mcp: [{ from: [560, 130, 2640, 1700], to: [470, 90, 900], breaks: 130 }],
  opensource: [{ from: [560, 130, 2640, 1700], to: [470, 90, 900], breaks: 130 }],
  local: [{ from: [560, 130, 2640, 1700], to: [470, 90, 900], breaks: 130 }],
}

const cells = (word: string, size: number) => {
  let sky = hex('#89dceb')
  let colours = bands({ light: false, bg: hex('#11111b') } as Parameters<typeof bands>[0], sky)
  return `<svg width="${measure(word) * size}" height="${12 * size}" shape-rendering="crispEdges">${layout(word)
    .map((c) => `<rect x="${c.x * size}" y="${c.y * size}" width="${size}" height="${size}" fill="${rgb(colours[c.band])}"/>`)
    .join('')}</svg>`
}

function html(name: ShareName, { title, line, credit: film }: Share): string {
  let home = name === 'home'
  let by = credit(film ?? '')
  return `<style>
    ${font(400, 'regular')} ${font(800, 'extrabold')}
    * { margin: 0; box-sizing: border-box }
    body { width: 1200px; height: 630px; overflow: hidden; background: #11111b; color: #cdd6f4; font: 400 24px/1.35 Mono; position: relative }
    canvas { position: absolute; inset: 0 }
    .words { position: absolute; left: 48px; top: ${home ? 30 : 44}px }
    .glow { filter: drop-shadow(0 0 7px #89dcebaa) drop-shadow(0 0 20px #89dceb66); display: block }
    h1 { font-weight: 800; letter-spacing: -.035em; line-height: 1.08 }
    .line { color: #f9e2af }
    .credit { position: absolute; font-size: 14px; color: #bac2de; background: #11111b; padding: 3px 9px }
  </style>
  <canvas width="1200" height="630"></canvas>
  <div class="words">${
    home
      ? `<canvas id="bird" class="glow" style="position:static"></canvas>
         <div class="glow" style="margin-top:14px">${cells('mockingbird', 5)}</div>
         <h1 style="font-size:46px;width:470px;margin-top:20px">${title}</h1>
         <p class="line" style="margin-top:10px">${line}</p>`
      : `<div class="glow">${cells('mockingbird', 3)}</div>
         <h1 style="font-size:76px;width:${title.length > 10 ? 440 : 500}px;margin-top:84px">${title}</h1>
         <p class="line" style="font-size:26px;width:400px;margin-top:24px">${line}</p>`
  }</div>
  ${by ? `<p class="credit" style="${home ? 'right:0;top:24px' : 'right:0;bottom:0'}">${by.title}, ${by.by}, ${by.licence}</p>` : ''}`
}

async function paint({ picture, logo, pieces, home }: { picture: string; logo: string; pieces: Piece[]; home: boolean }) {
  let load = async (src: string) => {
    let img = new Image()
    img.src = src
    await img.decode()
    return img
  }
  let [app, bird] = [await load(picture), await load(logo)]
  let scale = app.naturalWidth / 3200
  let ctx = document.querySelector('canvas')!.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  let noise = (x: number, y: number) => {
    let h = Math.imul((x * 374761393 + y * 668265263) ^ 0x5bd1e995, 1274126177)
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296
  }
  const CELL = 10
  // the site's quiet pixels
  for (let y = 0; y < 63; y++) for (let x = 0; x < 120; x++) if (noise(x, y) > 0.975) {
    ctx.fillStyle = noise(y, x) > 0.5 ? '#26333f' : '#1d2732'
    ctx.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1)
  }
  for (let { from, to: [left, top, width], breaks = 0 } of pieces) {
    let [sx, sy, sw, sh] = from.map((n) => n * scale)
    let height = (width * sh) / sw
    ctx.drawImage(app, sx, sy, sw, sh, left, top, width, height)
    if (!breaks) continue
    // its colours, one pixel for each cell
    let [cols, rows] = [Math.ceil(breaks / CELL) + 1, Math.ceil(height / CELL)]
    let small = Object.assign(document.createElement('canvas'), { width: cols, height: rows }).getContext('2d')!
    small.imageSmoothingQuality = 'high'
    small.drawImage(app, sx, sy, (cols * CELL * sw) / width, (rows * CELL * sh) / height, 0, 0, cols, rows)
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let whole = x / (cols - 1)
      if (noise(x + 7, y) < whole * 1.5 - 0.5) continue
      let at = [left + x * CELL, top + y * CELL] as const
      ctx.fillStyle = '#11111b'
      ctx.fillRect(...at, CELL, CELL)
      if (noise(x, y + 31) > whole * 1.5) continue
      let [r, g, b] = small.getImageData(x, y, 1, 1).data
      ctx.fillStyle = `rgb(${r + 24} ${g + 24} ${b + 24})`
      ctx.fillRect(...at, CELL - 1, CELL - 1)
    }
  }
  if (home) {
    let [cols, rows, size] = [32, 40, 3]
    let small = Object.assign(document.createElement('canvas'), { width: cols, height: rows }).getContext('2d')!
    small.imageSmoothingQuality = 'high'
    small.drawImage(bird, 0, 0, cols, rows)
    let big = document.querySelector<HTMLCanvasElement>('#bird')!
    Object.assign(big, { width: cols * size, height: rows * size })
    let b = big.getContext('2d')!
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let [r, g, bl, a] = small.getImageData(x, y, 1, 1).data
      if (a < 96) continue
      b.fillStyle = `rgb(${r} ${g} ${bl})`
      b.fillRect(x * size, y * size, size, size)
    }
  }
  await document.fonts.ready
}

const names = (process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SHARES)) as ShareName[]
mkdirSync(join(root, 'public/share'), { recursive: true })
const chrome = await openChrome()
try {
  let page = await chrome.newPage({ viewport: SHARE_SIZE })
  for (let name of names) {
    let share: Share = SHARES[name]
    let { folder, widths } = media(share.picture)
    await page.setContent(html(name, share))
    await page.evaluate(paint, {
      picture: data(`public/media/${folder}/${share.picture}-mocha-${Math.max(...widths)}.avif`, 'image/avif'),
      logo: data('public/brand/logo.png', 'image/png'),
      pieces: PIECES[name],
      home: name === 'home',
    })
    let path = join(root, 'public/share', `${name}.jpg`)
    writeFileSync(path, await page.screenshot({ type: 'jpeg', quality: 88 }))
    console.log(`public/share/${name}.jpg  ${Math.round(statSync(path).size / 1000)} kB`)
  }
} finally {
  await chrome.close()
}
