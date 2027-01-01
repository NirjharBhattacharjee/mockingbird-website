// Questions: a question mark whose dot hops now and then, and higher when you
// press it.
import { type Shape, hop, rasterize, glyph, extrude } from '../shape-kit.ts'

export const questions: Shape = {
  build(size) {
    let face = rasterize(size, [{ role: 'blue', draw: (ctx, s) => glyph(ctx, '?', s / 2, s * 0.52, s * 0.9, 800) }])
    // the dot is what's under the gap
    let rows = new Set(face.map((c) => c.y))
    let gap = Math.max(...rows)
    while (rows.has(gap)) gap--
    return extrude(
      face.map((c) => (c.y > gap ? { ...c, role: 'yellow', group: 1 } : c)),
      Math.max(4, Math.round(size * 0.12)),
    )
  },
  pose({ now, pressed }) {
    let high = hop(pressed / 600)
    return [{ dy: -0.05 * hop((pressed - 250) / 400) }, { dy: pressed < 700 ? -0.1 * high : -0.035 * hop((now % 2400) / 420) - 0.015 * hop(((now % 2400) - 420) / 240) }]
  },
}
