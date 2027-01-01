import { clientEntry, ref, type Handle } from 'remix/component'

import { timecode } from './lib/clock.ts'
import { along, clipAt, cut, readingTime, type Clip } from './lib/dock.ts'

/** How much of the first screen you scroll before the dock comes up. */
const COMES_UP = 0.3
/** How far a pointer goes, in px, before a press is a drag. */
const SLIP = 4

// Runs the dock (app/ui/dock.tsx). It measures the page only when the page
// changes shape. While you scroll it reads how far, and moves the playhead.
function run(dock: HTMLElement, signal: AbortSignal) {
  let track = dock.querySelector<HTMLElement>('.dock-track')!
  let head = dock.querySelector<HTMLElement>('.dock-head')!
  let now = dock.querySelector<HTMLElement>('[data-dock-now]')!
  let total = dock.querySelector<HTMLElement>('[data-dock-total]')!
  let links = [...dock.querySelectorAll<HTMLAnchorElement>('.dock-clip')]
  let sections = links.map((link) => document.querySelector<HTMLElement>(link.hash)!)
  let root = document.documentElement

  let clips: Clip[] = []
  let end = 0
  let seconds = 0
  let current = -1
  let frame = 0

  function measure() {
    let room = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
    end = root.scrollHeight - innerHeight
    clips = cut(
      sections.map((section) => section.getBoundingClientRect().top + scrollY - room - parseFloat(getComputedStyle(section).scrollMarginTop)),
      end,
    )
    seconds = readingTime(document.querySelector('main')!.innerText)
    for (let [i, { from, to }] of clips.entries()) {
      links[i].style.left = `${along(from, end) * 100}%`
      links[i].style.width = `${along(to - from, end) * 100}%`
    }
    total.textContent = timecode(seconds)
    show()
  }

  function show() {
    frame = 0
    let y = scrollY
    let at = along(y, end)
    // it's as wide as the track, so its own percent are the track's
    head.style.transform = `translateX(${at * 100}%)`
    now.textContent = timecode(at * seconds)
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

  window.addEventListener('scroll', () => (frame ||= requestAnimationFrame(show)), { passive: true, signal })
  // the body holds the footer too, which is part of how far the page scrolls
  let shape = new ResizeObserver(measure)
  shape.observe(document.body)
  // a phone's own bars change how much of the page you see, and not its shape
  window.addEventListener('resize', measure, { signal })
  signal.addEventListener('abort', () => {
    shape.disconnect()
    cancelAnimationFrame(frame)
  })
}

// Renders nothing itself: it runs the dock it's put in.
export const DockPlayer = clientEntry(import.meta.url, function DockPlayer(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.dock')!, signal))} />
})
