// Draws the edit the home page tells (story.ts has its times and places): the
// whole film as a strip of pixels, the stills the agent looked at, the ones it
// picked, and the trailer they make. Everything is drawn from `p`, how far
// you've scrolled in beats, so it runs backwards as well as forwards.

import { type RGB, hex, mix, rgb } from './palette.ts'
import { type Spot, createCloser } from './story-closer.ts'
import { type StoryData, type Word, LISTENS, LOOKS, easeInOut, easeOut, heard, lerp, sentences, span, stills, typeset, wall } from './story.ts'

export interface Sprites {
  /** the film, one column every three seconds */
  film: HTMLImageElement
  /** every still it looked at, 20 to a row */
  wall: HTMLImageElement
  /** a bigger still of each clip, 5 to a row, and the shot it swapped out */
  picks: HTMLImageElement
}

export interface Room {
  width: number
  height: number
  /** how tall the words over the picture are in each beat */
  words: number[]
  /** the words are over the picture with nothing beside them, and the agent's step is along the bottom */
  narrow: boolean
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

const WALL_COLS = 20
const PICK_COLS = 5
/** A still, and its mosaic's cells across and down. */
const STILL = { w: 128, h: 56, across: 16, down: 7 }
/** A line of what it heard, in heights of its type. */
const LEADING = 1.5
/** The clip whose first shot was nearly empty, and that shot in the picks. */
const SWAPPED = 11
const EMPTY = 21
/** The music before it was turned up, against after. */
const QUIET = 1 / 1.45
/** Where the title comes in, and the last clip, s. */
const TITLE_AT = 36.6
const CAPTIONS_END = 30

/** How tall the timeline's rows are, px: on a phone, on a low screen, and with room to spare. */
const TRACKS = {
  small: { ruler: 18, titles: 20, video: 46, voice: 30, music: 30, gap: 3, notes: 28 },
  low: { ruler: 20, titles: 22, video: 60, voice: 38, music: 38, gap: 3, notes: 30 },
  tall: { ruler: 22, titles: 24, video: 84, voice: 54, music: 54, gap: 4, notes: 34 },
}

/** What it found wrong with its draft, in the order it says so. */
const FIXES = [
  { at: 18.2, wrong: 'Too quiet', right: 'Turned up' },
  { at: 21.7, wrong: 'Nearly empty', right: 'Better shot' },
  { at: 38.9, wrong: 'Stops dead', right: 'Fades out' },
]

// Stable noise in [0, 1) for a still.
const noise = (i: number) => ((Math.imul(i + 1, 2654435761) >>> 0) % 1000) / 1000

/** `closer` are the stills again, bigger, 20 to a sheet: fetched when you point at one. `redraw` is asked for when one is here. */
export function createStoryCanvas(canvas: HTMLCanvasElement, data: StoryData, sprites: Sprites, closer: string[], redraw: () => void) {
  let ctx = canvas.getContext('2d')!
  let all = stills(data)
  let spoken = heard(data)
  let chosen = new Map(data.clips.map((clip, k) => [clip.still, k]))
  let mosaic = shrink(sprites.wall, WALL_COLS * STILL.across, 16 * STILL.down)
  let lights = averages()
  let font = getComputedStyle(canvas).fontFamily
  let colors = readColors()
  let drawCloser = createCloser(data, all, sprites, closer, redraw)
  /** where the pointer is, px, and what's under it */
  let hand: { x: number; y: number } | null = null
  let spot: Spot | null = null

  let width = 0
  let height = 0
  let small = false
  let narrow = false
  let words = [0]
  let grid = { cols: 1, rows: 1, width: 1, height: 1 }
  /** what it heard, as much of it as there's room for, set to fill the picture */
  let speech: Word[] = []
  let type = { size: 13, places: [] as { row: number; col: number }[], wide: 8, tall: 20 }

  /** A picture drawn small, for the cells of its mosaic. */
  function shrink(img: HTMLImageElement, w: number, h: number) {
    let small = document.createElement('canvas')
    small.width = w
    small.height = h
    let pen = small.getContext('2d')!
    pen.imageSmoothingQuality = 'high'
    pen.drawImage(img, 0, 0, w, h)
    return small
  }

  /** The light each clip throws: its still's own colour, as bright as the others'. */
  function averages(): RGB[] {
    let rows = Math.round((sprites.picks.naturalHeight / sprites.picks.naturalWidth) * PICK_COLS * (320 / 140))
    let pen = shrink(sprites.picks, PICK_COLS, rows).getContext('2d')!
    let { data: px } = pen.getImageData(0, 0, PICK_COLS, rows)
    return data.clips.map((_, k) => {
      let it = [px[k * 4], px[k * 4 + 1], px[k * 4 + 2]]
      let grey = (it[0] + it[1] + it[2]) / 3
      let vivid = it.map((v) => Math.max(0, grey + (v - grey) * 1.45))
      let top = Math.max(...vivid, 12)
      return vivid.map((v) => Math.round((v / top) * 240)) as RGB
    })
  }

  function readColors() {
    let styles = getComputedStyle(document.documentElement)
    let get = (name: string) => hex(styles.getPropertyValue(`--${name}`))
    let crust = get('crust')
    return {
      light: crust[0] + crust[1] + crust[2] > 384,
      crust,
      mantle: get('mantle'),
      line: get('surface0'),
      edge: get('surface1'),
      text: get('text'),
      soft: get('subtext1'),
      sky: get('sky'),
      teal: get('teal'),
      green: get('green'),
      peach: get('peach'),
      blue: get('blue'),
      red: get('red'),
      skyInk: get('sky-ink'),
      peachInk: get('peach-ink'),
      greenInk: get('green-ink'),
      tealInk: get('teal-ink'),
    }
  }

  // ---------- where everything goes ----------

  const ruler = () => (small ? 18 : 22)
  const foot = () => (narrow ? 28 : 0)
  /** The top of the picture: under the words, which take more room in some beats. It moves once they've changed. */
  function ceiling(p: number) {
    // the wall hangs still from when it goes up until it has been picked from
    let tops = [words[0], Math.max(words[1], words[2]), Math.max(words[1], words[2]), words[3], words[4], words[4]]
    return tops.reduce((top, next, beat) => {
      let from = beat === 1 ? LISTENS[0] - 0.02 : beat
      return beat ? lerp(top, next, easeInOut(span(p, from, from + 0.14))) : top
    }, tops[0])
  }

  /** The film: most of the picture at first, then a strip along its top, out of the way just as the first words fall. */
  function strip(p: number): Box {
    let y = ceiling(p) + ruler()
    let tall = Math.max(60, height - words[0] - ruler() - 34 - foot())
    return { x: 0, y, w: width, h: lerp(tall, small ? 30 : 46, easeInOut(span(p, 0.72, 0.98))) }
  }
  /** How much of the film is still to be seen: it goes at the end, and sooner where the words leave no room for it. */
  function filmLeft(p: number) {
    let box = strip(4.2)
    let crowded = box.y + box.h + 12 > tracks().times.y
    return 1 - (crowded ? span(p, 3.92, 4) : span(p, 4.98, 5.1))
  }
  const inFilm = (seconds: number) => (seconds / data.film) * width

  /** Where the stills go: everything under the strip. */
  function wallBox(): Box {
    let top = strip(2)
    let y = top.y + top.h + 18
    return { x: 0, y, w: width, h: height - y - foot() }
  }
  /** Where its words go: the same place, a little lower. */
  function speechBox(): Box {
    let box = wallBox()
    let drop = small ? 6 : 14
    return { ...box, y: box.y + drop, h: box.h - drop - (small ? 10 : 24) }
  }
  /** How far down the wall has come: a row of stills takes its place as the first of them lands. */
  function wallFront(p: number) {
    let rows = 0
    for (let i = 0; i < all.length; i += grid.cols) rows += span(p, all[i].leaves + 0.02, all[i].lands)
    return wallBox().y + rows * grid.height
  }
  function cellBox(i: number): Box {
    let gap = small ? 1 : 2
    let box = wallBox()
    return {
      x: (i % grid.cols) * grid.width,
      y: box.y + Math.floor(i / grid.cols) * grid.height,
      w: grid.width - gap,
      h: grid.height - gap,
    }
  }

  /** The trailer's timeline, along the bottom. */
  function tracks() {
    let sizes = TRACKS[small ? 'small' : height < 680 ? 'low' : 'tall']
    let x = small ? 0 : 76
    let y = height - sizes.notes - foot()
    let row = (h: number) => ((y -= h), { x, y, w: width - x, h: h - sizes.gap })
    let music = row(sizes.music)
    let voice = row(sizes.voice)
    let video = row(sizes.video)
    let titles = row(sizes.titles)
    let times = row(sizes.ruler)
    return { x, w: width - x, times, titles, video, voice, music, notes: music.y + sizes.music }
  }
  type Tracks = ReturnType<typeof tracks>
  const inCut = (t: Tracks, seconds: number) => t.x + (seconds / data.length) * t.w
  function clipBox(t: Tracks, k: number): Box {
    let { at, d } = data.clips[k]
    let x = inCut(t, at)
    return { x, y: t.video.y, w: Math.max(2, inCut(t, at + d) - x - (small ? 1 : 2)), h: t.video.h }
  }

  /** What you're pointing at: a clip of the trailer, a word, a still or a moment of the film. */
  function under(p: number): Spot | null {
    if (!hand) return null
    let { x, y } = hand
    let t = tracks()
    if (p > 3.25) {
      let clip = y >= t.video.y && y < t.video.y + t.video.h ? data.clips.findLastIndex((_, k) => x >= clipBox(t, k).x) : -1
      let box = clip < 0 ? null : clipBox(t, clip)
      if (box) return { clip, at: data.clips[clip].from, d: data.clips[clip].d, x: box.x + box.w / 2, top: t.times.y, bottom: height }
    }
    if (p > LISTENS[0] && p < LOOKS[0] + 0.03) {
      let box = speechBox()
      let row = Math.floor((y - box.y) / type.tall)
      let col = (x - box.x) / type.wide
      let i = speech.findLastIndex((_, i) => type.places[i].row === row && type.places[i].col <= col)
      let top = box.y + row * type.tall
      if (i >= 0 && p > speech[i].lands && col < type.places[i].col + speech[i].text.length + 1) return { at: speech[i].at, x, top: top + 6, bottom: top + type.tall - 6 }
    }
    if (p > LOOKS[0] && p < 2.95) {
      let col = Math.floor(x / grid.width)
      let row = Math.floor((y - wallBox().y) / grid.height)
      let i = row * grid.cols + col
      let box = cellBox(i)
      if (row >= 0 && col < grid.cols && p > all[i]?.lands) return { still: i, at: all[i].at, x: box.x + box.w / 2, top: box.y, bottom: box.y + box.h }
    }
    let film = strip(p)
    if (filmLeft(p) < 0.5 || y < film.y - 4 || y > film.y + film.h + 12) return null
    let tall = film.h > 120
    return { at: (x / width) * data.film, x, top: tall ? y - 8 : film.y - ruler(), bottom: tall ? y + 8 : film.y + film.h + 12 }
  }

  // ---------- drawing ----------

  const fill = (color: RGB, { x, y, w, h }: Box) => {
    ctx.fillStyle = rgb(color)
    ctx.fillRect(x, y, w, h)
  }
  /** A line inside a box's edge. */
  const edge = (color: RGB, { x, y, w, h }: Box, line = 1) => {
    ctx.fillStyle = rgb(color)
    ctx.fillRect(x, y, w, line)
    ctx.fillRect(x, y + h - line, w, line)
    ctx.fillRect(x, y, line, h)
    ctx.fillRect(x + w - line, y, line, h)
  }
  const whole = ({ x, y, w, h }: Box): Box => {
    let left = Math.round(x)
    let top = Math.round(y)
    return { x: left, y: top, w: Math.max(1, Math.round(x + w) - left), h: Math.max(1, Math.round(y + h) - top) }
  }
  function say(text: string, x: number, y: number, color: RGB, { bold = false, align = 'left' as CanvasTextAlign } = {}) {
    ctx.font = `${bold ? 700 : 400} 13px ${font}`
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = rgb(color)
    ctx.fillText(text, x, y)
  }
  /** Draws with everything `alpha` see-through. */
  function faint(alpha: number, draw: () => void) {
    if (alpha <= 0.003) return
    let before = ctx.globalAlpha
    ctx.globalAlpha = before * alpha
    draw()
    ctx.globalAlpha = before
  }

  /** One of the wall's stills, or its mosaic. */
  function still(i: number, { x, y, w, h }: Box, sharp: number) {
    let col = i % WALL_COLS
    let row = Math.floor(i / WALL_COLS)
    if (sharp < 1) {
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(mosaic, col * STILL.across, row * STILL.down, STILL.across, STILL.down, x, y, w, h)
    }
    if (sharp <= 0) return
    ctx.imageSmoothingEnabled = true
    let cell = sprites.wall.naturalWidth / WALL_COLS
    let tall = (cell * STILL.h) / STILL.w
    faint(sharp, () => ctx.drawImage(sprites.wall, col * cell, row * tall, cell, tall, x, y, w, h))
  }

  /** The middle of one of the bigger stills, filling a box. */
  function pick(k: number, { x, y, w, h }: Box) {
    let cell = sprites.picks.naturalWidth / PICK_COLS
    let tall = (cell * 140) / 320
    let sw = Math.min(cell, (tall * w) / h)
    let sh = Math.min(tall, (cell * h) / w)
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(sprites.picks, (k % PICK_COLS) * cell + (cell - sw) / 2, Math.floor(k / PICK_COLS) * tall + (tall - sh) / 2, sw, sh, x, y, w, h)
  }

  function times(box: Box, length: number, every: number, place: (seconds: number) => number, minutes: boolean) {
    for (let s = 0; s <= length; s += every) {
      let x = Math.round(place(s))
      let last = s + every > length
      fill(colors.edge, { x: Math.min(x, width - 1), y: box.y + box.h - 5, w: 1, h: 5 })
      let text = minutes ? `${s / 60}:00` : `0:${String(s).padStart(2, '0')}`
      say(text, last && x > width - 40 ? width : x + (s ? 5 : 0), box.y + box.h / 2 - 2, colors.soft, { align: last && x > width - 40 ? 'right' : 'left' })
    }
  }

  function drawFilm(p: number) {
    let box = strip(p)
    faint(filmLeft(p), () => {
      times({ x: 0, y: box.y - ruler(), w: width, h: ruler() }, data.film, small ? 240 : 120, inFilm, true)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(sprites.film, 0, 0, sprites.film.naturalWidth, sprites.film.naturalHeight, 0, box.y, width, box.h)
      let note = small ? 'The whole film. Tap it to look inside.' : 'The whole film, 14 minutes and 48 seconds of it. Each column of pixels is three seconds: point at one to look inside.'
      faint(1 - span(p, 0.62, 0.72), () => say(note, 0, box.y + box.h + 18, colors.soft))

      // where it heard words
      let here = span(p, LISTENS[0], LISTENS[1]) * width
      if (here > 0) {
        for (let at of data.words) {
          let x = Math.round(inFilm(at))
          if (x < here) fill(colors.teal, { x, y: box.y + box.h + 4, w: 1, h: 8 })
        }
        if (here < width) {
          let glow = ctx.createLinearGradient(here - 90, 0, here, 0)
          glow.addColorStop(0, `rgb(${colors.teal.join(' ')} / 0)`)
          glow.addColorStop(1, `rgb(${colors.teal.join(' ')} / 0.55)`)
          ctx.fillStyle = glow
          ctx.fillRect(here - 90, box.y, 90, box.h)
          fill(colors.teal, { x: here - 2, y: box.y - 4, w: 2, h: box.h + 16 })
        }
      }
      // the part it's taking stills from
      data.batches.forEach(({ from, every, count }, i) => {
        let on = span(p, LOOKS[i] - 0.02, LOOKS[i]) * (1 - span(p, LOOKS[i] + 0.08, LOOKS[i] + 0.12))
        let x = inFilm(from)
        faint(on, () => edge(colors.light ? colors.skyInk : colors.sky, whole({ x: x - 3, y: box.y - 3, w: inFilm(every * count) + 6, h: box.h + 6 }), 2))
      })
      // the moments it picked
      data.clips.forEach(({ from, d }, k) => {
        let on = easeOut(span(p, 2.06 + k * 0.012, 2.12 + k * 0.012))
        faint(on, () => fill(colors.light ? colors.skyInk : colors.sky, whole({ x: inFilm(from), y: box.y + box.h, w: Math.max(2, inFilm(d)), h: 4 })))
      })
    })
  }

  /** What it heard: a pixel falls out of the film for each word, and opens into it where it lands. */
  function drawSpeech(p: number) {
    // it steps back for the stills, which cover it line by line, and the last of it goes with the last of them
    let left = (1 - 0.6 * span(p, LOOKS[0], LOOKS[0] + 0.08)) * (1 - span(p, LOOKS[LOOKS.length - 1], LOOKS[LOOKS.length - 1] + 0.1))
    if (p <= LISTENS[0] || left <= 0) return
    let front = wallFront(p)
    let film = strip(p)
    let box = speechBox()
    let dot = small ? 3 : 5
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    for (let bold of [false, true]) {
      ctx.font = `${bold ? 800 : 400} ${type.size}px ${font}`
      speech.forEach(({ text, at, time, leaves, lands }, i) => {
        let t = span(p, leaves, lands)
        if (time === bold || !t) return
        let { row, col } = type.places[i]
        let x = box.x + col * type.wide
        let y = box.y + (row + 0.5) * type.tall
        let covered = p < LOOKS[0] ? 0 : span(front, y - type.tall * 0.6, y + type.tall * 0.2)
        let fall = span(t, 0, 0.72)
        let opens = span(t, 0.72, 1)
        if (opens < 1) {
          let w = lerp(dot, text.length * type.wide, easeOut(opens))
          let h = lerp(dot, type.size * 0.8, easeOut(opens))
          let from = lerp(inFilm(at), x, easeOut(fall))
          let middle = lerp(film.y + film.h + 8, y, fall * fall)
          faint(1 - opens, () => fill(colors.light ? colors.tealInk : colors.teal, whole({ x: from, y: middle - h / 2, w, h })))
        }
        faint(opens * left * (1 - covered), () => {
          ctx.fillStyle = rgb(time ? colors.tealInk : colors.text)
          ctx.fillText(text, x, y)
        })
      })
    }
  }

  function drawWall(p: number) {
    if (p < LOOKS[0] || p > 3.5) return
    let from = strip(p)
    let last: (() => void)[] = []
    all.forEach(({ at, leaves, lands }, i) => {
      let t = span(p, leaves, lands)
      if (t <= 0) return
      let k = chosen.get(i)
      let to = cellBox(i)
      let box = to
      if (t < 1) {
        // it drops out of the film where it was taken, and opens out on the way
        let w = Math.max(2, width / sprites.film.naturalWidth)
        let e = easeInOut(t)
        let wide = lerp(w, to.w, e)
        let high = lerp(from.h, to.h, easeOut(t))
        box = {
          x: lerp(inFilm(at), to.x + to.w / 2, easeOut(t)) - wide / 2,
          y: lerp(from.y + from.h / 2, to.y + to.h / 2, e) - high / 2,
          w: wide,
          h: high,
        }
      }
      let sharp = span(p, lands, lands + 0.05)
      if (k === undefined) {
        // the rest step back while it picks, and go when it cuts
        let back = span(p, 2.05 + noise(i) * 0.15, 2.18 + noise(i) * 0.15)
        let gone = span(p, 2.98 + noise(i) * 0.06, 3.08 + noise(i) * 0.06)
        faint((1 - back * (colors.light ? 0.8 : 0.84)) * (1 - gone), () => still(i, box, sharp))
        return
      }
      last.push(() => drawPick(p, k, i, box, sharp))
    })
    for (let draw of last) draw()
  }

  /** A still it picked: lit where it hangs, then off to its place in the trailer. */
  function drawPick(p: number, k: number, i: number, cell: Box, sharp: number) {
    let t = span(p, 3 + k * 0.011, 3.16 + k * 0.011)
    if (t >= 1) return
    let lit = easeOut(span(p, 2.06 + k * 0.012, 2.14 + k * 0.012))
    let grow = lit * (small ? 3 : 7) * (1 - t)
    let e = easeInOut(t)
    let to = clipBox(tracks(), k)
    let wide = cell.w + grow * 2
    // the ones at the edges stay inside the picture
    let from = { x: Math.min(width - wide - 2, Math.max(2, cell.x - grow)), y: cell.y - grow * 0.44, w: wide, h: cell.h + grow * 0.88 }
    let box = whole({ x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e * e), w: lerp(from.w, to.w, e), h: lerp(from.h, to.h, e) })
    if (lit < 0.05) still(i, box, sharp)
    else pick(k === SWAPPED ? EMPTY : k, box)
    faint(lit, () => edge(colors.light ? colors.skyInk : colors.sky, { x: box.x - 2, y: box.y - 2, w: box.w + 4, h: box.h + 4 }, 2))
  }

  /** The light from each moment of the film to its place in the trailer. */
  function drawBeams(p: number, t: Tracks) {
    let top = strip(p)
    let y0 = top.y + top.h + 4
    let y1 = t.video.y
    let strength = filmLeft(p) * lerp(1, 0.55, span(p, 3.95, 4.1)) * (colors.light ? 0.7 : 0.62)
    if (strength <= 0) return
    data.clips.forEach((clip, k) => {
      let on = easeOut(span(p, 3.1 + k * 0.011, 3.26 + k * 0.011))
      if (!on) return
      let x0 = inFilm(clip.from)
      let x1 = x0 + Math.max(1.5, inFilm(clip.d))
      let to = clipBox(t, k)
      let y = lerp(y0, y1, on)
      let light = ctx.createLinearGradient(0, y0, 0, y1)
      let color = lights[k].join(' ')
      // the clip you point at is the one that's lit
      let glow = spot?.clip === undefined ? strength : spot.clip === k ? 0.9 : strength * 0.25
      light.addColorStop(0, `rgb(${color} / ${glow})`)
      light.addColorStop(1, `rgb(${color} / ${glow * 0.34})`)
      ctx.fillStyle = light
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x1, y0)
      ctx.lineTo(lerp(x1, to.x + to.w, on), y)
      ctx.lineTo(lerp(x0, to.x, on), y)
      ctx.fill()
    })
  }

  /** A sound's wave as bars, mirrored round the middle of its row. */
  function wave(levels: (i: number) => number, row: Box, t: Tracks, from: number, to: number, color: RGB, grown: number) {
    let pitch = small ? 2 : 3
    let middle = row.y + row.h / 2
    ctx.fillStyle = rgb(color)
    let end = inCut(t, to)
    for (let x = Math.round(inCut(t, from)) + 2; x < end - 2; x += pitch) {
      let a = Math.floor(((x - t.x) / t.w) * data.length * 10)
      let b = Math.max(a + 1, Math.floor(((x + pitch - t.x) / t.w) * data.length * 10))
      let level = 0
      for (let i = a; i < b; i++) level = Math.max(level, levels(i))
      let h = Math.max(1, Math.round((level / 99) * (row.h / 2 - 3) * grown))
      ctx.fillRect(x, middle - h, pitch - 1, h * 2)
    }
  }
  function block(row: Box, t: Tracks, from: number, to: number, color: RGB) {
    let x = inCut(t, from)
    let box = whole({ x, y: row.y, w: inCut(t, to) - x - (small ? 1 : 2), h: row.h })
    fill(mix(color, colors.crust, colors.light ? 0.74 : 0.8), box)
    edge(mix(color, colors.crust, 0.5), box)
    return box
  }

  function drawCut(p: number) {
    if (p < 2.95) return
    let t = tracks()
    // where there's no room beside the film, its own bar takes this place at the end
    faint(narrow ? 1 - span(p, 4.98, 5.1) : 1, () => drawTracks(p, t))
  }

  function drawTracks(p: number, t: Tracks) {
    drawBeams(p, t)
    let here = span(p, 2.98, 3.12)
    faint(here, () => {
      times(t.times, data.length, 10, (s) => inCut(t, s), false)
      for (let row of [t.titles, t.video, t.voice, t.music]) fill(mix(colors.mantle, colors.crust, 0.3), row)
      if (small) return
      let names: [string, Box][] = [['Titles', t.titles], ['Video', t.video], ['Voice', t.voice], ['Music', t.music]]
      for (let [name, row] of names) say(name, 0, row.y + row.h / 2, colors.soft)
    })

    // the fixes, one after another
    let [louder, better, softer] = [0, 1, 2].map((i) => span(p, 4.42 + i * 0.13, 4.54 + i * 0.13))

    data.clips.forEach((_, k) => {
      if (p < 3.16 + k * 0.011) return
      let box = whole(clipBox(t, k))
      if (k !== SWAPPED || better <= 0) pick(k === SWAPPED ? EMPTY : k, box)
      else {
        pick(EMPTY, box)
        ctx.save()
        ctx.beginPath()
        ctx.rect(box.x, box.y, box.w * better, box.h)
        ctx.clip()
        pick(k, box)
        ctx.restore()
      }
      edge(mix(colors.blue, colors.crust, 0.45), box)
    })

    let heard = easeOut(span(p, 3.3, 3.52))
    let lastClip = data.clips[data.clips.length - 1].at
    faint(heard, () => {
      for (let { at, d } of data.clips) block(t.voice, t, at, at + d, colors.teal)
      let before = (i: number) => (i >= lastClip * 10 ? (data.end[i - Math.round(lastClip * 10)] ?? 0) : data.voice[i])
      wave((i) => lerp(before(i), data.voice[i], softer), t.voice, t, 0, data.length, colors.teal, heard)
    })

    let scored = easeOut(span(p, 3.42, 3.62))
    let score = [data.score.findIndex((v) => v > 0) / 10, (data.score.findLastIndex((v) => v > 0) + 1) / 10]
    faint(scored, () => {
      block(t.music, t, score[0], score[1], colors.green)
      wave((i) => data.score[i], t.music, t, score[0], score[1], colors.green, scored * lerp(QUIET * 0.8, 1, easeInOut(louder)))
    })
    // the title's own hit was there from the start; the dragon comes with the last fix
    faint(scored, () => {
      let from = lerp(TITLE_AT, lastClip, softer)
      block(t.music, t, from, data.length, colors.green)
      wave((i) => Math.max(data.hit[i], data.dragon[i] * softer), t.music, t, from, data.length, colors.green, scored)
    })

    let named = easeOut(span(p, 3.55, 3.75))
    faint(named, () => {
      let drop = { ...t.titles, y: t.titles.y - (1 - named) * 24 }
      for (let [text, from, to] of [['Captions, word by word', 0, CAPTIONS_END], ['Title', TITLE_AT, data.length]] as const) {
        let box = block(drop, t, from, to, colors.peach)
        ctx.font = `13px ${font}`
        if (ctx.measureText(text).width < box.w - 10) say(text, box.x + 7, box.y + box.h / 2 + 1, colors.text)
      }
    })

    drawFixes(p, t, [louder, better, softer])

    // the playhead, while it watches its draft
    if (p <= 4.02 || p >= 4.34) return
    let x = Math.round(inCut(t, span(p, 4.04, 4.28) * data.length))
    faint(1 - span(p, 4.29, 4.34), () => {
      fill(colors.red, { x: x - 1, y: t.times.y + 4, w: 2, h: t.music.y + t.music.h - t.times.y })
      fill(colors.red, { x: x - 6, y: t.times.y + 2, w: 12, h: 5 })
      fill(colors.red, { x: x - 4, y: t.times.y + 7, w: 8, h: 2 })
      fill(colors.red, { x: x - 2, y: t.times.y + 9, w: 4, h: 2 })
    })
  }

  /** What you point at: its place in the film, and that moment bigger. */
  function drawSpot(p: number, spot: Spot) {
    let film = strip(p)
    let ink = colors.light ? colors.skyInk : colors.sky
    if (filmLeft(p) > 0.5) fill(colors.red, whole({ x: inFilm(spot.at) - 1, y: film.y - 5, w: 2, h: film.h + 10 }))
    if (spot.clip !== undefined) edge(ink, whole(clipBox(tracks(), spot.clip)), 2)
    if (spot.still !== undefined) edge(ink, whole(cellBox(spot.still)), 2)
    drawCloser(ctx, spot, { width, top: ceiling(p), bottom: height - foot() }, font, { edge: rgb(ink), onEdge: rgb(colors.crust), paper: rgb(colors.crust), text: rgb(colors.text) })
  }

  /** What was wrong, marked where it was: peach until it's fixed, then green. */
  function drawFixes(p: number, t: Tracks, fixed: number[]) {
    let gone = 1 - span(p, 4.98, 5.08)
    let boxes: Box[] = [
      { x: inCut(t, 13), y: t.music.y, w: inCut(t, 23.3) - inCut(t, 13), h: t.music.h },
      clipBox(t, SWAPPED),
      { x: inCut(t, 37.8), y: t.voice.y, w: inCut(t, 40) - inCut(t, 37.8), h: t.music.y + t.music.h - t.voice.y },
    ]
    FIXES.forEach(({ at, wrong, right }, i) => {
      // each shows up as the playhead goes over it
      let on = span(p, 4.04 + (at / data.length) * 0.24, 4.08 + (at / data.length) * 0.24) * gone
      if (!on) return
      let done = fixed[i] > 0.6
      let color = done ? colors.green : colors.peach
      let ink = colors.light ? (done ? colors.greenInk : colors.peachInk) : color
      let text = done ? right : wrong
      faint(on, () => {
        let box = whole({ x: boxes[i].x - 3, y: boxes[i].y - 3, w: boxes[i].w + 6, h: boxes[i].h + 6 })
        edge(ink, box, 2)
        ctx.font = `700 13px ${font}`
        let w = Math.ceil(ctx.measureText(text).width) + 14
        let x = Math.round(Math.min(width - w, Math.max(0, box.x + box.w / 2 - w / 2)))
        // the shot's is over its clip, in the light where there's room; the sounds' are under their row
        let y = i !== 1 ? t.notes + 4 : small ? t.times.y - 6 : t.times.y - 26
        if (i === 1) fill(ink, { x: Math.round(box.x + box.w / 2) - 1, y: y + 22, w: 2, h: box.y - y - 22 })
        fill(ink, { x, y, w, h: 22 })
        say(text, x + 7, y + 12, colors.crust, { bold: true })
      })
    })
  }

  return {
    resize(room: Room) {
      let dpr = Math.min(window.devicePixelRatio || 1, 2)
      ;({ width, height, words, narrow } = room)
      small = width < 700
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      let box = wallBox()
      grid = wall(all.length, box.w, box.h)
      let page = speechBox()
      ctx.font = `800 100px ${font}`
      let wide = ctx.measureText('m').width / 100
      let { size, places } = typeset(spoken.map((word) => word.text), page.w, page.h, wide, LEADING)
      type = { size, places, wide: wide * size, tall: LEADING * size }
      speech = spoken.slice(0, sentences(spoken, places.filter(({ row }) => (row + 1) * type.tall <= page.h).length))
    },
    restyle() {
      colors = readColors()
    },
    draw(p: number) {
      spot = under(p)
      ctx.clearRect(0, 0, width, height)
      drawCut(p)
      drawFilm(p)
      drawSpeech(p)
      drawWall(p)
      if (spot) drawSpot(p, spot)
    },
    /** Points at a place in the picture, or at nothing. Says whether there's something there. */
    point(p: number, to: typeof hand) {
      hand = to
      return !!under(p)
    },
    /** What it heard fills this box, while it's there. */
    speech(): Box {
      let rows = speech.length ? type.places[speech.length - 1].row + 1 : 0
      return { ...speechBox(), h: rows * type.tall }
    },
    /** Where the trailer's timeline is: how far from the left and the bottom, and how tall, px. */
    timeline() {
      let t = tracks()
      let end = t.music.y + t.music.h
      return { left: t.x, bottom: height - end, height: end - t.times.y }
    },
  }
}
