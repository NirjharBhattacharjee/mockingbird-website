// The pixel field: one fixed canvas behind the whole home page, on a grid of
// square cells.
//
// - Background dots twinkle, and keep clear of the page's words (quiet.ts). The
//   bottom edge is a level meter that idles in the hero, and plays along with
//   a film that's playing (meter.ts).
// - The pointer lights nearby cells, a click sends out a square ripple.
// - In the hero, a pool of pixels spells the "mockingbird" wordmark. It
//   cycles color while idle, glitches when you hover it, and pixels shy away
//   from the pointer. Scroll down and the same pixels pour into the app's
//   window (landing.ts), then fly off and re-form into each scene's shape
//   (the transition element), and back again.
// - The pixel bird dives into that window when the wordmark lets go under it,
//   and comes up in the nav as the home link. Back at the top it climbs out.
//
// Rendering: the background goes straight onto the canvas. Shapes, the
// wordmark and the bird go onto their own layer, which is also drawn small and
// blurred underneath them as a neon glow (added light in the dark flavors, a
// tinted shadow in Latte). The background's pixels are batched by color, one
// fill per color; the shapes' are written straight into an image (ink.ts).
// Shapes are dense (cells about 0.6 of the grid), turn in 3D with perspective
// (sizes snap to whole pixels, brightness drops in steps with depth), and a
// shared wave field ripples them under the pointer.

import { createAmbient } from './ambient.ts'
import { currentSceneIndex, onTheme, prefersReducedMotion, scenes } from './events.ts'
import { type Palette, type RGB, type Role, bands, hex, mix, readPalette, rgb } from './palette.ts'
import { FLAP, LIFT, type BirdCell, divePose, flapFrame, turnBird } from './bird.ts'
import { BACK_FRAMES, NOTE, createFlight } from './flight.ts'
import { createInk, solid } from './ink.ts'
import { createLanding } from './landing.ts'
import { createMeter } from './meter.ts'
import { FONT_ROWS, layout, measure } from './pixel-font.ts'
import { createQuiet } from './quiet.ts'
import { AT_REST, type Cell, type Life, type Part } from './shape-kit.ts'
import { AMBIENT, type Ambient, MOTION, type Motion, RING, SHAPES, SOLID, SWAY, buildShape, loadShapeFonts, outline, sampleLogo } from './shapes.ts'

const WORD = 'mockingbird'
const WORD_COLS = measure(WORD)
const MORPH_MS = 900
/** how far through the hero (0-1) you scroll before the wordmark lets go: as
 *  its letters reach the nav, with the bird's wings folded for the dive */
const WORD_UNTIL = 0.3
/** the nav's height, px */
const NAV = 96
/** the wordmark cycles through the bird's own colors, ordered so neighbors blend */
const ACCENTS = ['sky', 'teal', 'blue', 'lavender', 'mauve'] as const
const ACCENT_MS = 2600

interface FieldOptions {
  birdSrc?: string
  signal: AbortSignal
}

interface Formation {
  cells: (Cell & { letter?: number })[]
  size: { w: number; h: number }
  /** px per cell: the wordmark has its own, larger cells, shapes smaller ones */
  cell: number
  /** px between neighboring pixels */
  gap: number
  anchor: HTMLElement
  motion?: Motion
  /** what its parts are doing (shapes/), for the shapes that have any */
  pose?: (life: Life) => Part[]
  /** current turn around the vertical axis, radians */
  angle: number
  /** current turn of the ring cells around the middle, radians */
  orbit: number
  /** the section's world: its hue and how its ambient pixels move */
  hue?: RGB
  ambient?: Ambient
}

/** how far toward the background each depth step pulls a pixel's color */
const DEPTH = [0, 0.16, 0.32, 0.48]
/** the film's meter, quiet to loud: how much of the section's color */
const METER = [0.13, 0.18, 0.24, 0.3, 0.37, 0.45]
/** how many cells a cut's ring goes before it's gone, and how long that takes */
const PULSE = 9
const PULSE_MS = 600
// how many steps a shape dims in as the text panel covers it (to 40%)
const DIM_STEPS = 7

interface Particle {
  /** where it was last drawn, px */
  x: number
  y: number
  /** where its current flight started */
  sx: number
  sy: number
  /** its color at the start of the flight, and as last drawn */
  from: RGB
  color: RGB
  delay: number
  /** sideways swing during a flight, px */
  curl: number
  /** offset from the pointer pushing it away, px */
  px: number
  py: number
  /** a spare pixel the current shape doesn't use */
  spare: boolean
  /** drawn size in px at the start of the flight, and as last drawn */
  fromSize: number
  size: number
}

/** A background dot, on the grid. */
interface Star {
  x: number
  y: number
  bright: boolean
  /** how fast it twinkles, if it does, and where in its twinkle it starts */
  rate: number
  phase: number
}

interface Glitch {
  until: number
  mode: 'dither' | 'shift'
  dx: number
  row: number
}

// Stable per-cell noise in [0, 1).
function hash(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const clamp = (t: number, max: number) => Math.min(max, Math.max(-max, t))
/** an angle folded into -π..π, for turning the short way round */
const wrap = (a: number) => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Grid cell size in px, chosen so the wordmark fits the viewport. */
function cellSize(): number {
  let vw = Math.min(window.innerWidth, 1280)
  return Math.max(4, Math.min(10, Math.floor((vw - 40) / (WORD_COLS + 4))))
}

/**
 * The wordmark's own cell size: it fills the page's column (.page), so it's the
 * first thing you see, while the background grid stays fine. Same formula
 * as --wpx in public/theme-init.js.
 */
function wordCellSize(): number {
  // room for a scrollbar where there may be one
  let margins = window.innerWidth > 800 ? 48 : 32
  return Math.max(3, Math.floor(Math.min(window.innerWidth - margins, 1320) / WORD_COLS))
}

export function createPixelField({ birdSrc, signal }: FieldOptions) {
  let reduced = prefersReducedMotion()
  let root = document.documentElement

  let canvas = document.createElement('canvas')
  canvas.className = 'pixel-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  signal.addEventListener('abort', () => canvas.remove())
  let ctx = canvas.getContext('2d')!
  // the shape layer, and its small blurred copy (the glow)
  let fg = document.createElement('canvas')
  let fx = fg.getContext('2d')!
  let ink = createInk()
  let sheet: ImageData | null = null
  let glow = document.createElement('canvas')
  let gx = glow.getContext('2d')!
  let glowOn = true
  // 1 normally; drops to 0.6 (bigger, fewer pixels) if frames run slow
  let density = 1
  let slowFrames = 0
  let frameMs = 16
  let lastFrame = 0

  let hero = document.getElementById('top')
  let wordSlot = document.getElementById('wordmark-slot')
  let birdSlot = document.getElementById('bird-slot')
  let home = document.getElementById('home-slot')
  let sceneList = scenes()

  let W = 0
  let H = 0
  let C = 10
  let WC = 10
  let gap = 2
  let cols = 0
  let rows = 0
  let palette: Palette = readPalette()
  let logo: HTMLImageElement | null = null
  let bird: ReturnType<typeof sampleLogo> | null = null
  // the flap: one set of cells per frame, and the Latte ring around each
  let birdFrames: BirdCell<Role>[][] = []
  let birdRings: { x: number; y: number }[][] = []
  let flutterAt = -1e9
  let birdBox: { x: number; y: number; w: number; h: number } | null = null
  let feathers: { x: number; y: number; vx: number; vy: number; life: number; role: Role }[] = []
  // dive frames by wing angle and pitch (5 degree steps), and the last
  // progress seen, to know when the bird hits the next section
  // the current world's background tint (eases between worlds) and its
  // ambient pixels
  let tint: RGB | null = null
  let ambient = createAmbient()
  let meter = createMeter(signal)
  let meterHue: RGB | null = null
  let stars: Star[] = []
  /** each cell's place in the meter's dither */
  let cellNoise = new Float32Array(0)
  let diveFrames = new Map<string, BirdCell<Role>[]>()
  let lastP = 0
  // how far through its dive the bird is: it follows your scroll on the perch,
  // and its own clock once it has let go
  let birdP = 0
  // when a tab of the ring was picked, and where each stage is on screen
  let pickedAt = -1e9
  let stageAt: { x: number; y: number; r: number }[] = []
  // the lock's shackle: how far it's open (a share of the lock's height)
  // until it snaps shut at shutAt
  let shackleOpen = 0
  let shutAt = -1e9
  let clicked = true
  /** when the shape on the screen was last pressed */
  let pressedAt = -Infinity

  let formations = new Map<string, Formation>()
  let particles: Particle[] = []
  let active = ''
  let morphAt = 0
  // where the middle of the shape was when it was last drawn, px down the screen
  let drawnAt = 0
  // the stage of the ring its tabs point at, if the section has them (the
  // first starts checked)
  let highlight = document.querySelector('#tools input[name="tools"]') ? 1 : 0
  let pointer: { x: number; y: number } | null = null

  // the cells with words over them
  let main = document.querySelector('main')
  let wordsAt = main && createQuiet(main, signal)
  let words: Uint8Array | null = null

  let heat = new Float32Array(0)
  // the wave field: two height buffers, stepped with a damped wave equation
  let wave = new Float32Array(0)
  let wavePrev = new Float32Array(0)
  // the cells the road or heart covers, each row filled from its leftmost
  // to its rightmost pixel: their waves bounce off its edge
  let inside = new Uint8Array(0)
  let spanL = new Int32Array(0)
  let spanR = new Int32Array(0)
  let bounded = false
  // how far down the road you've come, in dash lengths
  let roadAt = 0
  let ripples: { x: number; y: number; at: number }[] = []
  /** the last cut's ring: the film's frame, how far the page was scrolled, and when */
  let pulse = { box: new DOMRect(), scroll: 0, at: -1e9 }
  let glitches = new Map<number, Glitch>()
  let bootAt = 0
  let lastHover = 0
  let nextAutoGlitch = 0
  let running = false
  let drawQueued = false

  // the app's window in the hero, which the wordmark pours into (not with
  // reduced motion: the window just shows the finished edit)
  let windowBox = document.getElementById('app')
  let landing = !reduced && windowBox && wordSlot ? createLanding(windowBox, layout(WORD), WORD_COLS, wordAt, signal) : null
  // what's in the air flies over the page, on a canvas of its own
  let air = document.createElement('canvas')
  air.className = 'pixel-air'
  air.setAttribute('aria-hidden', 'true')
  let ax = air.getContext('2d')!
  signal.addEventListener('abort', () => air.remove())

  // ---------- layout ----------

  function heroProgress() {
    if (!hero || !wordSlot) return 1
    // the scroll that brings the letters' tops right under the nav
    let reach = Math.max(1, wordSlot.getBoundingClientRect().top + scrollY + 3 * WC - NAV)
    return clamp01((scrollY / reach) * WORD_UNTIL)
  }

  /** The wordmark's top left corner on the screen, and its cells' size. */
  function wordAt() {
    let f = formations.get('top')!
    return { ...origin(f), cell: f.cell }
  }

  function buildFormations() {
    formations.clear()
    if (wordSlot) {
      let cells = layout(WORD).map((c) => ({ x: c.x, y: c.y, letter: c.letter, group: c.band, role: 'sky' as const }))
      formations.set('top', { cells, size: { w: WORD_COLS, h: FONT_ROWS }, cell: WC, gap: 0, anchor: wordSlot, angle: 0, orbit: 0 })
    }
    // the window itself is a picture: here it's only a box that pixels go into
    // and come out of
    if (landing && windowBox) {
      let { width, height } = windowBox.getBoundingClientRect()
      let cell = width / WORD_COLS
      formations.set('app', { cells: [], size: { w: WORD_COLS, h: height / cell }, cell, gap: 0, anchor: windowBox, angle: 0, orbit: 0 })
    }
    for (let scene of sceneList) {
      let stage = scene.querySelector<HTMLElement>('[data-stage]')
      let shape = scene.dataset.shape
      if (!stage || !shape) continue
      let r = stage.getBoundingClientRect()
      // dense: cells about 0.45 of the grid, so a shape has thousands of pixels
      let cell = Math.max(3, Math.round((C * 0.45) / density))
      // it fills the box beside its heading; the road is a landscape that runs
      // on past the bottom of the screen
      let room = shape === 'road' ? Math.min(r.width * 0.88, r.height * 1.05) : Math.min(r.width, r.height) * 0.96
      let size = Math.max(8, Math.floor(room / cell))
      let cells = buildShape(shape, size, logo)
      // shuffle, so a morph sends pixels criss-crossing like a flock
      // (what lies on its front comes last, so it's drawn over the rest)
      cells.sort((a, b) => Number(a.top ?? false) - Number(b.top ?? false) || (a.top ? 0 : hash(a.x, a.y, 11) - hash(b.x, b.y, 11)))
      let hue = getComputedStyle(scene).getPropertyValue('--hue').trim()
      formations.set(scene.id, {
        cells,
        size: { w: size, h: size },
        cell,
        gap: cell >= 5 ? 1 : 0,
        anchor: stage,
        motion: MOTION[shape] ?? (SHAPES[shape] ? SOLID : SWAY),
        pose: SHAPES[shape]?.pose,
        angle: 0,
        orbit: 0,
        hue: hue.startsWith('#') ? hex(hue) : undefined,
        ambient: AMBIENT[shape],
      })
    }
    let need = Math.max(0, ...[...formations.values()].map((f) => f.cells.length))
    while (particles.length < need) {
      let i = particles.length
      particles.push({ x: -C, y: -C, sx: -C, sy: -C, from: palette.bg, color: palette.bg, delay: 0, curl: (hash(i, 1, 2) - 0.5) * 160, px: 0, py: 0, spare: true, fromSize: C, size: C })
    }
  }

  function origin(f: Formation) {
    let r = f.anchor.getBoundingClientRect()
    return { x: Math.round(r.left + (r.width - f.size.w * f.cell) / 2), y: Math.round(r.top + (r.height - f.size.h * f.cell) / 2) }
  }

  function resize() {
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    C = cellSize()
    WC = wordCellSize()
    root.style.setProperty('--wpx', `${WC}px`)
    gap = C >= 8 ? 2 : 1
    root.style.setProperty('--px', `${C}px`)
    W = root.clientWidth
    H = window.innerHeight
    cols = Math.ceil(W / C)
    rows = Math.ceil(H / C)
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // one pixel per CSS pixel: everything on it is on whole ones
    fg.width = W
    fg.height = H
    ink.resize(W, H)
    sheet = new ImageData(new Uint8ClampedArray(ink.pixels.buffer), W, H)
    glow.width = Math.ceil(W / 4)
    glow.height = Math.ceil(H / 4)
    gx.filter = 'blur(3px)'
    stars = []
    cellNoise = new Float32Array(cols * rows)
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        let r = (cellNoise[y * cols + x] = hash(x, y))
        if (r >= 0.018) continue
        stars.push({ x, y, bright: hash(x, y, 2) > 0.92, rate: hash(x, y, 3) < 0.25 ? 0.4 + hash(x, y, 4) : 0, phase: r * 40 })
      }
    }
    heat = new Float32Array(cols * rows)
    wave = new Float32Array(cols * rows)
    wavePrev = new Float32Array(cols * rows)
    inside = new Uint8Array(cols * rows)
    spanL = new Int32Array(rows)
    spanR = new Int32Array(rows)
    Object.assign(air, { width: W, height: H })
    if (landing?.moving) touchDown()
    buildFormations()
    requestDraw()
  }

  // ---------- morphing ----------

  /** Which formation the pixels should be in right now. */
  function wanted(p: number) {
    let i = currentSceneIndex(sceneList)
    // a little slack on the way back, so it doesn't flicker on the edge
    if (i === 0 && landing) return p >= WORD_UNTIL - (active === 'top' && landing.place === 'word' ? 0 : 0.04) ? 'app' : 'top'
    return sceneList[i]?.id ?? 'top'
  }

  // ---------- the landing ----------

  /** Ends a flight between the word and the window where it was going. */
  function touchDown() {
    landing!.rest(landing!.place)
    air.remove()
    active = landing!.place === 'window' ? 'app' : 'top'
  }

  /** Moves the pixels between the word and the window, toward `key`. */
  function land(key: string, now: number, dt: number) {
    if (!landing) return
    let to = key === 'app' ? ('window' as const) : ('word' as const)
    if (!landing.moving && landing.place !== to) {
      if (!landing.go(to)) return
      document.body.append(air)
      // the word's cells are where they belong: the landing says which are there
      active = 'top'
      morphAt = -1e9
    }
    if (!landing.moving) return
    ax.clearRect(0, 0, W, H)
    let wb = wordBands(now)
    let hot = formations.get('top')!.cells.map((c) => wb[c.letter ?? 0][c.group ?? 0])
    // changed your mind halfway: hurry it along
    landing.step(landing.place === to ? dt : dt * 3, hot, (color, x, y, size) => paint(css(color), x, y, size))
    flush(ax)
    if (!landing.moving) touchDown()
  }

  function morphTo(key: string, now: number) {
    // spare pixels set off from somewhere inside the shape they leave
    let old = formations.get(active)
    let next = formations.get(key)
    let o = old && origin(old)
    let fromWindow = active === 'app'
    // it may have scrolled on since its pixels were last drawn
    let box = old?.anchor.getBoundingClientRect()
    let moved = box && !fromWindow ? box.top + box.height / 2 - drawnAt : 0
    particles.forEach((pt, i) => {
      pt.y += moved
      if ((pt.spare || fromWindow) && old && o) {
        pt.x = o.x + hash(i, 3) * old.size.w * old.cell
        pt.y = o.y + hash(i, 4) * old.size.h * old.cell
        // out of the window they come in the picture's own colors
        if (fromWindow) pt.color = landing?.color(hash(i, 3), hash(i, 4)) ?? pt.color
      }
      pt.sx = pt.x
      pt.sy = pt.y
      // one that wasn't in the old shape grows from nothing, in its new color:
      // it has no color of its own, and thousands of them make a dark square
      let c = next?.cells[i]
      let fresh = pt.spare && !fromWindow && c
      pt.from = fresh ? palette[c!.role] : pt.color
      pt.fromSize = fresh ? 0 : pt.size
      pt.delay = reduced ? 0 : hash(i, 7) * 280
    })
    active = key
    morphAt = now
    pressedAt = -Infinity
    // arriving at the lock: the shackle hangs open, then drops shut once
    // the pixels have settled
    if (key === 'local') {
      shackleOpen = 0.07
      shutAt = now + MORPH_MS + 400
      clicked = false
    }
  }

  // The wordmark's first appearance: pixels stream in from the upper right.
  function intro(now: number) {
    let f = formations.get('top')
    active = 'top'
    morphAt = now
    if (!f) return
    let o = origin(f)
    particles.forEach((pt, i) => {
      let c = f.cells[i]
      if (!c) return
      pt.sx = o.x + (c.x + 20 + hash(c.x, c.y, 6) * 40) * f.cell
      pt.sy = o.y + (c.y - 8 - hash(c.x, c.y, 1) * 30) * f.cell
      pt.fromSize = f.cell
      pt.from = palette.bg
      pt.delay = 250 + c.x * 12 + hash(c.x, c.y, 5) * 200
    })
  }

  // ---------- interaction ----------

  function warm(cx: number, cy: number, radius: number, strength: number) {
    for (let y = cy - radius; y <= cy + radius; y++) {
      for (let x = cx - radius; x <= cx + radius; x++) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue
        let d = Math.hypot(x - cx, y - cy) / radius
        if (d > 1 || Math.random() > (1 - d) * strength) continue
        let i = y * cols + x
        heat[i] = Math.max(heat[i], 0.55 + 0.45 * (1 - d))
      }
    }
  }

  // A click on the bird: a burst of fast wingbeats, a hop, a flash along the
  // wings, and a few feathers drifting down.
  function flutter(now: number) {
    flutterAt = now
    let b = birdBox
    if (!b || !bird) return
    for (let i = 0; i < 4; i++) {
      feathers.push({
        x: b.x + b.w * (0.2 + Math.random() * 0.4),
        y: b.y + b.h * (0.15 + Math.random() * 0.2),
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.4 + Math.random() * 0.6,
        life: 70 + Math.random() * 30,
        role: Math.random() < 0.5 ? 'mauve' : 'sky',
      })
    }
  }

  /** Drops `strength` into the wave field around a grid cell. */
  function splash(x: number, y: number, strength: number) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        let gx = x + dx
        let gy = y + dy
        if (gx > 0 && gy > 0 && gx < cols - 1 && gy < rows - 1) wave[gy * cols + gx] += strength * (dx || dy ? 0.5 : 1)
      }
    }
  }

  // One step of the damped wave equation over the grid.
  function stepWave() {
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        let i = y * cols + x
        wavePrev[i] = ((wave[i - 1] + wave[i + 1] + wave[i - cols] + wave[i + cols]) / 2 - wavePrev[i]) * 0.94
        if (bounded && !inside[i]) wavePrev[i] = 0
      }
    }
    ;[wave, wavePrev] = [wavePrev, wave]
  }

  function startGlitch(now: number, strong = false) {
    for (let k = 0; k < (strong ? 3 : 1); k++) {
      glitches.set(Math.floor(Math.random() * WORD.length), {
        until: now + 90 + Math.random() * 120,
        mode: Math.random() < 0.5 ? 'dither' : 'shift',
        dx: Math.random() < 0.5 ? -1 : 1,
        row: 3 + Math.floor(Math.random() * 7),
      })
    }
  }

  function overWord(x: number, y: number) {
    let f = formations.get('top')
    if (active !== 'top' || !f || landing?.moving) return false
    let o = origin(f)
    return x >= o.x && y >= o.y && x < o.x + f.size.w * f.cell && y < o.y + f.size.h * f.cell
  }

  /** Whether (x, y) is within a shape's square. */
  function hits(f: Formation, x: number, y: number) {
    let r = f.anchor.getBoundingClientRect()
    let reach = (f.size.w * f.cell) / 2
    return Math.abs(x - (r.left + r.width / 2)) < reach && Math.abs(y - (r.top + r.height / 2)) < reach
  }

  if (!reduced) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer = { x: e.clientX, y: e.clientY }
        let now = performance.now()
        if (overWord(e.clientX, e.clientY)) {
          if (now - lastHover > 70) {
            startGlitch(now)
            lastHover = now
          }
          return
        }
        let cx = Math.floor(e.clientX / C)
        let cy = Math.floor(e.clientY / C)
        warm(cx, cy, Math.max(4, Math.round(56 / C)), 0.6)
        splash(cx, cy, 0.5)
      },
      { signal },
    )
    document.addEventListener(
      'pointerout',
      (e) => {
        if (!e.relatedTarget) pointer = null
      },
      { signal },
    )
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.target instanceof Element && e.target.closest('a, button, input, label, .panel')) return
        let now = performance.now()
        let x = Math.floor(e.clientX / C)
        let y = Math.floor(e.clientY / C)
        ripples.push({ x, y, at: now }, { x, y, at: now + 140 })
        splash(x, y, 3)
        let b = birdBox
        if (b && e.clientX >= b.x && e.clientX < b.x + b.w && e.clientY >= b.y && e.clientY < b.y + b.h) flutter(now)
        // pressing the lock lifts the shackle and snaps it shut again
        let lock = formations.get('local')
        if (active === 'local' && lock && now > shutAt && hits(lock, e.clientX, e.clientY)) {
          shackleOpen = 0.035
          shutAt = now + 140
          clicked = false
        }
        let shape = formations.get(active)
        if (shape?.pose && hits(shape, e.clientX, e.clientY)) pressedAt = now
        if (overWord(e.clientX, e.clientY)) startGlitch(now, true)
      },
      { signal },
    )
  }

  // Touching a stage of the ring picks its tab. That's an interaction, not an
  // animation, so it works with reduced motion too.
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (active !== 'tools') return
      if (e.target instanceof Element && e.target.closest('a, button, input, label, .panel')) return
      let hit = stageAt.findIndex((st) => Math.hypot(e.clientX - st.x, e.clientY - st.y) < st.r)
      if (hit >= 0) document.querySelectorAll<HTMLInputElement>('#tools input[name="tools"]')[hit]?.click()
    },
    { signal },
  )

  // The tools' tabs light up their stage of the ring.
  document.addEventListener(
    'change',
    (e) => {
      let input = e.target as HTMLInputElement
      if (input.name !== 'tools') return
      highlight = Number(input.value) + 1
      pickedAt = performance.now()
      requestDraw()
    },
    { signal },
  )

  // The last scene's flight (flight.ts). With reduced motion the canvas only
  // animates while you're flying.
  let flight = createFlight((on) => {
    if (!reduced) return
    running = on
    if (on) requestAnimationFrame(frame)
    else requestDraw()
  }, signal)

  // ---------- drawing ----------

  // The background's pixels are batched by color, one path and one fill for
  // each, and the colors' strings are kept.
  let strings = new Map<number, string>()
  const pack = (c: RGB) => (c[0] << 16) | (c[1] << 8) | c[2]
  function css(c: RGB) {
    let k = pack(c)
    let str = strings.get(k)
    if (!str) {
      if (strings.size > 4096) strings.clear()
      strings.set(k, (str = rgb(c)))
    }
    return str
  }
  /** `c` pushed back `depth` steps, and dimmed `dim` of DIM_STEPS steps as the text panel covers it, as ink. */
  function shade(c: RGB, depth: number, dim: number) {
    let t = 1 - (1 - DEPTH[depth]) * (1 - 0.6 * (dim / DIM_STEPS))
    let { bg } = palette
    return solid(Math.round(c[0] + (bg[0] - c[0]) * t), Math.round(c[1] + (bg[1] - c[1]) * t), Math.round(c[2] + (bg[2] - c[2]) * t))
  }
  let batch = new Map<string, number[]>()
  function paint(color: string, x: number, y: number, size: number, height = size) {
    let b = batch.get(color)
    if (!b) batch.set(color, (b = []))
    // whole pixels, so edges stay crisp (no antialiasing)
    b.push(Math.round(x), Math.round(y), size, height)
  }
  function flush(pen: CanvasRenderingContext2D) {
    for (let [color, b] of batch) {
      if (!b.length) continue
      pen.fillStyle = color
      pen.beginPath()
      for (let i = 0; i < b.length; i += 4) pen.rect(b[i], b[i + 1], b[i + 2], b[i + 3])
      pen.fill()
      b.length = 0
    }
    // colors from flights long past
    if (batch.size > 512) batch.clear()
  }

  function square(x: number, y: number, color: string) {
    paint(color, x * C, y * C, C - gap)
  }

  /** Whether there are words over this point of the screen. */
  const underWords = (x: number, y: number) =>
    words !== null && x >= 0 && y >= 0 && x < W && y < H && words[Math.floor(y / C) * cols + Math.floor(x / C)] === 1

  // Each section's world: the background takes a faint tint of its hue, and
  // pixels drift across it in their own way (ambient.ts).
  function drawWorld(now: number) {
    let f = formations.get(active)
    let goal = f?.hue ? mix(palette.bg, f.hue, palette.light ? 0.1 : 0.07) : palette.bg
    tint = !tint || reduced ? goal : mix(tint, goal, 0.06)
    ctx.fillStyle = css(tint)
    ctx.fillRect(0, 0, W, H)
    let kind = f?.ambient
    if (!kind || !f?.hue || reduced) return
    let r = f.anchor.getBoundingClientRect()
    let cx = r.left + r.width / 2
    let cy = r.top + r.height / 2
    // they fade in with the section
    let color = css(mix(tint, mix(f.hue, palette.bg, 0.4), clamp01((now - morphAt) / MORPH_MS)))
    ambient(kind, { W, H, cell: C, cx, cy, pointer, words: underWords }, now, (x, y, w, h) => paint(color, x, y, w, h))
  }

  function drawBackground(now: number, dt: number, p: number, dive: number) {
    let t = reduced ? 0 : now / 1000
    let dim = rgb(palette.dim)
    let mid = rgb(palette.mid)
    let lit = rgb(palette.lit)
    let crest = rgb(palette.crest)
    let show = 1 - clamp01(p * 1.6)
    // while the bird drops, the stars stretch into vertical streaks
    let streak = reduced ? 0 : Math.max(0, Math.sin((Math.PI * (dive - 0.3)) / 0.35)) * (dive > 0.3 && dive < 0.65 ? 1 : 0)

    let { heights, loud, on } = meter.step(reduced ? 0 : now, dt, cols, rows, C, show)
    // a film's meter takes the section's color, and is brighter where it's louder
    let hue = formations.get(active)?.hue ?? palette.sky
    meterHue = meterHue ? mix(meterHue, hue, 0.1) : hue
    let ramp = on ? METER.map((share) => css(mix(tint ?? palette.bg, meterHue!, share))) : []

    for (let star of stars) {
      let { x, y, bright, rate, phase } = star
      if (rows - y <= heights[x] + 1 && heights[x] > 0.5) continue
      if (rate && !reduced && Math.sin(t * rate + phase) <= -0.3) continue
      if (words?.[y * cols + x]) continue
      let color = bright ? mid : dim
      if (streak) paint(color, x * C, y * C, C - gap, (C - gap) * (1 + streak * 3))
      else square(x, y, color)
    }
    for (let x = 0; x < cols; x++) {
      let mh = heights[x]
      if (mh <= 0.5) continue
      for (let depth = 1; depth <= mh + 1 && depth <= rows; depth++) {
        let y = rows - depth
        // thick at the bottom, thinning out toward the top
        let q = 1 - (depth - 1) / Math.max(mh, 1)
        if (words?.[y * cols + x] || cellNoise[y * cols + x] >= (on ? 0.1 + 0.7 * q : 0.18 + 0.78 * q)) continue
        square(x, y, on ? ramp[Math.round(loud[x] * (0.4 + 0.6 * q) * (METER.length - 1))] : q > 0.75 ? mid : dim)
      }
    }

    if (reduced) return flush(ctx)
    // ripples: expanding square rings, dithered
    for (let rp of ripples) {
      let radius = Math.floor((now - rp.at) / 38)
      if (radius < 0) continue
      for (let y = rp.y - radius; y <= rp.y + radius; y++) {
        for (let x = rp.x - radius; x <= rp.x + radius; x++) {
          if (Math.max(Math.abs(x - rp.x), Math.abs(y - rp.y)) !== radius) continue
          if (x < 0 || y < 0 || x >= cols || y >= rows || (x + y) % 2) continue
          heat[y * cols + x] = Math.max(heat[y * cols + x], 0.95 - radius * 0.035)
        }
      }
    }
    // a cut in the film that's playing: a thin ring sets off from its edges, over
    // the top and down both sides (its caption is under it), thinning out as it
    // goes. Cuts that come faster than it fades share one, so it never flickers.
    let cut = meter.cut()
    if (cut && now - pulse.at > PULSE_MS) pulse = { box: cut, scroll: scrollY, at: now }
    if (now - pulse.at < PULSE_MS) {
      let { box, scroll, at } = pulse
      let gone = (now - at) / PULSE_MS
      let out = Math.floor(gone * PULSE) + 1
      let left = Math.floor(box.left / C) - out
      let right = Math.ceil(box.right / C) - 1 + out
      let top = Math.floor((box.top + scroll - scrollY) / C) - out
      let bottom = Math.floor((box.bottom + scroll - scrollY) / C)
      let color = css(mix(tint ?? palette.bg, meterHue, 0.6 * (1 - gone)))
      let dot = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= cols || y >= rows) return
        let i = y * cols + x
        if (!words?.[i] && cellNoise[i] < 0.9 - 0.6 * gone) square(x, y, color)
      }
      for (let x = left; x <= right; x++) dot(x, top)
      for (let y = top + 1; y < bottom; y++) {
        dot(left, y)
        dot(right, y)
      }
    }
    ripples = ripples.filter((rp) => now - rp.at < 38 * 22)

    for (let i = 0; i < heat.length; i++) {
      let h = heat[i]
      if (h < 0.1) continue
      square(i % cols, Math.floor(i / cols), h > 0.85 ? crest : h > 0.6 ? lit : h > 0.35 ? mid : dim)
      heat[i] = h * 0.93
    }
    flush(ctx)
  }

  /** The shape's turn around its vertical axis this frame. */
  function turn(f: Formation, now: number, dt: number, half: number, cx: number, cy: number) {
    let m = f.motion
    if (reduced || !m) return 0
    let held =
      m.holdOnTouch && pointer && Math.abs(pointer.x - cx) < half * f.cell && Math.abs(pointer.y - cy) < (f.size.h / 2) * f.cell
    let goal = held
      ? Math.round(f.angle / (2 * Math.PI)) * 2 * Math.PI
      : m.spin
        ? f.angle + m.spin * (dt / 1000)
        : (m.sway ?? 0) * Math.sin(now / 1400)
    f.angle += (goal - f.angle) * (m.spin && !held ? 1 : 0.08)
    return f.angle
  }

  /**
   * Each letter's band colors right now. The accent cycles while idle, and
   * each new color passes through the word left to right, like a voice.
   */
  function wordBands(now: number) {
    if (reduced) return Array.from(WORD, () => bands(palette, palette.sky))
    let phase = now / ACCENT_MS
    let i = Math.floor(phase)
    let a = palette[ACCENTS[i % ACCENTS.length]]
    let b = palette[ACCENTS[(i + 1) % ACCENTS.length]]
    // the pass takes the last quarter of each cycle: letters start 0.012
    // apart and take 0.125 each, so the last one (0.87) lands by 0.995
    return Array.from(WORD, (_, letter) => bands(palette, mix(a, b, clamp01((phase - i - 0.75 - letter * 0.012) * 8))))
  }

  function drawParticles(now: number, dt: number) {
    let f = formations.get(active)
    if (!f) return
    let r = f.anchor.getBoundingClientRect()
    let cx = r.left + r.width / 2
    let cy = r.top + r.height / 2
    let isWord = active === 'top'
    let settled = now - morphAt > MORPH_MS + 280
    // scrolled right off the screen: nothing to draw
    let reach = f.size.h * f.cell * 0.75 + 100
    if (settled && !isWord && (cy < -reach || cy > H + reach)) {
      stageAt = []
      return
    }
    drawnAt = cy
    let wb = isWord ? wordBands(now) : null
    let cell = f.cell
    let target = cell - f.gap
    let half = f.size.w / 2
    let a = turn(f, now, dt, half, cx, cy)
    let cos = Math.cos(a)
    let sin = Math.sin(a)
    let tilt = f.motion?.tilt ?? 0
    let tc = Math.cos(tilt)
    let ts = Math.sin(tilt)
    // perspective distance, in cells
    let lens = f.size.w * 2.2
    // the ring: orbits on its own; a picked tab swings its stage to the
    // front (angle π/2, nearest you) the short way round and holds it 4s.
    // With reduced motion the picked stage just sits in front.
    let orbit = f.motion?.orbit
    let front = Math.PI / 2 - ((Math.max(highlight, 1) - 1) * Math.PI) / 2
    if (orbit && reduced) f.orbit = front
    else if (orbit) {
      if (now - pickedAt < 4000) f.orbit += wrap(front - f.orbit) * 0.08
      else f.orbit += orbit * (dt / 1000)
    }
    let pulse = (now / 1000) * 1.2
    // the shackle falls shut in 90ms (whole cells), and lands with a click:
    // a jolt through the wave field and a yellow ring
    let since = now - shutAt
    let lift = reduced || active !== 'local' ? 0 : since < 0 ? shackleOpen : since < 90 ? shackleOpen * (1 - (since / 90) ** 2) : 0
    lift = Math.round(lift * f.size.h)
    if (active === 'local' && !reduced && since >= 90 && !clicked) {
      clicked = true
      splash(Math.floor(cx / C), Math.floor(cy / C), 4)
    }
    // the road's dashes run toward you as you scroll (and drift on their
    // own); the heart beats once a second, a cell bigger on the beat
    let road = active === 'fly'
    roadAt += dt / (flight.on ? 300 : 2500)
    let drive = reduced && !flight.on ? 0 : scrollY / 240 + roadAt
    let beat = !reduced && active === 'involved' && now % 1000 < 140 ? 1 / half : 0
    bounded = road || active === 'involved'
    spanL.fill(cols)
    spanR.fill(-1)
    if (orbit) {
      stageAt = [0, 1, 2, 3].map((i) => {
        let ra = (i * Math.PI) / 2 + f.orbit
        let r0 = f.size.w * RING
        let zz = Math.sin(ra) * r0 * tc
        let k0 = lens / (lens - zz)
        // the hit circle grows with the stage; the one behind the bird has none
        let r = Math.sin(ra) < -0.5 ? 0 : f.size.w * 0.12 * k0 * cell
        return { x: cx + Math.cos(ra) * r0 * k0 * cell, y: cy - Math.sin(ra) * r0 * ts * k0 * cell, r }
      })
    }
    let push = 6 * C
    // the shape dims as the scene's text panel rises over it, and the pixels
    // right behind the panel dim a little sooner, so the text stays readable
    // (not while flying: the panel is hidden then)
    let panel = flight.on ? undefined : f.anchor.parentElement?.querySelector('.panel')?.getBoundingClientRect()
    let cover = panel ? Math.round(DIM_STEPS * clamp01((r.height * 0.85 - panel.top) / (r.height * 0.6))) : 0
    for (let [letter, g] of glitches) if (g.until < now) glitches.delete(letter)

    let look = pointer ? { x: clamp((pointer.x - cx) / (half * cell * 2), 1), y: clamp((pointer.y - cy) / (half * cell * 2), 1) } : AT_REST.look
    let parts = f.pose?.(reduced ? AT_REST : { now, pressed: now - pressedAt, look })

    let flying = isWord && landing?.moving
    let box = active === 'app' ? origin(f) : null

    particles.forEach((pt, i) => {
      let c = f.cells[i]
      if (flying && c && !landing!.holds(i)) return
      if (!c && pt.spare && settled) return
      let k = reduced ? 1 : easeOut(clamp01((now - morphAt - pt.delay) / MORPH_MS))
      let tx = pt.sx
      let ty = pt.sy
      let scale = 1
      let depth = 0
      let z = 0
      let part = c && parts?.[c.group]
      if (c) {
        // turn the cell around the shape's vertical axis, lean it, project
        let u = (c.x - half) * (1 + beat)
        let v = (c.y - f.size.h / 2) * (1 + beat) - (c.group === 1 ? lift : 0)
        let z0 = c.z ?? 0
        if (part) {
          if (part.squash) v = (part.squash.at - 0.5) * f.size.h + (v - (part.squash.at - 0.5) * f.size.h) * part.squash.by
          u += (part.dx ?? 0) * f.size.w
          v += (part.dy ?? 0) * f.size.h
        }
        let x1 = u * cos + z0 * sin
        let z1 = -u * sin + z0 * cos
        if (c.ring) {
          // orbiting cells sit on the ring and always face you
          let ra = c.ring.angle + f.orbit
          x1 = c.ring.radius * Math.cos(ra) + u
          z1 = c.ring.radius * Math.sin(ra)
        }
        let y2 = v * tc - z1 * ts
        z = v * ts + z1 * tc
        scale = lens / (lens - z)
        tx = cx + x1 * scale * cell
        ty = cy + y2 * scale * cell
        depth = Math.max(c.fade ?? 0, z < -half * 0.45 ? 3 : z < -half * 0.25 ? 2 : z < -half * 0.08 ? 1 : 0)
      } else if (box) {
        // back into the window: it's in front of this canvas, so they slip behind it
        tx = box.x + hash(i, 5) * f.size.w * cell
        ty = box.y + hash(i, 6) * f.size.h * cell
      }
      let goal: RGB = palette.bg
      let dim = cover
      if (c) {
        goal = wb && c.letter !== undefined ? wb[c.letter][c.group] : palette[part?.role ?? c.role]
        if (highlight && c.group && orbit && c.group !== highlight) dim = DIM_STEPS
        if (!reduced && k === 1 && hash(c.x, c.y, Math.floor(now / 500)) > 0.985) goal = palette.crest
        // a pulse runs round the orbit, see → cut → draw → grade, and each
        // stage flares as it passes
        if (c.ring && !reduced) {
          let d = Math.abs(wrap(c.ring.angle - pulse))
          if (!c.group && d < 0.18) goal = palette.crest
          else if (c.group && d < 0.3) goal = mix(goal, palette.crest, 0.35)
        }
      }
      let color = k === 1 ? goal : mix(pt.from, goal, k)
      // the flight between sections: each pixel sweeps out past the edges
      // (a curve through a point pushed away from the middle) and arcs back
      let swing = Math.sin(Math.PI * k) * pt.curl
      let j = 1 - k
      let ox = W / 2 + (pt.sx - W / 2) * 1.7
      let oy = H / 2 + (pt.sy - H / 2) * 1.7
      let x = j * j * pt.sx + 2 * j * k * ox + k * k * tx + swing
      let y = j * j * pt.sy + 2 * j * k * oy + k * k * ty - swing * 0.4
      let lastX = pt.x
      let lastY = pt.y

      // shy away from the pointer
      if (!reduced) {
        let ax = 0
        let ay = 0
        if (pointer && c) {
          let dx = x - pointer.x
          let dy = y - pointer.y
          let d = Math.abs(dx) < push && Math.abs(dy) < push ? Math.hypot(dx, dy) : push
          if (d < push && d > 0) {
            ax = (dx / d) * (push - d) * 0.5
            ay = (dy / d) * (push - d) * 0.5
          }
        }
        pt.px += (ax - pt.px) * 0.2
        pt.py += (ay - pt.py) * 0.2
        x += pt.px
        y += pt.py
        // ride the wave field: slope moves the pixel, crests catch the light
        let gi = Math.floor(y / C) * cols + Math.floor(x / C)
        if (c && gi > cols && gi < wave.length - cols) {
          let gy = Math.floor(gi / cols)
          spanL[gy] = Math.min(spanL[gy], gi % cols)
          spanR[gy] = Math.max(spanR[gy], gi % cols)
          x += clamp(wave[gi + 1] - wave[gi - 1], 1.5) * cell
          y += clamp(wave[gi + cols] - wave[gi - cols], 1.5) * cell
          if (wave[gi] > 0.6) color = palette.crest
        }
      }

      // what the new shape has no place for shrinks away
      let size = c || box ? Math.max(pt.fromSize ? 1 : 0, Math.round(lerp(pt.fromSize, target * scale, k))) : Math.round(pt.fromSize * (1 - k))
      pt.x = x
      pt.y = y
      pt.color = color
      pt.size = size
      pt.spare = !c
      if (!size || (!c && k === 1)) return
      if (part?.until !== undefined && c!.x > part.until * f.size.w) return
      // a dash is lit for half of each stretch of road; the stretches shrink
      // toward the horizon, 1 / distance
      if (c && road && c.group === 1 && k === 1) {
        let q = (c.y / f.size.h - 0.4) / 0.6
        if ((((0.6 / q - drive) % 1) + 1) % 1 < 0.5) return
      }

      if (c && 'letter' in c && c.letter !== undefined) {
        let g = glitches.get(c.letter)
        if (g && k === 1) {
          if (g.mode === 'dither' && (c.x + c.y) % 2) return
          if (g.mode === 'shift' && c.y >= g.row) x += g.dx * cell
          color = mix(color, palette.crest, 0.4)
        }
      }
      if (panel && x >= panel.left && x < panel.right && y >= panel.top && y < panel.bottom) dim = Math.max(dim, DIM_STEPS - 2)
      ;(z > 0 || (c?.top && cos > 0) ? ink.rectInFront : ink.rect)(shade(color, depth, dim), x, y, size)
      // in flight, a short streak behind each pixel
      if (k > 0 && k < 1 && !reduced) {
        ink.rect(shade(color, 2, dim), lerp(x, lastX, 0.5), lerp(y, lastY, 0.5), size)
        ink.rect(shade(color, 3, dim), lastX, lastY, size)
      }
    })
    let ring = (since - 90) / 700
    if (active === 'local' && !reduced && ring >= 0 && ring < 1) {
      let radius = Math.round(((half * cell) / C) * (0.5 + ring))
      let color = solid(...mix(palette.yellow, palette.bg, ring))
      let dot = (x: number, y: number) => ink.rect(color, x * C, y * C, C - gap)
      let gx = Math.round(cx / C)
      let gy = Math.round(cy / C)
      for (let i = -radius; i <= radius; i += 2) {
        dot(gx + i, gy - radius)
        dot(gx + i, gy + radius)
        dot(gx - radius, gy + i)
        dot(gx + radius, gy + i)
      }
    }
    ink.settle()
    if (bounded) {
      inside.fill(0)
      for (let y = 0; y < rows; y++) if (spanR[y] >= spanL[y]) inside.fill(1, y * cols + spanL[y], y * cols + spanR[y] + 1)
    }
  }

  // The last scene: the bird from behind, perched over the road until you
  // take off, then flying with a neon trail, rippling the fields when it
  // flies low, while notes drift toward it from the horizon.
  function drawFlight(now: number, dt: number) {
    let f = formations.get('fly')
    if (active !== 'fly' || !f) return
    let s = Math.max(2, Math.round(C * 0.8))
    let pad = s > 3 ? 1 : 0
    let r = f.anchor.getBoundingClientRect()
    if (flight.on) flight.step(now, dt, W, H)
    let x = flight.on ? flight.x : r.left + r.width / 2
    let y = flight.on ? flight.y : r.top + r.height * 0.82
    if (flight.on) flight.trail.forEach((t, i) => ink.rect(solid(...mix(palette.mauve, palette.bg, i / 16)), Math.round(t.x - s / 2), Math.round(t.y + 3 * s), s - pad))
    if (flight.on && !reduced && y > H * 0.72 && Math.random() < 0.3) splash(Math.floor(x / C), Math.floor((y + 4 * s) / C), 1.2)
    for (let n of flight.on ? flight.notes : []) {
      // a caught note flashes in the wordmark's color, then it's gone
      let caught = now - n.hitAt
      if (caught >= 300 && n.hitAt > 0) continue
      let ns = Math.max(2, Math.round(s * (0.3 + 0.7 * n.p)))
      let nx = W / 2 + n.nx * (W / 2) * n.p
      let ny = H * 0.4 + (n.ny * H - H * 0.4) * n.p
      let color = solid(...(caught < 300 ? palette.crest : mix(palette.sky, palette.bg, 0.6 * (1 - n.p))))
      for (let c of NOTE) ink.rect(color, Math.round(nx + (c.x - 2) * ns), Math.round(ny + (c.y - 3) * ns), ns - pad)
    }
    let since = now - flight.flapAt
    let pose = reduced ? 1 : since < 280 ? [2, 1, 0, 1][Math.floor(since / 70) % 4] : [0, 1, 2, 1][Math.floor(now / 180) % 4]
    // banking into a turn tips the wings
    let bank = Math.max(-1, Math.min(1, flight.vx / 12))
    for (let c of BACK_FRAMES[pose]) {
      ink.rect(solid(...palette[c.role]), Math.round(x + c.x * s), Math.round(y + (c.y + Math.round(c.x * bank * 0.35)) * s), s - pad)
    }
  }

  // The bird sits above the wordmark in the hero. Scroll, and it lifts,
  // folds its wings and dives into the next section, where its pixels become
  // that section's shape; scroll back and it climbs out again (divePose in
  // bird.ts is a pure function of progress). The nav's own bird fades in
  // once the hero is mostly gone. With reduced motion there is no dive: the
  // hero bird fades out as the nav bird fades in, as far as you've scrolled.
  function drawBird(now: number, p: number) {
    if (!bird || !birdSlot || !home) return
    let fade = reduced ? clamp01((p - 0.4) / 0.2) : 0
    home.style.opacity = reduced ? String(fade) : p >= 0.6 ? '1' : '0'
    let pose = divePose(reduced ? 0 : p)
    if (fade === 1) return
    let a = birdSlot.getBoundingClientRect()
    // whole pixels, 40 of them across its slot
    let s = Math.max(2, Math.round(a.width / 40))
    let stage = windowBox?.getBoundingClientRect()
    // where the dive starts (the perch, kept clear of the top edge as the
    // hero scrolls away) and ends (behind the app's window)
    let perch = a.top + (a.height - bird.h * s) / 2
    let at = (q: ReturnType<typeof divePose>) => {
      let x0 = a.left + (a.width - bird!.w * s) / 2
      let y0 = Math.max(perch, Math.min(80, perch + scrollY)) + q.lift * s
      let x1 = stage ? stage.left + stage.width / 2 - (bird!.w * s) / 2 : x0
      let y1 = stage ? stage.top + Math.min(stage.height, H) * 0.25 : y0 + H
      return [lerp(x0, x1, q.travel), lerp(y0, y1, q.travel)]
    }
    // the impact: a ripple where it plunges in, once per pass
    if (!reduced && lastP < 0.62 && p >= 0.62) {
      let [ix, iy] = at(divePose(0.62))
      ripples.push({ x: Math.floor(ix / C) + 2, y: Math.floor(iy / C) + 2, at: now })
      splash(Math.floor(ix / C) + 2, Math.floor(iy / C) + 2, 6)
    }
    lastP = p
    if (!pose.visible) return

    let [x, y] = at(pose)
    let g = s >= 3 ? gap / 2 : 0
    let intro = reduced ? 99 : (now - bootAt) / 1000

    // a neon trail: the same dive, a little earlier
    if (pose.travel > 0.02) {
      for (let i = 1; i <= 10; i++) {
        let [tx, ty] = at(divePose(p - i * 0.012))
        ink.rect(solid(...mix(palette.sky, palette.bg, i / 11)), tx + bird.w * s * 0.5, ty + bird.h * s * 0.4, Math.round(s * 1.6))
      }
    }

    // Wings: hold the logo's pose half a second, then one beat (four frames).
    // A click flutters: beats four times faster for 0.6s, with a hop. In the
    // dive the wings fold and the bird tips nose-down. Reduced motion holds
    // still, mid-beat.
    let since = now - flutterAt
    let diving = pose.wings > 0
    let frame = reduced ? 1 : since < 600 ? Math.floor(since / 50) % 4 : now % 1000 < 500 ? 0 : Math.floor((now % 500) / 125)
    let cells = birdFrames[frame] ?? bird.cells
    if (diving) {
      let wings = Math.round(pose.wings / 5) * 5
      let pitch = Math.round(pose.pitch / 5) * 5
      let key = `${wings}|${pitch}`
      cells = diveFrames.get(key) ?? diveFrames.set(key, turnBird(flapFrame(bird.cells, wings, 0.85), pitch)).get(key)!
      frame = 0
    }
    y += (diving ? 0 : LIFT[frame] * s) - (since < 600 ? Math.sin((Math.PI * since) / 600) * 6 * s : 0)
    let flash = !reduced && since < 350
    birdBox = { x, y, w: bird.w * s, h: bird.h * s }

    // It notices you: the head tilts toward the pointer, and feathers near
    // it scatter and settle back.
    let headX = x + 31 * s
    let headY = y + 12 * s
    let near = !reduced && intro >= 1.6 && !diving && pointer && Math.hypot(pointer.x - headX, pointer.y - headY) < 320
    let hdx = near && pointer!.x > headX + 30 ? 1 : 0
    let hdy = near ? (pointer!.y < headY - 30 ? -1 : pointer!.y > headY + 30 ? 1 : 0) : 0
    let reach = 9 * s
    let nudge = (c: { x: number; y: number }, at: [number, number]): [number, number] => {
      let head = c.x >= 25 && c.y <= 16
      let px = at[0] + (head ? hdx * s : 0)
      let py = at[1] + (head ? hdy * s : 0)
      if (!near || !pointer) return [px, py]
      let dx = px - pointer.x
      let dy = py - pointer.y
      let d = Math.hypot(dx, dy)
      if (d >= reach || d === 0) return [px, py]
      let push = (1 - d / reach) * 2.5 * s * (0.6 + hash(c.x, c.y, 12))
      return [px + (dx / d) * push, py + (dy / d) * push]
    }

    // Where a bird pixel is drawn, streaming in from the upper right on load.
    let place = (c: { x: number; y: number }): [number, number] | null => {
      if (intro >= 1.6) return [x + c.x * s, y + c.y * s]
      let wait = c.x * 0.006 + hash(c.x, c.y, 7) * 0.25
      let q = easeOut(clamp01((intro - wait) / 0.7))
      if (q <= 0) return null
      return [x + (c.x + (1 - q) * (30 + hash(c.x, c.y, 8) * 70)) * s, y + (c.y - (1 - q) * (20 + hash(c.x, c.y, 9) * 50)) * s]
    }

    // In Latte the light facets vanish into the background, so a dark
    // one-pixel ring goes down first (issue #3), once the bird has streamed
    // in, so it never scatters away from it. Dark flavors don't need it.
    if (palette.light && intro >= 1.6) {
      let ring = solid(...mix(palette.text, palette.bg, 0.1))
      for (let c of diving ? outline(cells) : (birdRings[frame] ?? [])) {
        let at = place(c)
        if (at) {
          let [px, py] = nudge(c, at)
          ink.rect(fade ? solid(...mix(mix(palette.text, palette.bg, 0.1), palette.bg, fade)) : ring, px, py, s)
        }
      }
    }
    for (let c of cells) {
      let at = place(c)
      if (!at) continue
      let [px, py] = nudge(c, at)
      let color = palette[c.role]
      if (flash && c.wing) color = palette.crest
      else if (!reduced && hash(c.x, c.y, Math.floor(now / 500)) > 0.985) color = palette.crest
      ink.rect(solid(...(fade ? mix(color, palette.bg, fade) : color)), px, py, s - g)
    }

    // feathers from a flutter, drawn on the glowing layer
    for (let fe of feathers) {
      fe.x += fe.vx + Math.sin(fe.life / 6) * 0.6
      fe.y += fe.vy
      fe.life--
      ink.rect(solid(...mix(palette[fe.role], palette.bg, 1 - fe.life / 100)), fe.x, fe.y, s)
    }
    feathers = feathers.filter((fe) => fe.life > 0)
  }

  function draw(now: number) {
    let dt = lastFrame ? Math.min(now - lastFrame, 100) : 16
    lastFrame = now
    ink.clear()
    let p = heroProgress()
    let key = wanted(p)
    if (landing && (key === 'top' || key === 'app') && (active === 'top' || active === 'app')) land(key, now, dt)
    else if (key !== active) {
      if (landing?.moving) touchDown()
      landing?.rest(key === 'top' ? 'word' : 'window')
      morphTo(key, now)
    }
    // the bird folds its wings as you scroll; once the word lets go under it,
    // it dives on its own, and climbs out again when the word is back
    let goal = p < WORD_UNTIL || reduced ? p : 1
    birdP = reduced || !bootAt ? goal : goal > birdP ? Math.min(goal, birdP + dt * 0.0007) : Math.max(goal, birdP - dt * 0.0009)

    if (!reduced && active === 'top' && now - bootAt > 2000 && now > nextAutoGlitch) {
      startGlitch(now)
      nextAutoGlitch = now + 3500 + Math.random() * 4000
    }
    words = wordsAt ? wordsAt(cols, rows, C) : null
    drawWorld(now)
    drawBackground(now, dt, p, birdP)
    drawParticles(now, dt)
    drawFlight(now, dt)
    // after the shapes, so a bounded shape's waves use this frame's outline
    if (!reduced) stepWave()
    drawBird(now, birdP)
    let part = ink.changed()
    if (part && sheet) fx.putImageData(sheet, 0, 0, part.x, part.y, part.w, part.h)
    if (ink.blank) return
    if (glowOn) {
      gx.clearRect(0, 0, glow.width, glow.height)
      gx.drawImage(fg, 0, 0, glow.width, glow.height)
      ctx.save()
      ctx.globalCompositeOperation = palette.light ? 'multiply' : 'lighter'
      ctx.globalAlpha = palette.light ? 0.45 : 0.9
      ctx.drawImage(glow, 0, 0, W, H)
      ctx.restore()
    }
    // whole pixels stay sharp on a screen with more of them
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(fg, 0, 0, W, H)
    ctx.imageSmoothingEnabled = true
  }

  function frame(now: number) {
    if (!running || signal.aborted) return
    // If frames run slow for ~1.5s, drop the glow; if still slow, use fewer pixels.
    // clamped, so the gap after a hidden tab comes back is not a slow frame
    if (lastFrame) frameMs = frameMs * 0.95 + Math.min(now - lastFrame, 50) * 0.05
    slowFrames = frameMs > 22 ? slowFrames + 1 : 0
    if (slowFrames > 90 && glowOn) {
      glowOn = false
      slowFrames = 0
    } else if (slowFrames > 90 && density === 1) {
      density = 0.6
      slowFrames = 0
      buildFormations()
    }
    draw(now)
    requestAnimationFrame(frame)
  }

  // With reduced motion nothing animates: the canvas redraws only when you
  // scroll, resize or change the flavor.
  function requestDraw() {
    if (running || drawQueued) return
    drawQueued = true
    requestAnimationFrame((now) => {
      drawQueued = false
      draw(now)
    })
  }

  window.addEventListener('scroll', requestDraw, { passive: true, signal })
  window.addEventListener('resize', resize, { signal })
  signal.addEventListener('abort', () => (running = false))

  onTheme(() => {
    palette = readPalette()
    strings.clear()
    // each world's hue follows the new flavor
    for (let scene of sceneList) {
      let w = formations.get(scene.id)
      let hue = getComputedStyle(scene).getPropertyValue('--hue').trim()
      if (w && hue.startsWith('#')) w.hue = hex(hue)
    }
    requestDraw()
  }, signal)

  async function boot() {
    await loadShapeFonts()
    if (signal.aborted) return
    if (logo) {
      bird = sampleLogo(logo, 40)
      birdFrames = FLAP.map((deg, i) => flapFrame(bird!.cells, deg, i === 2 ? 0.9 : 1))
      birdRings = birdFrames.map((cells) => outline(cells))
    }
    resize()
    bootAt = performance.now()
    if (reduced) return requestDraw()
    intro(bootAt)
    running = true
    requestAnimationFrame(frame)
  }

  if (birdSrc) {
    let img = new Image()
    img.onload = () => {
      logo = img
      boot()
    }
    img.onerror = () => boot()
    img.src = birdSrc
  } else {
    boot()
  }
}
