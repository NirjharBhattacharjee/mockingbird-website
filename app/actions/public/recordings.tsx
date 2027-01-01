import { clientEntry, ref, type Handle } from 'remix/component'

import { onTheme, prefersReducedMotion } from './lib/events.ts'

const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

// Plays the recordings of the editor (home/hands.tsx): the open tab's, and only
// while it's on screen. Nothing loads before that. With reduced motion or data
// saver the still stays, until somebody presses play or a step.
function run(root: HTMLElement, signal: AbortSignal) {
  let panels = [...root.querySelectorAll<HTMLElement>('[data-recording]')].map((el) => ({
    el,
    video: el.querySelector('video')!,
    toggle: el.querySelector<HTMLButtonElement>('[data-toggle]')!,
    steps: [...el.querySelectorAll<HTMLElement>('[data-step]')],
    starts: el.dataset.steps!.split(' ').map(Number),
  }))
  let tabs = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
  let narrow = matchMedia('(max-width: 1023px)')
  let codec = document.createElement('video').canPlayType('video/mp4; codecs="av01.0.08M.10"') ? 'av1' : 'h264'
  let wanted = !prefersReducedMotion() && !savesData()
  let onScreen = false

  /** The file for this screen and this flavour. A change of either goes on from the same moment. */
  function load({ el, video }: (typeof panels)[number]) {
    let { recording, version } = el.dataset
    let src = `/media/hands/${recording}-${narrow.matches ? 'phone' : 'wide'}-${root.dataset.flavor}.${codec}.mp4?v=${version}`
    if (video.getAttribute('src') === src) return
    let at = video.currentTime
    el.removeAttribute('data-shown')
    video.muted = true
    video.src = src
    if (at) video.currentTime = at
  }
  function settle() {
    for (let panel of panels) {
      let open = tabs.find((tab) => tab.checked)?.value === panel.el.dataset.recording
      if (open && onScreen && (wanted || panel.video.src)) load(panel)
      if (open && onScreen && wanted) panel.video.play().catch(() => {})
      else panel.video.pause()
    }
  }
  function dress() {
    // the flavours between show the dark recording, so its tabs and words are dark too
    root.dataset.flavor = document.documentElement.dataset.flavor === 'latte' ? 'latte' : 'mocha'
    settle()
  }

  for (let { el, video, toggle, steps, starts } of panels) {
    let show = () => {
      toggle.toggleAttribute('data-playing', !video.paused)
      toggle.setAttribute('aria-label', video.paused ? 'Play the recording' : 'Pause the recording')
    }
    let light = () => {
      let now = starts.findLastIndex((start) => video.currentTime >= start - 0.05)
      steps.forEach((step, i) => step.toggleAttribute('data-on', i === now))
    }
    for (let type of ['play', 'pause']) video.addEventListener(type, show, { signal })
    for (let type of ['timeupdate', 'seeked']) video.addEventListener(type, light, { signal })
    video.addEventListener('playing', () => el.setAttribute('data-shown', ''), { signal })
    toggle.addEventListener('click', () => {
      wanted = video.paused
      settle()
    }, { signal })
    steps.forEach((step, i) =>
      step.addEventListener('click', () => {
        wanted = true
        settle()
        video.currentTime = starts[i]
      }, { signal }),
    )
  }
  for (let tab of tabs) {
    tab.addEventListener('change', () => {
      let video = panels.find(({ el }) => el.dataset.recording === tab.value)?.video
      if (video?.src) video.currentTime = 0
      settle()
    }, { signal })
  }
  narrow.addEventListener('change', settle, { signal })
  onTheme(dress, signal)
  dress()

  let seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    settle()
  }, { threshold: 0.3 })
  let watch = () => seen.observe(root)
  if (document.readyState === 'complete') watch()
  else addEventListener('load', watch, { once: true, signal })
  signal.addEventListener('abort', () => {
    seen.disconnect()
    for (let { video } of panels) video.pause()
  })
}

// Renders nothing itself: it runs the window it's put in.
export const Recordings = clientEntry(import.meta.url, function Recordings(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('[data-recordings]')!, signal))} />
})
