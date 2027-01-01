// The background's canvas, as large as the window.

/** Fits it to a window of `width` by `height`, to be drawn on in the page's own px. */
export function fit(ctx: CanvasRenderingContext2D, width: number, height: number) {
  let scale = canvasScale(window.devicePixelRatio || 1)
  let { canvas } = ctx
  canvas.width = width * scale
  canvas.height = height * scale
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
}

/**
 * How many of its pixels there are for each px of the page. Everything on it is
 * on whole px, so a sharp screen needs only one: the browser makes them larger as
 * they are (.pixel-canvas), and there's a quarter as much to paint. Between 1 and
 * 2, such as at 125% on Windows, that would make some squares wider than others,
 * so there it has as many as the screen.
 */
export const canvasScale = (dpr: number) => (dpr < 2 ? dpr : 1)
