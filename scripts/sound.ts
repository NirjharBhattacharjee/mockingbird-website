// Turns a sound, or a video's sound, into what a docs page plays: a small AAC file.
//
//   bun scripts/sound.ts music-evening evening.wav
//   bun scripts/sound.ts fire-before --credit sintel --mono --kbps 64 fire.mp4
//
// Writes public/media/sounds/<name>.m4a, its .levels for the level meter, and content/sounds/<name>.json. Needs ffmpeg.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

import { writeSoundLevels } from './levels.ts'

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: { credit: { type: 'string' }, mono: { type: 'boolean', default: false }, kbps: { type: 'string', default: '112' } },
})
const [name, input] = positionals
if (!name || !input) {
  console.error('Usage: bun scripts/sound.ts <name> [--credit <film>] [--mono] [--kbps 112] <sound or video>')
  process.exit(1)
}
if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`${name}: use lowercase letters, numbers and dashes`)

const root = new URL('..', import.meta.url).pathname
const folders = { file: join(root, 'public/media/sounds'), about: join(root, 'content/sounds') }
for (let folder of Object.values(folders)) mkdirSync(folder, { recursive: true })
const file = join(folders.file, `${name}.m4a`)
const quiet = ['-v', 'error']
execFileSync('ffmpeg', [...quiet, '-y', '-i', input, '-vn', '-map_metadata', '-1', ...(values.mono ? ['-ac', '1'] : []), '-c:a', 'aac', '-b:a', `${values.kbps}k`, '-movflags', '+faststart', file], { stdio: 'inherit' })
const seconds = Number(execFileSync('ffprobe', [...quiet, '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }))
const about = { seconds: Math.round(seconds * 10) / 10, credit: values.credit, version: createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8) }
writeFileSync(join(folders.about, `${name}.json`), `${JSON.stringify(about, null, 2)}\n`)
writeSoundLevels(name)
console.log(`${name}: ${about.seconds} s, ${Math.round(statSync(file).size / 1000)} kB`)
