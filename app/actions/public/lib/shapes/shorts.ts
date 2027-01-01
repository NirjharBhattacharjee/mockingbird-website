// Shorts: a phone with an upright film on it. The captions light up word by
// word, and a press plays them fast.
import { type Shape, hop, solidShape } from '../shape-kit.ts'

/** each word: from the left, how wide, and its line's height */
const WORDS = [[0.345, 0.12, 0.655], [0.49, 0.165, 0.655], [0.395, 0.21, 0.735]] as const
const WORD_MS = 620

export const shorts: Shape = {
  build: (size) =>
    solidShape(
      size,
      [
        {
          role: 'mauve',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.25, s * 0.02, s * 0.5, s * 0.96, s * 0.07)
            ctx.fill()
          },
        },
        { role: 'blue', draw: (ctx, s) => ctx.fillRect(s * 0.3, s * 0.1, s * 0.4, s * 0.77) },
        // whoever is talking, in the middle of the frame
        {
          role: 'teal',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.34, s * 0.52, s * 0.32, s * 0.5, s * 0.12)
            ctx.fill()
            ctx.clearRect(0, s * 0.87, s, s)
          },
        },
        {
          role: 'peach',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.arc(s * 0.5, s * 0.37, s * 0.115, 0, Math.PI * 2)
            ctx.fill()
          },
        },
      ],
      [
        { role: 'crest', draw: (ctx, s) => ctx.fillRect(s * 0.44, s * 0.91, s * 0.12, s * 0.025) },
        ...WORDS.map(([x, w, y], i) => ({
          role: 'crest' as const,
          group: i + 1,
          draw: (ctx: CanvasRenderingContext2D, s: number) => ctx.fillRect(s * x, s * y, s * w, s * 0.05),
        })),
      ],
    ),
  pose({ now, pressed }) {
    let fast = pressed < 1350
    let word = Math.floor(fast ? pressed / 150 : now / WORD_MS) % WORDS.length
    return [{}, ...WORDS.map((_, i) => (i === word ? { role: 'yellow' as const, dy: -0.012 * hop(fast ? (pressed / 150) % 1 : 0) } : {}))]
  },
}
