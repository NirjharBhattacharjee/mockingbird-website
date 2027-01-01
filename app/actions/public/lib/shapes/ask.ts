// What to ask: a speech bubble with three dots that bounce in turn, as if the
// answer's being typed. Press it and they hurry.
import { type Shape, hop, solidShape } from '../shape-kit.ts'

const DOTS = [0.29, 0.5, 0.71]
const ROUND = 1500

export const ask: Shape = {
  build: (size) =>
    solidShape(
      size,
      [
        {
          role: 'sky',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.05, s * 0.12, s * 0.9, s * 0.6, s * 0.14)
            ctx.moveTo(s * 0.2, s * 0.66)
            ctx.lineTo(s * 0.17, s * 0.93)
            ctx.lineTo(s * 0.47, s * 0.7)
            ctx.fill()
          },
        },
        {
          role: 'blue',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.09, s * 0.16, s * 0.82, s * 0.52, s * 0.11)
            ctx.moveTo(s * 0.235, s * 0.66)
            ctx.lineTo(s * 0.215, s * 0.855)
            ctx.lineTo(s * 0.42, s * 0.67)
            ctx.fill()
          },
        },
      ],
      DOTS.map((x, i) => ({
        role: 'yellow',
        group: i + 1,
        draw: (ctx, s) => {
          ctx.beginPath()
          ctx.arc(s * x, s * 0.43, s * 0.07, 0, Math.PI * 2)
          ctx.fill()
        },
      })),
    ),
  pose: ({ now, pressed }) => [
    {},
    ...DOTS.map((_, i) => ({
      dy: pressed < 1200 ? -0.13 * hop(((pressed / 400) % 1) * 1.6 - i * 0.3) : -0.07 * hop(((now % ROUND) / ROUND) * 2.6 - i * 0.35),
    })),
  ],
}
