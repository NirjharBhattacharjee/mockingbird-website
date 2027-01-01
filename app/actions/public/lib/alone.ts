// A silent film that plays by itself: only once the page has loaded, and only
// while it's on screen. With reduced motion or data saver it waits to be asked.

import { prefersReducedMotion } from './events.ts'

const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

export function createAlone(video: HTMLVideoElement, frame: HTMLElement, signal: AbortSignal) {
  let wanted = !prefersReducedMotion() && !savesData()
  let onScreen = false

  // the attribute alone is not enough everywhere, and a browser only lets a silent film start alone
  video.muted = true

  function settle() {
    if (wanted && onScreen) video.play().catch(() => {})
    else video.pause()
  }

  let seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    settle()
  }, { threshold: 0.25 })
  signal.addEventListener('abort', () => {
    seen.disconnect()
    video.pause()
  })

  return {
    get wanted() {
      return wanted
    },
    /** From now on it plays when it's on screen. */
    begin() {
      let watch = () => seen.observe(frame)
      if (document.readyState === 'complete') watch()
      else addEventListener('load', watch, { once: true, signal })
    },
    /** Somebody has decided whether it plays. */
    want(on: boolean) {
      wanted = on
      settle()
    },
  }
}
