import { clientEntry, ref, type Handle } from 'remix/component'

// Ties words on the page to moments of the film beside them. A link with
// data-cue (and data-until), in seconds, takes the film there when it's
// pressed, and its [data-cue-part], or itself, is lit while that moment plays.
// Without JavaScript the link opens the film's file at the same moment.
function run(root: HTMLElement, signal: AbortSignal) {
  let player = root.querySelector<HTMLElement>('.film-player')!
  let video = player.querySelector<HTMLVideoElement>('[data-film-video]')!
  let scrub = player.querySelector<HTMLInputElement>('[data-film-scrub]')!
  let cues = [...root.querySelectorAll<HTMLAnchorElement>('[data-cue]')].map((link) => ({
    link,
    part: link.closest<HTMLElement>('[data-cue-part]') ?? link,
    from: Number(link.dataset.cue),
    until: Number(link.dataset.until),
  }))
  let frame = 0

  function light() {
    cancelAnimationFrame(frame)
    if (signal.aborted) return
    let on = player.dataset.state !== 'poster' && !video.ended
    root.toggleAttribute('data-lit', on)
    for (let { part, from, until } of cues) {
      let done = (video.currentTime - from) / (until - from)
      let now = on && done >= 0 && done < 1
      part.toggleAttribute('data-now', now)
      if (now) part.style.setProperty('--done', done.toFixed(3))
    }
    if (!video.paused) frame = requestAnimationFrame(light)
  }

  // the first lights up by itself, once, as it comes on the screen: these can be pressed
  let seen = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) return
    seen.disconnect()
    cues[0].part.toggleAttribute('data-try', player.dataset.state === 'poster')
  }, { rootMargin: '0px 0px -25%', threshold: 1 })
  seen.observe(cues[0].link)
  signal.addEventListener('abort', () => seen.disconnect())

  for (let { link, from } of cues) {
    link.addEventListener('click', (event) => {
      // a new tab is still a new tab
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      // the page only moves if most of the film is out of sight, so what you pressed stays where it was
      let { top, bottom, height } = video.getBoundingClientRect()
      if (Math.min(bottom, innerHeight) - Math.max(top, 0) < height * 0.6) player.scrollIntoView({ block: 'nearest' })
      scrub.value = String(from)
      scrub.dispatchEvent(new Event('input', { bubbles: true }))
      if (video.paused && player.dataset.state === 'paused') video.play().catch(() => {})
    }, { signal })
  }
  for (let type of ['playing', 'pause', 'seeked', 'ended']) video.addEventListener(type, light, { signal })
  // another tab was picked over this one
  document.addEventListener('change', () => root.getClientRects().length || video.pause(), { signal })
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
}

// Renders nothing itself: it runs the [data-cues] it's put in.
export const FilmCues = clientEntry(import.meta.url, function FilmCues(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('[data-cues]')!, signal))} />
})
