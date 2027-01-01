// Turns a picture into what the site serves: AVIF at a few widths, one WebP for
// browsers without it, and a tiny mosaic that stands in until it has loaded.
//
//   bun scripts/media.ts <name> --alt "What it shows" <picture>
//   bun scripts/media.ts <name> --alt "..." mocha=a.png latte=b.png ...
//
//   --widths 800,1600,2400   the widths to make (default), never wider than the picture
//   --credit sintel          whose film it shows, by its id in app/credits.ts
//   --crop 1600x1000+480+0   just this part: width x height + left + top, in the picture's pixels
//   --photo                  a film still or a photo: smaller, softer on thin lines
//   --folder shots           where in public/media it goes (default)
//
// Writes public/media/<folder>/<name>-... and content/media/<name>.json. Needs
// avifenc, cwebp and ffmpeg (brew install libavif webp ffmpeg).

import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

import { FLAVOURS, type Flavour, type Media } from '../app/media.ts'

/** How many cells wide the mosaic is: it's in the page itself, so it has to stay under a kilobyte. */
const MOSAIC = 32

const root = new URL('..', import.meta.url).pathname
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    alt: { type: 'string' },
    widths: { type: 'string', default: '800,1600,2400' },
    credit: { type: 'string' },
    crop: { type: 'string' },
    photo: { type: 'boolean', default: false },
    folder: { type: 'string', default: 'shots' },
  },
})
const [name, ...inputs] = positionals
if (!name || !inputs.length || !values.alt) {
  console.error('Usage: bun scripts/media.ts <name> --alt "What it shows" <picture> | <flavour>=<picture> ...')
  process.exit(1)
}
if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`${name}: use lowercase letters, numbers and dashes`)

async function run(...cmd: string[]): Promise<string> {
  let child = Bun.spawn(cmd, { stdout: 'pipe', stderr: 'pipe' })
  let [out, err] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text()])
  if ((await child.exited) !== 0) throw new Error(`${cmd[0]} failed: ${err.trim().split('\n').at(-1)}`)
  return out.trim()
}

const pictures = inputs.map((input) => {
  let [, flavour, file] = input.match(/^(mocha|macchiato|frappe|latte)=(.+)$/) ?? [, undefined, input]
  return { flavour: flavour as Flavour | undefined, file: file! }
})
const size = await run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', pictures[0].file)
const crop = values.crop?.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/)?.slice(1).map(Number)
if (values.crop && !crop) throw new Error(`${values.crop}: write the crop as 1600x1000+480+0`)
const [width, height] = crop ?? size.split(',').map(Number)
/** ffmpeg's filter for one size, out of the part we want. */
const scaled = (to: string) => `${crop ? `crop=${crop.join(':')},` : ''}scale=${to}`
const widths = values.widths.split(',').map(Number).filter((w) => w < width)
if (width <= Math.max(...values.widths.split(',').map(Number))) widths.push(width)

const out = join(root, 'public/media', values.folder)
const tmp = join(tmpdir(), `media-${process.pid}`)
mkdirSync(out, { recursive: true })
mkdirSync(tmp, { recursive: true })
mkdirSync(join(root, 'content/media'), { recursive: true })

const mosaics: Media['mosaic'] = {}
const hash = createHash('sha256')
for (let { file } of pictures) hash.update(readFileSync(file))
if (crop) hash.update(crop.join())

try {
  // four encodes at a time: avifenc uses two threads for each
  let jobs: (() => Promise<unknown>)[] = []
  for (let { flavour, file } of pictures) {
    let stem = flavour ? `${name}-${flavour}` : name
    for (let w of widths) {
      jobs.push(async () => {
        let png = join(tmp, `${stem}-${w}.png`)
        await run('ffmpeg', '-v', 'error', '-y', '-i', file, '-vf', scaled(`${w}:-2:flags=lanczos`), png)
        let quality = values.photo ? ['-q', '54', '-y', '420'] : ['-q', w > 1600 ? '54' : '62', '-y', '444']
        await run('avifenc', ...quality, '-s', '4', '-j', '2', png, join(out, `${stem}-${w}.avif`))
        if (w === Math.min(1600, Math.max(...widths))) await run('cwebp', '-quiet', '-q', '78', '-m', '6', '-sharp_yuv', png, '-o', join(out, `${stem}-${w}.webp`))
      })
    }
    // the dark flavours share one
    if (!flavour || flavour === 'mocha' || flavour === 'latte') jobs.push(async () => {
      let png = join(tmp, `${stem}-mosaic.png`)
      let webp = join(tmp, `${stem}-mosaic.webp`)
      await run('ffmpeg', '-v', 'error', '-y', '-i', file, '-vf', scaled(`${MOSAIC}:-1:flags=area`), png)
      await run('cwebp', '-quiet', '-q', '45', '-m', '6', png, '-o', webp)
      mosaics[flavour ?? 'any'] = `data:image/webp;base64,${readFileSync(webp).toString('base64')}`
    })
  }
  await Promise.all(Array.from({ length: 4 }, async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await job() }))

  let flavours = FLAVOURS.filter((f) => pictures.some((p) => p.flavour === f))
  let entry: Media = {
    alt: values.alt,
    width,
    height,
    widths,
    folder: values.folder,
    version: hash.digest('hex').slice(0, 8),
    ...(flavours.length ? { flavours } : {}),
    ...(values.credit ? { credit: values.credit } : {}),
    mosaic: mosaics,
  }
  writeFileSync(join(root, 'content/media', `${name}.json`), `${JSON.stringify(entry, null, 2)}\n`)
  let total = (await run('du', '-ck', ...pictures.flatMap(({ flavour }) => widths.map((w) => join(out, `${flavour ? `${name}-${flavour}` : name}-${w}.avif`))))).split('\n').at(-1)
  console.log(`${name}: ${width}x${height}, ${widths.join(', ')} px wide, ${total?.split('\t')[0]} kB of AVIF in all`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
