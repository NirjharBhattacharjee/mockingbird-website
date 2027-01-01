// Turns a finished video into what the site serves: AV1, H.264 for browsers
// without it, a poster, and captions.
//
//   bun scripts/film.ts sintel --title "The Sintel trailer" --alt "What happens in it" \
//     --credit sintel --poster 23.5 --captions sintel.srt --project project.json Sintel.mp4
//
//   --poster 23.5        the moment its still is taken from, in seconds
//   --credit sintel      whose film it shows, by its id in app/credits.ts
//   --captions a.srt     what's said, from a real transcript (SRT)
//   --drawn              the video has its captions drawn in: ours go to the top, and start off
//   --project p.json     its mockingbird project, for where the cuts are
//   --loop               silent, for a film that plays by itself inside a section
//   --copy-of sintel     a light, silent copy of another film, for the app's window to play by
//                        itself: its title, words and credit are that one's, and so is the poster
//   --width 1280         how wide to make it (720 for a vertical one)
//   --av1 48 --h264 26   quality: lower is better and heavier
//
// Writes public/media/films/<name>.{av1.mp4,h264.mp4,vtt,levels} and content/films/<name>.json,
// and the poster as the picture <name>-poster. Needs ffmpeg with libsvtav1, and what
// scripts/media.ts needs.

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

import type { Film } from '../app/films.ts'
import { cutsOf, toVtt } from './film-parts.ts'
import { versionOf, writeLevels } from './levels.ts'

const root = new URL('..', import.meta.url).pathname
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    title: { type: 'string' },
    alt: { type: 'string' },
    credit: { type: 'string' },
    poster: { type: 'string' },
    captions: { type: 'string' },
    drawn: { type: 'boolean', default: false },
    project: { type: 'string' },
    loop: { type: 'boolean', default: false },
    'copy-of': { type: 'string' },
    width: { type: 'string' },
    av1: { type: 'string', default: '48' },
    h264: { type: 'string', default: '26' },
  },
})
const [name, video] = positionals
const copyOf = values['copy-of']
const first = copyOf ? (JSON.parse(readFileSync(new URL(`../content/films/${copyOf}.json`, import.meta.url), 'utf8')) as Film) : undefined
const { title = first?.title, alt = first?.alt, credit = first?.credit, poster } = values
const loop = values.loop || Boolean(copyOf)
if (!name || !video || !title || !alt || !credit || !(poster || copyOf)) {
  console.error('Usage: bun scripts/film.ts <name> --title "..." --alt "..." --credit <film> --poster <seconds> <video>')
  process.exit(1)
}
if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`${name}: use lowercase letters, numbers and dashes`)

const run = (cmd: string, ...args: string[]) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
const probe = (file: string) => {
  let { streams, format } = JSON.parse(run('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,level:format=duration', '-of', 'json', file))
  return { ...(streams[0] as { width: number; height: number; level: number }), seconds: Number(format.duration) }
}

const source = probe(video)
const width = Number(values.width ?? (source.height > source.width ? 720 : 1280))
const out = join(root, 'public/media/films')
mkdirSync(out, { recursive: true })
mkdirSync(join(root, 'content/films'), { recursive: true })

const files = { av1: join(out, `${name}.av1.mp4`), h264: join(out, `${name}.h264.mp4`) }
const encode = (to: string, ...codec: string[]) =>
  run(
    'ffmpeg', '-v', 'error', '-y', '-i', video, '-map', '0:v:0', ...(loop ? [] : ['-map', '0:a:0', '-c:a', 'aac', '-b:a', '128k', '-ac', '2']),
    '-vf', `scale=${width}:-2:flags=lanczos`, ...codec, '-g', '96',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    // no title, no dates, no paths; the index up front, so it plays before it's all here
    '-map_metadata', '-1', '-map_chapters', '-1', '-movflags', '+faststart', to,
  )
// Ten bits keep dark scenes free of bands, even on an eight bit screen. A film's grain
// costs more than the rest of it together, so it's taken off and drawn again as it plays.
encode(files.av1, '-c:v', 'libsvtav1', '-preset', '4', '-crf', values.av1, '-pix_fmt', 'yuv420p10le', '-svtav1-params', 'tune=0:enable-variance-boost=1:film-grain=8:film-grain-denoise=1')
encode(files.h264, '-c:v', 'libx264', '-preset', 'veryslow', '-crf', values.h264, '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-x264-params', 'aq-mode=3:ref=5')

const vtt = join(out, `${name}.vtt`)
if (values.captions) writeFileSync(vtt, toVtt(readFileSync(values.captions, 'utf8'), values.drawn))
else rmSync(vtt, { force: true })
if (!loop) writeLevels(name)

const still = join(tmpdir(), `${name}-${process.pid}.png`)
if (poster) try {
  run('ffmpeg', '-v', 'error', '-y', '-ss', poster, '-i', video, '-frames:v', '1', still)
  let widths = source.height > source.width ? '400,720' : '640,1280'
  console.log(run('bun', join(root, 'scripts/media.ts'), `${name}-poster`, '--alt', alt, '--credit', credit, '--photo', '--folder', 'films', '--widths', widths, still))
} finally {
  rmSync(still, { force: true })
}

const made = { av1: probe(files.av1), h264: probe(files.h264) }
const two = (n: number) => String(n).padStart(2, '0')
const entry = {
  ...(loop ? { loop } : {}),
  ...(copyOf ? { copyOf } : {}),
  title,
  alt,
  width: made.av1.width,
  height: made.av1.height,
  seconds: Math.round(source.seconds * 100) / 100,
  // what a browser needs to know whether it can play each, before it asks for one
  codecs: {
    av1: `av01.0.${two(made.av1.level)}M.10`,
    h264: `avc1.6400${made.h264.level.toString(16)}`,
  },
  ...(values.project ? { cuts: cutsOf(JSON.parse(readFileSync(values.project, 'utf8'))) } : {}),
  ...(values.captions ? { captions: values.drawn ? 'drawn' : 'track' } : {}),
  credit,
  version: versionOf(name),
}
writeFileSync(join(root, 'content/films', `${name}.json`), `${JSON.stringify(entry, null, 2)}\n`)
const weight = (file: string) => `${Math.round(statSync(file).size / 1024)} kB`
console.log(`${name}: ${entry.width}x${entry.height}, ${entry.seconds} s, ${weight(files.av1)} in AV1, ${weight(files.h264)} in H.264`)
