// The layer the shapes, the wordmark and the bird are drawn on: thousands of
// small squares a frame, all on whole pixels. They're written straight into an
// image, one number per pixel, which costs far less than a canvas path with a
// rectangle for each. Only the part that changed is copied to the canvas.

// an image's bytes are red, green, blue, alpha: backwards in a number
export const solid = (r: number, g: number, b: number) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0

interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}
const nothing = (): Box => ({ x0: Infinity, y0: Infinity, x1: 0, y1: 0 })
const isEmpty = (b: Box) => b.x1 <= b.x0 || b.y1 <= b.y0

export function createInk() {
  let W = 0
  let H = 0
  let pixels = new Uint32Array(0)
  /** what's been drawn on since the last clear, and what the canvas still shows from before it */
  let drawn = nothing()
  let shown = nothing()
  // squares in front of the shape's middle, kept for after those behind it, so
  // a shape with depth never shows through itself: color, x, y, size
  let front: number[] = []

  function rect(color: number, x: number, y: number, size: number) {
    let x0 = Math.max(0, Math.round(x))
    let y0 = Math.max(0, Math.round(y))
    let x1 = Math.min(W, Math.round(x) + size)
    let y1 = Math.min(H, Math.round(y) + size)
    if (x1 <= x0 || y1 <= y0) return
    for (let row = y0 * W; row < y1 * W; row += W) for (let i = row + x0; i < row + x1; i++) pixels[i] = color
    if (x0 < drawn.x0) drawn.x0 = x0
    if (y0 < drawn.y0) drawn.y0 = y0
    if (x1 > drawn.x1) drawn.x1 = x1
    if (y1 > drawn.y1) drawn.y1 = y1
  }

  return {
    /** The image itself, for the canvas to copy from. */
    get pixels() {
      return pixels
    },
    resize(width: number, height: number) {
      W = width
      H = height
      pixels = new Uint32Array(W * H)
      drawn = nothing()
      shown = nothing()
    },
    rect,
    /** Draws it at the next `settle`, over everything drawn before that. */
    rectInFront(color: number, x: number, y: number, size: number) {
      front.push(color, x, y, size)
    },
    settle() {
      for (let i = 0; i < front.length; i += 4) rect(front[i], front[i + 1], front[i + 2], front[i + 3])
      front.length = 0
    },
    clear() {
      // whole rows: one long fill is far quicker than one for each
      if (!isEmpty(drawn)) pixels.fill(0, drawn.y0 * W, drawn.y1 * W)
      shown = drawn
      drawn = nothing()
    },
    /** The part of the canvas that's out of date, or null if there's none. */
    changed() {
      let x = Math.min(drawn.x0, shown.x0)
      let y = Math.min(drawn.y0, shown.y0)
      let box = { x0: x, y0: y, x1: Math.max(drawn.x1, shown.x1), y1: Math.max(drawn.y1, shown.y1) }
      return isEmpty(box) ? null : { x, y, w: box.x1 - x, h: box.y1 - y }
    },
    /** Whether there's nothing on it. */
    get blank() {
      return isEmpty(drawn)
    },
  }
}
