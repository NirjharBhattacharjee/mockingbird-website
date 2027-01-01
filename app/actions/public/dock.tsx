import { clientEntry, ref, type Handle } from 'remix/component'

import { timecode } from './lib/clock.ts'
import { prefersReducedMotion } from './lib/events.ts'
import { along, clipAt, cut, length, nextStop, placeAt, playingTime, seen, starts, stops, timeAt, type Block, type Clip } from './lib/dock.ts'

/** How much of the first screen you scroll before the dock comes up. */
const COMES_UP = 0.3
/** How far a pointer goes, in px, before a press is a drag. */
const SLIP = 4
/** How long the page glides to a stop, about, and how often a key that's held steps, in ms. */
const GLIDE = 800
const REPEAT = 400
/** What has arrow keys of its own. */
const HAS_ARROWS = 'input, select, textarea, video, audio, iframe, [contenteditable], .film-player, [role="menu"], [role="listbox"], [role="slider"]'

/** What the arrow keys show in one piece. */
const BLOCKS = ':is(main, footer) :is(h1, h2, h3, p, li, blockquote, figure, figcaption, pre, summary, .btn-primary, .compare, .plug, dl > div)'

// Runs the dock (app/ui/dock.tsx). It measures the page only when the page
// changes shape. While you scroll it reads how far, and moves the playhead.
function run(dock: HTMLElement, signal: AbortSignal) {
  let track = dock.querySelector<HTMLElement>('.dock-track')!
  let head = dock.querySelector<HTMLElement>('.dock-head')!
  let toggle = dock.querySelector<HTMLButtonElement>('.dock-play')!
  let now = dock.querySelector<HTMLElement>('[data-dock-now]')!
  let total = dock.querySelector<HTMLElement>('[data-dock-total]')!
  let links = [...dock.querySelectorAll<HTMLAnchorElement>('.dock-clip')]
  let sections = links.map((link) => document.querySelector<HTMLElement>(link.hash)!)
  let root = document.documentElement

  let clips: Clip[] = []
  /** where the arrow keys stop */
  let places: number[] = []
  let end = 0
  let current = -1
  let frame = 0

  function measure() {
    let room = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
    /** how far to scroll to bring it to its place under the nav, as the browser counts it */
    let top = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY - room - parseFloat(getComputedStyle(el).scrollMarginTop)
    let screen = seen(innerHeight - room - dock.offsetHeight)
    end = root.scrollHeight - innerHeight
    let tops = sections.map(top)
    clips = cut(starts(tops, screen), end, (i, px) => playingTime(sections[i].innerText, px / screen))
    let all = (what: string) => [...document.querySelectorAll<HTMLElement>(what)].filter((el) => el.checkVisibility())
    let still = all('main [data-stop="still"]').map(top)
    let blocks = all(BLOCKS).map((el): Block => [top(el), top(el) + el.offsetHeight])
    places = stops([0, ...tops.slice(1), ...all('main [data-stop=""]').map(top)], still, blocks, end, screen)
    for (let [i, { from, to }] of clips.entries()) {
      links[i].style.left = `${along(from, end) * 100}%`
      links[i].style.width = `${along(to - from, end) * 100}%`
      // its name starts at the side that has the room
      links[i].toggleAttribute('data-late', from > end / 2)
    }
    total.textContent = timecode(length(clips))
    show()
  }

  function show() {
    frame = 0
    // a link to a section scrolls before the page is measured
    if (!clips.length) return
    // scrolled before it was first measured, which shows it too
    if (!clips.length) return
    let y = scrollY
    // it's as wide as the track, so its own percent are the track's
    head.style.transform = `translateX(${along(y, end) * 100}%)`
    now.textContent = timecode(timeAt(clips, y))
    dock.toggleAttribute('data-up', y > innerHeight * COMES_UP)
    let clip = clipAt(clips, y)
    if (clip === current) return
    links[current]?.removeAttribute('aria-current')
    links[clip].setAttribute('aria-current', 'location')
    current = clip
  }

  // Dragging along it scrubs the page, and a press without a drag follows the
  // clip's link. However often the pointer moves, the page moves once a frame.
  let press: { x: number; left: number; width: number } | null = null
  let dragged = false
  let want = 0

  function scrub() {
    window.scrollTo({ top: want * end, behavior: 'instant' })
    show()
  }

  track.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button || !e.isPrimary) return
      let { left, width } = track.getBoundingClientRect()
      press = { x: e.clientX, left, width }
      dragged = false
    },
    { signal },
  )
  // on the window, for a mouse that leaves the track before it's a drag
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!press || !e.isPrimary) return
      // let go where the page couldn't see it
      if (!e.buttons) return letGo()
      if (!dragged && Math.abs(e.clientX - press.x) < SLIP) return
      if (!dragged) {
        dragged = true
        track.setPointerCapture(e.pointerId)
        dock.toggleAttribute('data-dragging', true)
      }
      want = along(e.clientX - press.left, press.width)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(scrub)
    },
    { signal },
  )
  function letGo() {
    press = null
    dock.removeAttribute('data-dragging')
  }
  for (let type of ['pointerup', 'pointercancel']) window.addEventListener(type, letGo, { signal })
  track.addEventListener('click', (e) => dragged && e.detail && e.preventDefault(), { signal })
  // the browser would pick up the link instead
  track.addEventListener('dragstart', (e) => e.preventDefault(), { signal })

  // The up and down arrow keys step from stop to stop. Press again on the way,
  // and it goes on from where you were heading.
  let heading = { to: 0, at: -Infinity }
  window.addEventListener(
    'keydown',
    (e) => {
      let way = ({ ArrowDown: 1, ArrowUp: -1 } as const)[e.key]
      if (!way || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      if (e.target instanceof Element && e.target.closest(HAS_ARROWS)) return
      let since = performance.now() - heading.at
      let to = nextStop(places, since < GLIDE ? heading.to : scrollY, way)
      if (to === undefined) return
      e.preventDefault()
      if (e.repeat && since < REPEAT) return
      heading = { to, at: performance.now() }
      // it glides, or jumps with reduced motion: app.css says which
      window.scrollTo({ top: to })
    },
    { signal },
  )

  // Play: the page rolls by in the time it says, like the credits of a film.
  let rolling = 0
  function play() {
    if (prefersReducedMotion() || !end) return
    // at the end it plays again, from the top
    let y = scrollY >= end - 1 ? 0 : scrollY
    let playhead = timeAt(clips, y)
    let began = performance.now()
    let before = began
    window.scrollTo({ top: y, behavior: 'instant' })
    dock.toggleAttribute('data-playing', true)
    toggle.setAttribute('aria-label', 'Pause')
    rolling = requestAnimationFrame(function roll(time) {
      // Moved by something else, such as the scrollbar: it's the visitor's again.
      // At first it may be a glide to a stop, which takes a few frames to give up.
      if (Math.abs(scrollY - y) > 2 && time - began > GLIDE) return pause()
      // a tab you come back to goes on from where it was
      y = placeAt(clips, (playhead += Math.min(100, Math.max(0, time - before)) / 1000))
      before = time
      window.scrollTo({ top: y, behavior: 'instant' })
      if (y >= end) return pause()
      rolling = requestAnimationFrame(roll)
    })
  }
  function pause() {
    cancelAnimationFrame(rolling)
    dock.removeAttribute('data-playing')
    toggle.setAttribute('aria-label', 'Play the page')
  }
  toggle.addEventListener('click', () => (dock.hasAttribute('data-playing') ? pause() : play()), { signal })
  for (let hand of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(
      hand,
      (e) => {
        // the button's own press pauses it by itself
        let own = e.target === toggle && (!(e instanceof KeyboardEvent) || e.key === ' ' || e.key === 'Enter')
        if (!own && dock.hasAttribute('data-playing')) pause()
      },
      { passive: true, capture: true, signal },
    )
  }

  window.addEventListener('scroll', () => (frame ||= requestAnimationFrame(show)), { passive: true, signal })
  // the body holds the footer too, which is part of how far the page scrolls
  let shape = new ResizeObserver(measure)
  shape.observe(document.body)
  // a phone's own bars change how much of the page you see, and not its shape
  window.addEventListener('resize', measure, { signal })
  signal.addEventListener('abort', () => {
    shape.disconnect()
    cancelAnimationFrame(frame)
    pause()
  })
}

// Renders nothing itself: it runs the dock it's put in.
export const DockPlayer = clientEntry(import.meta.url, function DockPlayer(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.dock')!, signal))} />
})
