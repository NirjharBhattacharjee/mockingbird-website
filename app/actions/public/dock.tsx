import { clientEntry, ref, type Handle } from 'remix/component'

import { timecode } from './lib/clock.ts'
import { along, clipAt, cut, readingTime, type Clip } from './lib/dock.ts'

/** How much of the first screen you scroll before the dock comes up. */
const COMES_UP = 0.3

// Runs the dock (app/ui/dock.tsx). It measures the page only when the page
// changes shape. While you scroll it reads how far, and moves the playhead.
function run(dock: HTMLElement, signal: AbortSignal) {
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
