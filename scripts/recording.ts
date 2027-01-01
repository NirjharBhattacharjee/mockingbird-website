// Turns a recording of the editor into what the site plays: somebody using one
// of its tabs, wide for a computer and cropped close for a phone, dark and light.
//
//   bun scripts/recording.ts basic --alt "What happens in it" --credit sintel <folder>
//
//   --steps 0,5.2,8.9   where each of its steps starts, in seconds
//   --av1 50 --h264 30  quality: lower is better and heavier
//
// The folder holds <name>-mocha.mov, <name>-latte.mov and the same two again
// ending in -phone.mov, which are the real app, filmed a picture at a time.
// Writes public/media/hands/ and content/recordings/<name>.json, and the last
// moment of each as the pictures hand-<name> and hand-<name>-phone. Needs
// ffmpeg with libsvtav1, and what scripts/media.ts needs.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

import { type Recording, recordingFile, RECORDED, SHAPES } from '../app/recordings.ts'

const root = new URL('..', import.meta.url).pathname
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    alt: { type: 'string' },
    credit: { type: 'string' },
    steps: { type: 'string', default: '0' },
    av1: { type: 'string', default: '50' },
    h264: { type: 'string', default: '30' },
  },
})
const [name, from] = positionals
if (!name || !from || !values.alt || !values.credit) {
  console.error('Usage: bun scripts/recording.ts <name> --alt "..." --credit <film> [--steps 0,5.2] <folder>')
  process.exit(1)
}

const run = (cmd: string, ...args: string[]) => execFileSync(cmd, args, { encoding: 'utf8', env: { ...process.env, SVT_LOG: '1' }, stdio: ['ignore', 'pipe', 'inherit'] }).trim()
const out = join(root, 'public')
mkdirSync(join(out, 'media/hands'), { recursive: true })
mkdirSync(join(root, 'content/recordings'), { recursive: true })

const hash = createHash('sha256')
const entry = { alt: values.alt, credit: values.credit, steps: values.steps.split(',').map(Number) } as Recording
const stills: string[] = []
try {
  for (let shape of SHAPES) {
    let posters = RECORDED.map((flavour) => {
      let source = join(from, `${name}-${flavour}${shape === 'phone' ? '-phone' : ''}.mov`)
      for (let [codec, ...how] of [
        ['av1', '-c:v', 'libsvtav1', '-preset', '4', '-crf', values.av1, '-pix_fmt', 'yuv420p10le', '-svtav1-params', 'tune=0'],
        ['h264', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', values.h264, '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-x264-params', 'aq-mode=3:ref=4'],
      ] as const) {
        let file = join(out, recordingFile(name, shape, flavour, codec))
        // a whole picture every three seconds, so going to a step is quick
        run('ffmpeg', '-v', 'error', '-y', '-i', source, '-an', ...how, '-g', '90', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-map_metadata', '-1', '-movflags', '+faststart', file)
        hash.update(readFileSync(file))
        console.log(`${file.slice(out.length)}: ${Math.round(statSync(file).size / 1024)} kB`)
      }
      let still = join(tmpdir(), `${name}-${shape}-${flavour}-${process.pid}.png`)
      stills.push(still)
      run('ffmpeg', '-v', 'error', '-y', '-sseof', '-0.1', '-i', source, '-frames:v', '1', still)
      return `${flavour}=${still}`
    })
    console.log(run('bun', join(root, 'scripts/media.ts'), `hand-${name}${shape === 'phone' ? '-phone' : ''}`, '--alt', values.alt, '--credit', values.credit, '--folder', 'hands', '--widths', shape === 'phone' ? '800' : '1000,1600', ...posters))
  }
  let source = join(from, `${name}-mocha.mov`)
  entry.seconds = Number(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source))
  entry.version = hash.digest('hex').slice(0, 8)
  writeFileSync(join(root, 'content/recordings', `${name}.json`), `${JSON.stringify(entry, null, 2)}\n`)
} finally {
  for (let still of stills) rmSync(still, { force: true })
}
