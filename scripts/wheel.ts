// The colour wheel's colours, out of the pictures the home page compares:
//
//   bun scripts/wheel.ts
//
// Both stills are made tiny, and every pixel of each is matched to one of a few
// dozen colours they share. Writes app/actions/public/lib/shapes/valley.ts, which
// shapes/wheel.ts sorts round the wheel. Needs ffmpeg.

import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const COLS = 40
const ROWS = 17
/** One printable character each, from CODE on. */
const COLOURS = 64
const CODE = 48

const root = new URL('..', import.meta.url).pathname

type Colour = [number, number, number]

/** Oklab: how far apart two colours are in it is how different they look. */
function lab([r, g, b]: Colour): Colour {
  let [R, G, B] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  let l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  let m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  let s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function pixels(still: string): Colour[] {
  let raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `${root}public/media/stills/${still}-1600.webp`, '-vf', `scale=${COLS}:${ROWS}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
  return Array.from({ length: COLS * ROWS }, (_, i) => [raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]])
}

const stills = [pixels('spring-as-shot'), pixels('spring-graded')]
const all = stills.flat().map((rgb) => ({ rgb, lab: lab(rgb) }))
const apart = (a: Colour, b: Colour) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const mean = (list: Colour[]) => [0, 1, 2].map((k) => list.reduce((sum, c) => sum + c[k], 0) / list.length) as Colour

// start from colours as far from each other as can be, then settle (k-means)
let centres = [all[0].lab]
while (centres.length < COLOURS) centres.push(all.reduce((far, p) => (Math.min(...centres.map((c) => apart(c, p.lab))) > Math.min(...centres.map((c) => apart(c, far.lab))) ? p : far)).lab)
const nearest = (c: Colour) => centres.reduce((best, centre, i) => (apart(centre, c) < apart(centres[best], c) ? i : best), 0)
for (let round = 0; round < 20; round++) {
  let groups = centres.map((): Colour[] => [])
  for (let p of all) groups[nearest(p.lab)].push(p.lab)
  centres = centres.map((c, i) => (groups[i].length ? mean(groups[i]) : c))
}

const members = centres.map((): Colour[] => [])
for (let p of all) members[nearest(p.lab)].push(p.rgb)
// in the order they go round the wheel: from red through gold and green to blue.
// The pinks between blue and red, which neither picture has, are where it starts.
const START = -Math.PI / 9
const shared = centres
  .map((centre, i) => ({ i, rgb: members[i].length ? (mean(members[i]).map(Math.round) as Colour) : null, centre }))
  .filter((c) => c.rgb)
  .map(({ i, rgb, centre: [light, a, b] }) => ({ i, rgb: rgb!, light, strong: Math.hypot(a, b), hue: (Math.atan2(b, a) - START + 2 * Math.PI) % (2 * Math.PI) }))
  .sort((a, b) => a.hue - b.hue)
const place = new Map(shared.map((c, at) => [c.i, at]))
const written = (list: Colour[]) => JSON.stringify(list.map((c) => String.fromCharCode(CODE + place.get(nearest(lab(c)))!)).join(''))

writeFileSync(
  `${root}app/actions/public/lib/shapes/valley.ts`,
  `// Written by scripts/wheel.ts, from the two pictures in #colour. Don't edit it.
import type { RGB } from '../palette.ts'

/** How many pixels across the tiny pictures are. */
export const COLS = ${COLS}
/** The character that stands for the first colour. */
export const CODE = ${CODE}

/** The colours both pictures are made of, in their order round the wheel. */
export const COLOURS: RGB[] = [
${shared.map(({ rgb }) => `  [${rgb.join(', ')}],`).join('\n')}
]
/** How light and how strong each of them is. */
export const LIGHT = [${shared.map((c) => c.light.toFixed(2)).join(', ')}]
export const STRONG = [${shared.map((c) => c.strong.toFixed(3)).join(', ')}]

/** The shot before and after the grade, row by row, a character for each pixel. */
export const AS_SHOT = ${written(stills[0])}
export const GRADED = ${written(stills[1])}
`,
)
console.log(`${shared.length} colours`)
