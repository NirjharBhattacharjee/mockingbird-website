// Where the edit of the short looked in each of its shots: the focus, zoom and
// moves of its own project file, and the sum mockingbird's render does with them.

/** Seconds into the shot, the middle of the window across and down (0 to 1 of the picture), and its zoom. */
type Move = [at: number, x: number, y: number, zoom: number]

const BRIDGE: Move[] = [[0, 0.56, 0.5, 1], [1.9, 0.55, 0.5, 1], [2.6, 0.505, 0.5, 1], [3.6, 0.465, 0.5, 1]]

/** Each shot of the short: when it starts, and its window. */
export const SHOTS: { at: number; moves: Move[] }[] = [
  { at: 0, moves: BRIDGE },
  // a look at Celia, laid over the cut
  { at: 4, moves: [[0, 0.362, 0.413, 1.35]] },
  { at: 4.75, moves: [[0, 0.39, 0.45, 1.05]] },
  { at: 7.917, moves: [[0, 0.399, 0.4, 1.3], [2.033, 0.36, 0.4, 1.3]] },
  { at: 10.167, moves: BRIDGE },
  { at: 14.167, moves: [[0, 0.32, 0.4, 1.15]] },
  { at: 15.875, moves: [[0, 0.49, 0.4, 1.2]] },
  { at: 16.625, moves: [[0, 0.335, 0.4, 1.15]] },
  { at: 17.917, moves: [[0, 0.345, 0.38, 1.35]] },
  { at: 19.667, moves: [[0, 0.37, 0.5, 1], [0.79, 0.34, 0.5, 1]] },
  { at: 20.458, moves: [[0, 0.34, 0.5, 1], [0.9, 0.31, 0.5, 1]] },
  // the slowed shot over the ending: from the orange figure to the blue one
  { at: 21.5, moves: [[0, 0.33, 0.5, 1], [0.5, 0.33, 0.5, 1], [0.95, 0.73, 0.5, 1]] },
]

/** The moment of the short's poster, which both wait at. */
export const STILL = 2.33

/** How much of the wide picture's width a 9:16 window as tall as it takes. */
const WIDTH = 9 / 16 / (1920 / 800)

const within = (v: number, most: number) => Math.min(Math.max(v, 0), most)

/** The window `time` seconds into the short, each side from 0 to 1 of the wide picture. */
export function windowAt(time: number) {
  let { at, moves } = SHOTS.findLast((shot) => shot.at <= time + 0.001) ?? SHOTS[0]
  let into = time - at
  let i = moves.findLastIndex(([start]) => start <= into)
  let now = moves[Math.max(i, 0)]
  let next = moves[i + 1] ?? now
  let u = next === now ? 0 : within((into - now[0]) / (next[0] - now[0]), 1)
  let eased = u * u * (3 - 2 * u)
  let [, x, y, zoom] = now.map((from, k) => from + (next[k] - from) * eased)
  let [width, height] = [WIDTH / zoom, 1 / zoom]
  return { left: within(x - width / 2, 1 - width), top: within(y - height / 2, 1 - height), width, height }
}

/** The same, as what a stylesheet takes. */
export const windowStyle = (time: number): Record<string, string> =>
  Object.fromEntries(Object.entries(windowAt(time)).map(([side, part]) => [side, `${(part * 100).toFixed(2)}%`]))
