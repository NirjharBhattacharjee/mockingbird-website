// The bird above the wordmark: it flaps on its perch, looks at your pointer,
// flutters when you press it, and dives into the app's window as you scroll.
// How it's drawn from the logo, and where it is in its dive, is in bird.ts.

import { type BirdCell, FLAP, LIFT, divePose, flapFrame, turnBird } from './bird.ts'
import { type createInk, solid } from './ink.ts'
import { hash } from './noise.ts'
import { type Palette, type Role, mix } from './palette.ts'
import { outline, sampleLogo } from './shapes.ts'

/** What the bird needs to know about the page this frame. */
interface View {
  now: number
  /** how far through its dive it is, 0 to 1 */
  p: number
  palette: Palette
  /** the background's cell, and the space between two, px */
  C: number
  gap: number
  /** the height of the screen */
  H: number
  pointer: { x: number; y: number } | null
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** `plunge` is called with the cell where it dives into the window. */
export function createHeroBird(
  logo: HTMLImageElement,
  reduced: boolean,
  ink: ReturnType<typeof createInk>,
  plunge: (x: number, y: number, now: number) => void,
) {
  let birdSlot = document.getElementById('bird-slot')
  let home = document.getElementById('home-slot')
  let windowBox = document.getElementById('app')
  let bird = sampleLogo(logo, 40)
  // the flap: one set of cells per frame, and the Latte ring around each
  let birdFrames: BirdCell<Role>[][] = FLAP.map((deg, i) => flapFrame(bird.cells, deg, i === 2 ? 0.9 : 1))
  let birdRings = birdFrames.map((cells) => outline(cells))
  // dive frames by wing angle and pitch (5 degree steps)
  let diveFrames = new Map<string, BirdCell<Role>[]>()
  // the last progress seen, to know when it hits the next section
  let lastP = 0
  let arrivedAt = 0
  let flutterAt = -1e9
  let birdBox: { x: number; y: number; w: number; h: number } | null = null
  let feathers: { x: number; y: number; vx: number; vy: number; life: number; role: Role }[] = []

  // A click on the bird: a burst of fast wingbeats, a hop, a flash along the
  // wings, and a few feathers drifting down.
  function flutter(now: number) {
    flutterAt = now
    let b = birdBox
    if (!b) return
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

  // The bird sits above the wordmark in the hero. Scroll, and it lifts,
  // folds its wings and dives into the next section, where its pixels become
  // that section's shape; scroll back and it climbs out again (divePose in
  // bird.ts is a pure function of progress). The nav's own bird fades in
  // once the hero is mostly gone. With reduced motion there is no dive: the
  // hero bird fades out as the nav bird fades in, as far as you've scrolled.
  function draw({ now, p, palette, C, H, gap, pointer }: View) {
    if (!birdSlot || !home) return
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
      let x0 = a.left + (a.width - bird.w * s) / 2
      let y0 = Math.max(perch, Math.min(80, perch + scrollY)) + q.lift * s
      let x1 = stage ? stage.left + stage.width / 2 - (bird.w * s) / 2 : x0
      let y1 = stage ? stage.top + Math.min(stage.height, H) * 0.25 : y0 + H
      return [lerp(x0, x1, q.travel), lerp(y0, y1, q.travel)]
    }
    // the impact: a ripple where it plunges in, once per pass
    if (!reduced && lastP < 0.62 && p >= 0.62) {
      let [ix, iy] = at(divePose(0.62))
      plunge(Math.floor(ix / C) + 2, Math.floor(iy / C) + 2, now)
    }
    lastP = p
    if (!pose.visible) return

    let [x, y] = at(pose)
    let g = s >= 3 ? gap / 2 : 0
    let intro = reduced ? 99 : (now - arrivedAt) / 1000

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

  return {
    draw,
    /** Streams in from the upper right, starting now. */
    arrive(now: number) {
      arrivedAt = now
    },
    /** Flutters, if the press is on it. */
    press(x: number, y: number, now: number) {
      let b = birdBox
      if (b && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) flutter(now)
    },
  }
}
