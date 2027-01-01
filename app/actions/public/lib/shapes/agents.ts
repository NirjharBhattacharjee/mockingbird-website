// Your agent: a small robot's head. It blinks, its eyes follow your pointer,
// and the light on its aerial glows now and then. Press it and it's pleased.
import { type Shape, hop, solidShape } from '../shape-kit.ts'

const EYE_Y = 0.55

export const agents: Shape = {
  build: (size) =>
    solidShape(
      size,
      [
        {
          role: 'blue',
          draw: (ctx, s) => {
            ctx.fillRect(s * 0.47, s * 0.14, s * 0.06, s * 0.16)
            for (let x of [0.03, 0.87]) {
              ctx.beginPath()
              ctx.roundRect(s * x, s * 0.44, s * 0.1, s * 0.25, s * 0.03)
              ctx.fill()
            }
          },
        },
        {
          role: 'peach',
          group: 3,
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.arc(s * 0.5, s * 0.11, s * 0.065, 0, Math.PI * 2)
            ctx.fill()
          },
        },
        {
          role: 'lavender',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.12, s * 0.26, s * 0.76, s * 0.62, s * 0.12)
            ctx.fill()
            // the screen its face is on is a hole
            ctx.globalCompositeOperation = 'destination-out'
            ctx.beginPath()
            ctx.roundRect(s * 0.2, s * 0.37, s * 0.6, s * 0.4, s * 0.07)
            ctx.fill()
            ctx.globalCompositeOperation = 'source-over'
          },
        },
      ],
      [
        ...[0.36, 0.64].map((x, i) => ({
          role: 'sky' as const,
          group: i + 1,
          draw: (ctx: CanvasRenderingContext2D, s: number) => {
            ctx.beginPath()
            ctx.roundRect(s * (x - 0.05), s * (EYE_Y - 0.075), s * 0.1, s * 0.15, s * 0.035)
            ctx.fill()
          },
        })),
        {
          role: 'sky',
          draw: (ctx, s) => {
            ctx.lineWidth = s * 0.028
            ctx.beginPath()
            ctx.arc(s * 0.5, s * 0.63, s * 0.075, Math.PI * 0.15, Math.PI * 0.85)
            ctx.stroke()
          },
        },
      ],
    ),
  pose({ now, pressed, look }) {
    let up = -0.05 * hop(pressed / 450)
    // a blink every four seconds or so, and eyes screwed up with a smile after a press
    let open = pressed < 900 ? 0.3 : 1 - 0.9 * hop((now % 4100) / 180)
    let eye = { dx: look.x * 0.045, dy: up + look.y * 0.035, squash: { at: EYE_Y, by: open } }
    let lit = pressed < 900 ? pressed % 220 < 110 : now % 2600 > 2200
    return [{ dy: up }, eye, eye, { dy: up, role: lit ? 'yellow' : undefined }]
  },
}
