// Graphics: a pair of curly braces, and what the code between them moves: a
// ball that bounces from one to the other, with its last few frames behind it.
// Press it and it goes round faster.
import { type Layer, type Shape, glyph, solidShape } from '../shape-kit.ts'

const BALLS = 4
const ROUND = 3600

/** where the ball is, from the middle, at `t` of its way there and back */
function ball(t: number) {
  let there = 1 - Math.abs((((t % 1) + 1) % 1) * 2 - 1)
  return { dx: (there - 0.5) * 0.32, dy: 0.16 - 0.36 * Math.abs(Math.sin(there * 2 * Math.PI)) }
}

export const motion: Shape = {
  build(size) {
    let braces = ['{', '}'].map((brace, i): Layer => ({ role: 'red', draw: (ctx, s) => glyph(ctx, brace, s * (i ? 0.82 : 0.18), s / 2, s * 0.84, 800) }))
    // each on its own, as they start in the same place; the oldest first, so
    // the ball is over its trail
    let balls = Array.from({ length: BALLS }, (_, i) => BALLS - 1 - i).flatMap((age) =>
      solidShape(size, [], [
        {
          role: age ? 'peach' : 'yellow',
          group: age + 1,
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.arc(s * 0.5, s * 0.5, s * [0.08, 0.055, 0.04, 0.028][age], 0, Math.PI * 2)
            ctx.fill()
          },
        },
      ]),
    )
    return [...solidShape(size, braces), ...balls]
  },
  pose({ now, pressed }) {
    // an extra lap in the second after a press
    let t = now / ROUND + 0.09 + (pressed < 1000 ? 1 - (1 - pressed / 1000) ** 2 : 0)
    return [{}, ...Array.from({ length: BALLS }, (_, age) => ball(t - age * 0.035))]
  },
}
