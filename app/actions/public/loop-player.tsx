import { clientEntry, ref, type Handle } from 'remix/component'

import { prefersReducedMotion } from './lib/events.ts'

const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

// Runs one silent film that plays by itself (Loop in app/ui/loop.tsx): only
// once the page has loaded, and only while it's on screen. With reduced motion
// or data saver it waits to be asked. Once you press its button, you decide.
function run(frame: HTMLElement, signal: AbortSignal) {
  let video = frame.querySelector<HTMLVideoElement>('[data-loop-video]')!
  let button = frame.querySelector<HTMLButtonElement>('[data-loop-toggle]')!
  let wanted = !prefersReducedMotion() && !savesData()
  let onScreen = false

  // the attribute alone is not enough everywhere, and a browser only lets a silent film start alone
  video.muted = true

  function settle() {
    let moving = wanted && onScreen
    if (moving) video.play().catch(() => {})
    else video.pause()
  }
  function show() {
    frame.toggleAttribute('data-playing', !video.paused)
    button.setAttribute('aria-label', video.paused ? 'Play' : 'Pause')
  }

  for (let type of ['play', 'pause']) video.addEventListener(type, show, { signal })
  button.addEventListener('click', () => {
    wanted = video.paused
    settle()
  }, { signal })

  let seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    settle()
  }, { threshold: 0.25 })
  let watch = () => seen.observe(frame)
  if (document.readyState === 'complete') watch()
  else addEventListener('load', watch, { once: true, signal })
  signal.addEventListener('abort', () => {
    seen.disconnect()
    video.pause()
  })
}

// Renders nothing itself: it runs the loop it's put in.
export const LoopPlayer = clientEntry(import.meta.url, function LoopPlayer(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.loop-frame')!, signal))} />
})
