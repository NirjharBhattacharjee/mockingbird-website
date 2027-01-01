// By hand: a pointer has hold of a clip's edge on the timeline, and pulls it
// longer. Press it and the clip is pulled all the way.
import { type Shape, solidShape } from '../shape-kit.ts'

/** the clip's edge at its shortest, and how far it's pulled */
const EDGE = 0.52
const PULL = 0.24
const ROUND = 5200

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
/** out, hold, back, hold */
const pulled = (t: number) => (t < 0.3 ? ease(t / 0.3) : t < 0.5 ? 1 : t < 0.8 ? 1 - ease((t - 0.5) / 0.3) : 0)

export const hands: Shape = {
  build: (size) =>
    solidShape(
      size,
      [
        // the clips on the tracks above and below
        { role: 'mauve', draw: (ctx, s) => (ctx.fillRect(s * 0.03, s * 0.16, s * 0.3, s * 0.13), ctx.fillRect(s * 0.36, s * 0.16, s * 0.44, s * 0.13)) },
        { role: 'teal', draw: (ctx, s) => ctx.fillRect(s * 0.03, s * 0.68, s * 0.9, s * 0.13) },
        { role: 'lavender', group: 1, draw: (ctx, s) => ctx.fillRect(s * 0.03, s * 0.34, s * (EDGE + PULL - 0.03), s * 0.29) },
      ],
      [
        // its pictures
        {
          role: 'blue',
          group: 1,
          draw: (ctx, s) => {
            for (let i = 0; i < 5; i++) ctx.fillRect(s * (0.06 + i * 0.14), s * 0.39, s * 0.11, s * 0.19)
          },
        },
        {
          role: 'yellow',
          group: 2,
          draw: (ctx, s) => ctx.fillRect(s * (EDGE - 0.01), s * 0.32, s * 0.045, s * 0.33),
        },
        {
          role: 'peach',
          group: 2,
          draw: (ctx, s) => {
            // an arrow pointer, its tip on the edge
            ctx.beginPath()
            for (let [x, y] of [[0, 0], [0, 1.3], [0.3, 1.03], [0.52, 1.5], [0.76, 1.39], [0.54, 0.93], [0.94, 0.93]]) ctx.lineTo(s * (EDGE + 0.05 + x * 0.3), s * (0.47 + y * 0.3))
            ctx.fill()
          },
        },
      ],
    ),
  pose({ now, pressed }) {
    let out = PULL * (pressed < 1600 ? pulled(Math.min(0.79, pressed / 2000)) : pulled((now % ROUND) / ROUND))
    return [{}, { until: EDGE + out }, { dx: out }]
  },
}
