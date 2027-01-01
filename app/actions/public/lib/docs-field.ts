// The calm half of the home page's background, for pages you read: a few dots that
// twinkle slowly and keep clear of the words, the warmth under the pointer, the
// ripple of a click, and the level meter while a film plays. It draws only when
// something changes, and at most 30 times a second.

import { onTheme, prefersReducedMotion } from './events.ts'
import { cellSize, createGround } from './ground.ts'
import { readPalette } from './palette.ts'
import { createPen } from './pen.ts'
import { createQuiet, mark } from './quiet.ts'

/** ms between two frames: a little under 1/30 s, so it never waits for a third screen refresh */
const FRAME = 30
/** dots that change within this of each other share a frame, ms */
const TOGETHER = 120

export function createDocsField(signal: AbortSignal) {
  let main = document.querySelector<HTMLElement>('.docs main, main.guide')
  if (!main) return
  let still = prefersReducedMotion()
  let canvas = document.createElement('canvas')
  canvas.className = 'pixel-canvas'
  // under everything, whether or not it has a place of its own in the pile
  canvas.style.zIndex = '-1'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  let ctx = canvas.getContext('2d')!
  let ground = createGround(createPen(), signal, { dots: 0.008, pace: 0.5 })
  let wordsAt = createQuiet(main, signal)
  // the menu and the contents stand still, and scroll on their own: nothing goes behind them
  let sides = [...document.querySelectorAll('.docs-side, .docs-contents')]
  let palette = readPalette()
  let [W, H, C, cols, rows] = [0, 0, 10, 0, 0]
  let last = -1e9
  let asked = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let atOnce = false

  function resize() {
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    C = cellSize()
    W = document.documentElement.clientWidth
    H = window.innerHeight
    cols = Math.ceil(W / C)
    rows = Math.ceil(H / C)
    Object.assign(canvas, { width: W * dpr, height: H * dpr })
    Object.assign(canvas.style, { width: `${W}px`, height: `${H}px` })
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ground.resize(cols, rows, C, C >= 8 ? 2 : 1)
    wake(true)
  }

  function draw(now: number) {
    let words = wordsAt(cols, rows, C)
    mark(words, sides.map((side) => side.getBoundingClientRect()).sort((a, b) => a.top - b.top), cols, rows, C, 0)
    ctx.clearRect(0, 0, W, H)
    ground.draw(ctx, { now, dt: Math.min(now - last, 100), still, palette, bg: palette.bg, hue: palette.sky, words, idle: 0, streak: 0 })
    last = now
  }

  /** Draws the next frame: `soon` even if the last one was just now, for words that moved. */
  function wake(soon = false) {
    atOnce ||= soon
    clearTimeout(timer)
    asked ||= requestAnimationFrame((now) => {
      asked = 0
      if (signal.aborted) return
      if (!atOnce && now - last < FRAME) return wake()
      atOnce = false
      draw(now)
      if (still) return
      let rest = ground.rest(now)
      if (!rest) wake()
      else if (rest < Infinity) timer = setTimeout(wake, rest + TOGETHER)
    })
  }

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(asked)
    clearTimeout(timer)
    canvas.remove()
  })
  window.addEventListener('scroll', () => wake(true), { passive: true, signal })
  window.addEventListener('resize', resize, { signal })
  // something folded open, or a picture came in
  let shape = new ResizeObserver(() => wake(true))
  shape.observe(main)
  signal.addEventListener('abort', () => shape.disconnect())
  onTheme(() => {
    palette = readPalette()
    wake(true)
  }, signal)
  if (!still) {
    document.addEventListener('playing', () => wake(), { capture: true, signal })
    window.addEventListener(
      'pointermove',
      (e) => {
        ground.warm(Math.floor(e.clientX / C), Math.floor(e.clientY / C), Math.max(4, Math.round(56 / C)), 0.3)
        wake()
      },
      { signal },
    )
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.target instanceof Element && e.target.closest('a, button, input, label, summary, video, dialog, [popover]')) return
        ground.ripple(Math.floor(e.clientX / C), Math.floor(e.clientY / C), performance.now())
        wake()
      },
      { signal },
    )
  }
  resize()
}
