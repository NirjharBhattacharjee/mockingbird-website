import { clientEntry, ref, type Handle } from 'remix/component'

import { STILL, windowStyle } from './lib/framing.ts'

// In #shorts, the wide film follows the short, and the window on it shows what
// the short is showing. The wide one loads when the short first plays.
function run(pair: HTMLElement, signal: AbortSignal) {
  let short = pair.querySelector<HTMLVideoElement>('[data-film-video]')!
  let wide = pair.querySelector<HTMLVideoElement>('[data-wide]')!
  let hole = pair.querySelector<HTMLElement>('.short-window')!
  let frame = 0

  const place = (time: number) => Object.assign(hole.style, windowStyle(time))

  function follow() {
    cancelAnimationFrame(frame)
    if (signal.aborted) return
    let time = short.ended ? STILL : short.currentTime
    let apart = Math.abs(wide.currentTime - time)
    let moving = !short.paused && !short.ended && short.readyState > 2
    if (!wide.seeking && apart > (moving ? 0.1 : 0.05)) wide.currentTime = time
    if (moving && wide.paused) wide.play().catch(() => {})
    if (!moving && !wide.paused) wide.pause()
    // a frame behind is fine, as long as the window fits the picture it's on
    place(wide.readyState > 1 && apart < 0.1 ? wide.currentTime : time)
    if (!short.paused) frame = requestAnimationFrame(follow)
  }

  wide.muted = true
  // the short's own controls do this for a keyboard
  hole.parentElement!.addEventListener('click', () => short.click(), { signal })
  for (let type of ['play', 'pause', 'ended', 'seeked']) short.addEventListener(type, follow, { signal })
  // it may have been on its way somewhere else when the short stopped
  wide.addEventListener('seeked', () => short.paused && follow(), { signal })
  signal.addEventListener('abort', () => wide.pause())
}

// Renders nothing itself: it runs the pair it's put in.
export const ShortWindow = clientEntry(import.meta.url, function ShortWindow(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.short-pair')!, signal))} />
})
