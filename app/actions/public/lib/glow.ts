// The neon glow under the shapes: the layer they're on, drawn small and blurred.

/** How much smaller than the page it is. */
const SMALL = 4
const BLUR = 'blur(3px)'

export function createGlow() {
  let canvases = [document.createElement('canvas')]
  // Safari has no filters on a canvas. Shrunk twice more and stretched back
  // again, it's about as soft.
  let filters = 'filter' in canvases[0].getContext('2d')!
  if (!filters) canvases.push(document.createElement('canvas'), document.createElement('canvas'))
  let layers = canvases.map((canvas) => ({ canvas, ctx: canvas.getContext('2d')! }))

  function resize(width: number, height: number) {
    layers.forEach(({ canvas, ctx }, i) => {
      // a new size forgets the rest
      canvas.width = Math.ceil(width / SMALL / 2 ** i)
      canvas.height = Math.ceil(height / SMALL / 2 ** i)
      ctx.globalCompositeOperation = 'copy'
      if (filters) ctx.filter = BLUR
    })
  }

  /** The glow of `source`, to stretch over the page. */
  function draw(source: HTMLCanvasElement) {
    let onto = (i: number, from: HTMLCanvasElement) => layers[i].ctx.drawImage(from, 0, 0, layers[i].canvas.width, layers[i].canvas.height)
    onto(0, source)
    for (let i = 1; i < layers.length; i++) onto(i, canvases[i - 1])
    for (let i = layers.length - 2; i >= 0; i--) onto(i, canvases[i + 1])
    return canvases[0]
  }

  return { resize, draw }
}
