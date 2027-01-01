// Flavours: they're four coffees, so a cup of the one you're on. Steam winds
// up from it, and a press blows more of it up.
import { type Shape, rasterize, solidShape } from '../shape-kit.ts'

/** the steam moves in bands, each a step behind the one under it */
const BANDS = 14
const STEAM = { top: 0.03, bottom: 0.37 }

export const flavours: Shape = {
  build(size) {
    let cup = solidShape(
      size,
      [
        {
          role: 'lavender',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.06, s * 0.89, s * 0.78, s * 0.06, s * 0.03)
            ctx.fill()
          },
        },
        {
          role: 'coffee',
          draw: (ctx, s) => {
            ctx.lineWidth = s * 0.065
            ctx.beginPath()
            ctx.arc(s * 0.74, s * 0.59, s * 0.115, -Math.PI * 0.6, Math.PI * 0.6)
            ctx.stroke()
            ctx.beginPath()
            ctx.roundRect(s * 0.14, s * 0.42, s * 0.6, s * 0.46, [s * 0.02, s * 0.02, s * 0.2, s * 0.2])
            ctx.fill()
          },
        },
      ],
      [
        // milk along the rim, and a heart on the side
        {
          role: 'rosewater',
          draw: (ctx, s) => {
            ctx.fillRect(s * 0.14, s * 0.42, s * 0.6, s * 0.045)
          },
        },
      ],
    )
    let steam = rasterize(size, [
      {
        role: 'lavender',
        draw: (ctx, s) => {
          for (let [x, top] of [[0.29, 0.13], [0.44, 0.03], [0.59, 0.13]]) ctx.fillRect(s * x - s * 0.02, s * top, s * 0.04, s * (STEAM.bottom - top))
        },
      },
    ]).map((c) => {
      let up = (STEAM.bottom - c.y / size) / (STEAM.bottom - STEAM.top)
      return { ...c, group: 1 + Math.min(BANDS - 1, Math.max(0, Math.floor(up * BANDS))), fade: up > 0.75 ? 2 : up > 0.45 ? 1 : undefined }
    })
    return [...cup, ...steam]
  },
  pose({ now, pressed }) {
    let puff = pressed < 1400 ? Math.sin((Math.PI * pressed) / 1400) : 0
    return [
      {},
      ...Array.from({ length: BANDS }, (_, band) => {
        let up = band / BANDS
        return { dx: Math.sin(band * 0.75 - now / 520) * (0.014 + 0.012 * up) * (1 + puff * 1.6), dy: -0.07 * puff * up }
      }),
    ]
  },
}
