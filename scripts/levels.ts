// Works out how loud a film's low, middle and high notes are all the way
// through, for the level meter behind the page to play along with.
//
//   bun scripts/levels.ts                  every film with sound, and every sound
//   bun scripts/levels.ts sintel-trailer   just that one
//
// Writes public/media/films/<name>.levels, which app/actions/public/lib/levels.ts
// reads, and the film's new version. A sound's go beside it in the same way.
// scripts/film.ts and scripts/sound.ts do the same for what they make. Needs ffmpeg.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

/** How many bands, from LOW to HIGH Hz, each as wide to the ear as the next. */
const BANDS = 16
const LOW = 40
const HIGH = 12_000
/** How many times a second. */
const STEPS = 15
const RATE = 48_000
/** Samples in one look at the sound: enough to tell two low notes apart. */
const SIZE = 4096
/** From the quietest level that shows to full, dB. */
const RANGE = 48

const root = new URL('..', import.meta.url).pathname
const films = join(root, 'public/media/films')
const sounds = join(root, 'public/media/sounds')

/** A Fourier transform in place, for a power of two samples. */
function fft(re: Float64Array, im: Float64Array) {
  let n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) [re[i], re[j], im[i], im[j]] = [re[j], re[i], im[j], im[i]]
  }
  for (let size = 2; size <= n; size *= 2) {
    let half = size / 2
    for (let k = 0; k < half; k++) {
      let angle = (-2 * Math.PI * k) / size
      let cos = Math.cos(angle)
      let sin = Math.sin(angle)
      for (let a = k; a < n; a += size) {
        let b = a + half
        let x = re[b] * cos - im[b] * sin
        let y = re[b] * sin + im[b] * cos
        re[b] = re[a] - x
        im[b] = im[a] - y
        re[a] += x
        im[a] += y
      }
    }
  }
}

/**
 * The levels of a sound (one channel, 48 kHz): how many bands, how many steps a
 * second, then a byte for each band of each step, low notes first. High notes
 * carry less than low ones, so each band is raised half the way to the loudest
 * one: you see them, and still see which are louder.
 */
export function levelsOf(sound: Float32Array): Uint8Array {
  let steps = Math.ceil((sound.length / RATE) * STEPS)
  let loud = new Float64Array(steps * BANDS)
  let edges = Array.from({ length: BANDS + 1 }, (_, i) => Math.round((LOW * (HIGH / LOW) ** (i / BANDS) * SIZE) / RATE))
  for (let step = 0; step < steps; step++) {
    let re = new Float64Array(SIZE)
    let im = new Float64Array(SIZE)
    let from = Math.round((step * RATE) / STEPS) - SIZE / 2
    for (let i = 0; i < SIZE; i++) re[i] = (sound[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE))
    fft(re, im)
    for (let band = 0; band < BANDS; band++) {
      let power = 0
      for (let bin = edges[band]; bin < Math.max(edges[band + 1], edges[band] + 1); bin++) power += re[bin] ** 2 + im[bin] ** 2
      loud[step * BANDS + band] = 10 * Math.log10(power / SIZE ** 2 + 1e-12)
    }
  }
  // the loudest a band gets, but for a stray click
  let tops = Array.from({ length: BANDS }, (_, band) => {
    let all = Array.from({ length: steps }, (_, step) => loud[step * BANDS + band]).sort((a, b) => a - b)
    return all[Math.floor((steps - 1) * 0.99)]
  })
  let top = Math.max(...tops)
  let out = new Uint8Array(2 + loud.length)
  out.set([BANDS, STEPS])
  loud.forEach((db, i) => {
    // silence stays silence
    let full = Math.max((top + tops[i % BANDS]) / 2, -70)
    out[2 + i] = Math.round(255 * Math.min(1, Math.max(0, 1 + (db - full) / RANGE)))
  })
  return out
}

/** Writes a film's levels, from its own sound. */
export const writeLevels = (name: string) => write(join(films, `${name}.h264.mp4`), join(films, `${name}.levels`))

/** Writes the levels of a sound. */
export const writeSoundLevels = (name: string) => write(join(sounds, `${name}.m4a`), join(sounds, `${name}.levels`))

function write(from: string, to: string) {
  let raw = execFileSync('ffmpeg', ['-v', 'error', '-i', from, '-vn', '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 2 ** 30 })
  let levels = levelsOf(new Float32Array(new Uint8Array(raw).buffer))
  writeFileSync(to, levels)
  console.log(`${basename(to)}: ${(levels.length / 1000).toFixed(1)} kB`)
}

/** Changes when any of a film's files does. */
export function versionOf(name: string): string {
  let hash = createHash('sha256')
  for (let type of ['av1.mp4', 'h264.mp4', 'vtt', 'levels']) {
    let file = join(films, `${name}.${type}`)
    if (existsSync(file)) hash.update(readFileSync(file))
  }
  return hash.digest('hex').slice(0, 8)
}

if (import.meta.main) {
  let about = (name: string) => join(root, 'content/films', `${name}.json`)
  let names = process.argv.slice(2)
  let its = (folder: string) => readdirSync(join(root, folder)).map((file) => file.replace('.json', '')).filter((name) => !names.length || names.includes(name))
  for (let name of its('content/sounds')) writeSoundLevels(name)
  for (let name of its('content/films')) {
    let film = JSON.parse(readFileSync(about(name), 'utf8'))
    if (film.loop) continue
    writeLevels(name)
    writeFileSync(about(name), `${JSON.stringify({ ...film, version: versionOf(name) }, null, 2)}\n`)
  }
}
