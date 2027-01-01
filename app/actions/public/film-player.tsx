import { clientEntry, ref, type Handle } from 'remix/component'

import { clock } from './lib/clock.ts'

/** How far an arrow key goes, in seconds. */
const STEP = 5

type State = 'poster' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed'

const START: Partial<Record<State, string>> = { loading: 'Loading', ended: 'Watch again', failed: "It didn't load. Try again" }

// Runs one film's controls (app/ui/film.tsx). The server draws them; this only
// sets what state they're in, and film.css does the rest.
function run(player: HTMLElement, signal: AbortSignal) {
  let find = <T extends HTMLElement>(name: string) => player.querySelector<T>(`[data-film-${name}]`)
  let video = find<HTMLVideoElement>('video')!
  let scrub = find<HTMLInputElement>('scrub')!
  let now = find<HTMLElement>('now')!
  let start = find<HTMLButtonElement>('start')!
  let label = find<HTMLElement>('start-label')!
  let toggle = find<HTMLButtonElement>('toggle')!
  let mute = find<HTMLButtonElement>('mute')!
  let captions = find<HTMLButtonElement>('captions')
  let full = find<HTMLButtonElement>('full')!
  let track = video.textTracks[0]
  let length = Number(scrub.max)
  let state: State = 'poster'
  let frame = 0

  function become(next: State) {
    state = next
    player.dataset.state = next
    label.textContent = START[next] ?? 'Play'
    toggle.setAttribute('aria-label', next === 'playing' || next === 'loading' ? 'Pause' : 'Play')
  }

  function show(time: number) {
    scrub.value = String(time)
    scrub.setAttribute('aria-valuetext', `${clock(time)} of ${clock(length)}`)
    player.style.setProperty('--at', String(time / length))
    now.textContent = clock(time)
  }

  function follow() {
    if (signal.aborted || state !== 'playing') return
    show(video.currentTime)
    frame = requestAnimationFrame(follow)
  }

  async function play() {
    if (state === 'failed') video.load()
    if (state !== 'paused') become('loading')
    // the big button is about to go, and the focus with it
    if (document.activeElement === start) toggle.focus({ preventScroll: true })
    try {
      await video.play()
    } catch (error) {
      // pausing before it has started is no failure
      if ((error as Error).name !== 'AbortError') become('failed')
    }
  }

  const flip = () => (video.paused ? play() : video.pause())

  function seek(time: number) {
    video.currentTime = Math.max(0, Math.min(length, time))
    show(video.currentTime)
    if (state !== 'playing' && state !== 'paused') play()
  }

  function captionsTo(on: boolean) {
    if (!track || !captions) return
    track.mode = on ? 'showing' : 'disabled'
    captions.setAttribute('aria-pressed', String(on))
  }

  function fullScreen() {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (player.requestFullscreen) return player.requestFullscreen()
    // an iPhone only fills the screen with the film itself
    ;(video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
  }

  const on = (target: EventTarget, type: string, listener: (event: Event) => void, capture = false) =>
    target.addEventListener(type, listener, { signal, capture })

  captionsTo(captions?.getAttribute('aria-pressed') === 'true')
  show(0)

  on(start, 'click', play)
  on(toggle, 'click', flip)
  on(video, 'click', flip)
  on(mute, 'click', () => (video.muted = !video.muted))
  on(full, 'click', fullScreen)
  if (captions) on(captions, 'click', () => captionsTo(track.mode !== 'showing'))
  on(scrub, 'input', () => seek(scrub.valueAsNumber))

  on(video, 'playing', () => {
    become('playing')
    cancelAnimationFrame(frame)
    follow()
  })
  on(video, 'pause', () => {
    if (!video.ended) become(state === 'loading' ? 'poster' : 'paused')
  })
  on(video, 'ended', () => {
    become('ended')
    show(0)
  })
  // the last of its files failed too, or the film stopped arriving
  let last = [...video.querySelectorAll('source')].at(-1)
  on(video, 'error', ({ target }) => {
    if (target === video || target === last) become('failed')
  }, true)
  on(video, 'volumechange', () => {
    player.toggleAttribute('data-muted', video.muted)
    mute.setAttribute('aria-label', video.muted ? 'Turn the sound on' : 'Turn the sound off')
  })
  on(document, 'fullscreenchange', () => {
    full.setAttribute('aria-label', document.fullscreenElement === player ? 'Leave full screen' : 'Full screen')
  })
  // one film at a time: another one with sound started
  on(document, 'play', ({ target }) => {
    if (target !== video && target instanceof HTMLVideoElement && !target.loop) video.pause()
  }, true)

  const KEYS: Record<string, () => void> = {
    k: flip,
    ' ': flip,
    arrowleft: () => seek(video.currentTime - STEP),
    arrowright: () => seek(video.currentTime + STEP),
    m: () => mute.click(),
    c: () => captions?.click(),
    f: fullScreen,
  }
  on(player, 'keydown', (event) => {
    let e = event as KeyboardEvent
    let key = e.key.toLowerCase()
    // space presses the button you're on
    if (!KEYS[key] || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || (key === ' ' && e.target instanceof HTMLButtonElement)) return
    // the page has keys of its own
    e.preventDefault()
    e.stopPropagation()
    KEYS[key]()
  })
  signal.addEventListener('abort', () => video.pause())
  become('poster')
}

// Renders nothing itself: it runs the player it's put in.
export const FilmPlayer = clientEntry(import.meta.url, function FilmPlayer(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.film-player')!, signal))} />
})
