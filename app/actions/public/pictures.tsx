import { clientEntry, ref, type Handle } from 'remix/component'

import { onTheme, prefersReducedMotion } from './lib/events.ts'
import { play, sample } from './lib/mosaic.ts'

/** The file of another flavour: /media/shots/editor-mocha-1600.avif → -latte-. */
const inFlavour = (address: string, to: string) => address.replace(/-(mocha|macchiato|frappe|latte)-(\d+\.)/g, `-${to}-$2`)

const loaded = (img: HTMLImageElement) => img.decode().catch(() => {})

// Runs every picture on the page (app/ui/picture.tsx). Each waits as a mosaic
// until it comes on screen, then sharpens. One with a file for each flavour
// follows the page's. With reduced motion they just change.
function run(signal: AbortSignal) {
  let still = prefersReducedMotion()
  let frames = [...document.querySelectorAll<HTMLElement>('.picture-frame')]

  /** Points a picture at the page's flavour. True when it changed. */
  function dress(frame: HTMLElement): boolean {
    let figure = frame.closest<HTMLElement>('[data-flavours]')
    let flavours = figure?.dataset.flavours?.split(' ') ?? []
    let now = document.documentElement.dataset.flavor ?? 'mocha'
    let to = flavours.includes(now) ? now : flavours[0]
    let img = frame.querySelector('img')
    if (!to || !img || inFlavour(img.src, to) === img.src) return false
    for (let source of frame.querySelectorAll('source')) source.srcset = inFlavour(source.srcset, to)
    img.src = inFlavour(img.src, to)
    return true
  }

  async function sharpen(frame: HTMLElement) {
    let img = frame.querySelector('img')
    if (!img) return
    await loaded(img)
    if (img.naturalWidth && !still) {
      let done = play(frame, sample(img), 'clear', signal)
      frame.removeAttribute('data-waiting')
      return done
    }
    frame.removeAttribute('data-waiting')
  }

  let seen = new IntersectionObserver(
    (entries) => {
      for (let { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        seen.unobserve(target)
        sharpen(target as HTMLElement)
      }
    },
    { threshold: 0.15 },
  )
  signal.addEventListener('abort', () => seen.disconnect())

  for (let frame of frames) {
    dress(frame)
    // what's on screen already stays as it is, and the hero's window has pixels
    // of its own coming
    if (still || frame.closest('.landing') || frame.getBoundingClientRect().top < innerHeight) continue
    frame.setAttribute('data-waiting', '')
    seen.observe(frame)
  }

  onTheme(() => {
    for (let frame of frames) {
      let { top, bottom } = frame.getBoundingClientRect()
      let onScreen = bottom > 0 && top < innerHeight
      if (dress(frame) && onScreen && !frame.hasAttribute('data-waiting')) sharpen(frame)
    }
  }, signal)
}

// Renders nothing itself. Going from one page to another keeps it running, so
// pages that link to each other give their path: it starts again when that changes
// (keys only count among children, hence the fragment).
export const Pictures = clientEntry(import.meta.url, function Pictures(handle: Handle<{ path?: string }>) {
  return () => (
    <>
      <span key={handle.props.path} hidden mix={ref((_node, signal) => run(signal))} />
    </>
  )
})
