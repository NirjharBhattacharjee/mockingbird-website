// Makes the site's icons out of public/brand/logo.png:  bun run icons
//
// The bird is drawn in whole pixels, each either on or off, so it's crisp at 16 px. It sits on
// a dark tile, which keeps it clear on a light browser tab and a dark one.
import { readFileSync, writeFileSync } from 'node:fs'

import { openChrome } from './site.ts'

/** `cells`: how many pixels tall the bird is. `zoom`: how big each of them is. */
const ICONS = [
  { file: 'icon-16.png', size: 16, cells: 14, zoom: 1, corner: 1 },
  { file: 'icon-32.png', size: 32, cells: 28, zoom: 1, corner: 2 },
  { file: 'icon-48.png', size: 48, cells: 42, zoom: 1, corner: 3 },
  // phones cut their own corners, and may cut as far in as a circle, so these fill the square
  { file: 'apple-touch-icon.png', size: 180, cells: 32, zoom: 4, corner: 0 },
  { file: 'icon-192.png', size: 192, cells: 32, zoom: 4, corner: 0 },
  { file: 'icon-512.png', size: 512, cells: 32, zoom: 10, corner: 0 },
]

const brand = new URL('../public/brand/', import.meta.url)
const logo = `data:image/png;base64,${readFileSync(new URL('logo.png', brand)).toString('base64')}`

const chrome = await openChrome()
try {
  let page = await chrome.newPage()
  for (let icon of ICONS) {
    let png = await page.evaluate(draw, { ...icon, logo })
    writeFileSync(new URL(icon.file, brand), Buffer.from(png, 'base64'))
  }
} finally {
  await chrome.close()
}
writeFileSync(new URL('../favicon.ico', brand), ico(ICONS.slice(0, 3).map(({ file, size }) => ({ size, png: readFileSync(new URL(file, brand)) }))))

async function draw({ logo, size, cells, zoom, corner }: (typeof ICONS)[number] & { logo: string }): Promise<string> {
  let img = new Image()
  img.src = logo
  await img.decode()
  let canvas = (width: number, height: number) => {
    let ctx = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    return ctx
  }
  let wide = Math.round((cells * img.naturalWidth) / img.naturalHeight)
  let bird = canvas(wide, cells)
  bird.drawImage(img, 0, 0, wide, cells)
  let pixels = bird.getImageData(0, 0, wide, cells)
  for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] > 95 ? 255 : 0
  bird.putImageData(pixels, 0, 0)

  let out = canvas(size, size)
  out.fillStyle = '#11111b'
  out.fillRect(0, 0, size, size)
  // corners stepped like the site's pictures
  for (let y = 0; y < corner; y++) for (let x of [0, size - corner + y]) for (let top of [y, size - 1 - y]) out.clearRect(x, top, corner - y, 1)
  out.imageSmoothingEnabled = false
  let left = Math.round((size - wide * zoom) / 2)
  out.drawImage(bird.canvas, left, Math.round((size - cells * zoom) / 2), wide * zoom, cells * zoom)
  return out.canvas.toDataURL('image/png').split(',')[1]
}

/** An .ico is a list of sizes and where each one's PNG starts. */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  let head = Buffer.alloc(6 + 16 * images.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(({ size, png }, i) => {
    let at = 6 + 16 * i
    head.writeUInt8(size, at)
    head.writeUInt8(size, at + 1)
    head.writeUInt16LE(1, at + 4)
    head.writeUInt16LE(32, at + 6)
    head.writeUInt32LE(png.length, at + 8)
    head.writeUInt32LE(offset, at + 12)
    offset += png.length
  })
  return Buffer.concat([head, ...images.map(({ png }) => png)])
}
