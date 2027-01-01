import { clientEntry, ref, type Handle } from 'remix/component'

import { createAlone } from './lib/alone.ts'
import { clock, tenths, timecode } from './lib/clock.ts'

/** How far an arrow key goes, in seconds. */
const STEP = 5
/** How far a film goes before the page shows it, in seconds: about a frame of it, and two of the screen's. */
const SHOWS = 0.03

type State = 'poster' | 'preview' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed'

/** The states it moves in. */
const MOVING: State[] = ['preview', 'loading', 'playing']

const START: Partial<Record<State, string>> = { preview: 'With sound', loading: 'Loading', ended: 'Watch again', failed: "It didn't load. Try again" }

/** Writes `words` in it, unless it says so already. */
function say(el: HTMLElement, words: string) {
  if (el.textContent !== words) el.textContent = words
}

// Runs one film's controls (app/ui/film.tsx, or the app's window on the home
// page, which has its play button and its slider twice). The server draws them;
// this only sets what state they're in, and the styles do the rest.
//
// The window also has a light, silent copy of its film, the preview: it plays by
// itself once the window's pixels have landed, until someone asks for the film.
function run(player: HTMLElement, signal: AbortSignal) {
  let find = <T extends HTMLElement>(name: string) => player.querySelector<T>(`[data-film-${name}]`)
  let all = <T extends HTMLElement>(name: string) => [...player.querySelectorAll<T>(`[data-film-${name}]`)]
  let video = find<HTMLVideoElement>('video')!
  let scrubs = all<HTMLInputElement>('scrub')
  // only what moves with the film is told where it is: a style on the player
  // would be worked out again for everything in it
  let heads = all<HTMLElement>('head')
  let now = find<HTMLElement>('now')!
  let code = find<HTMLElement>('code')
  let start = find<HTMLButtonElement>('start')!
  let label = find<HTMLElement>('start-label')!
  let toggles = all<HTMLButtonElement>('toggle')
  let mute = find<HTMLButtonElement>('mute')!
  let captions = find<HTMLButtonElement>('captions')
  let full = find<HTMLButtonElement>('full')!
  let preview = find<HTMLVideoElement>('preview')
  let alone = preview && createAlone(preview, player, signal)
  let track = video.textTracks[0]
  let length = Number(scrubs[0].max)
  /** where the playhead stands while nothing plays, s */
  let rest = Number(scrubs[0].defaultValue)
  let write = now.dataset.filmNow === 'tenths' ? tenths : clock
  let state: State = 'poster'
  let frame = 0
  let shown = -1

  function become(next: State) {
    state = next
    player.dataset.state = next
    label.textContent = START[next] ?? 'Play'
    for (let toggle of toggles) toggle.setAttribute('aria-label', MOVING.includes(next) ? 'Pause' : 'Play')
    hush()
  }

  /** The sound's button says whether you hear anything. */
  function hush() {
    let silent = video.muted || state === 'preview'
    player.toggleAttribute('data-muted', silent)
    mute.setAttribute('aria-label', silent ? 'Turn the sound on' : 'Turn the sound off')
  }

  function show(time: number) {
    shown = time
    for (let scrub of scrubs) {
      scrub.value = String(time)
      scrub.setAttribute('aria-valuetext', `${clock(time)} of ${clock(length)}`)
    }
    for (let head of heads) head.style.setProperty('--at', String(time / length))
    say(now, write(time))
    if (code) say(code, timecode(time))
  }

  function follow() {
    if (signal.aborted || (state !== 'playing' && state !== 'preview')) return
    let time = state === 'preview' ? preview!.currentTime : video.currentTime
    if (Math.abs(time - shown) >= SHOWS) show(time)
    frame = requestAnimationFrame(follow)
  }

  async function play() {
    if (state === 'failed') video.load()
    if (state !== 'paused') {
      become('loading')
      show(video.currentTime)
    }
    alone?.want(false)
    // the big button is about to go, and the focus with it
    if (document.activeElement === start) toggles[0].focus({ preventScroll: true })
    try {
      await video.play()
    } catch (error) {
      // pausing before it has started is no failure
      if ((error as Error).name !== 'AbortError') become('failed')
    }
  }

  function flip() {
    if (state === 'preview') return alone!.want(false)
    if (!video.paused) return video.pause()
    // you stopped the preview: on from there, with sound
    if (state === 'poster' && preview?.currentTime) return seek(preview.currentTime)
    play()
  }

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

  // the app's window fills the screen with its film alone
  let filmOnly = full.dataset.filmFull === 'film'
  function fullScreen() {
    if (document.fullscreenElement) return document.exitFullscreen()
    if (state === 'preview') seek(preview!.currentTime)
    let what = filmOnly ? video : player
    if (what.requestFullscreen) return what.requestFullscreen()
    // an iPhone only fills the screen with the film itself
    ;(video as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
  }

  const on = (target: EventTarget, type: string, listener: (event: Event) => void, capture = false) =>
    target.addEventListener(type, listener, { signal, capture })

  captionsTo(captions?.getAttribute('aria-pressed') === 'true')
  show(rest)

  on(start, 'click', play)
  for (let toggle of toggles) on(toggle, 'click', flip)
  on(video, 'click', () => video.controls || flip())
  on(mute, 'click', () => {
    if (state === 'preview') seek(preview!.currentTime)
    else video.muted = !video.muted
  })
  on(full, 'click', fullScreen)
  if (captions) on(captions, 'click', () => captionsTo(track.mode !== 'showing'))
  for (let scrub of scrubs) on(scrub, 'input', () => seek(scrub.valueAsNumber))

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
    show(rest)
  })
  // the last of its files failed too, or the film stopped arriving
  let last = [...video.querySelectorAll('source')].at(-1)
  on(video, 'error', ({ target }) => {
    if (target === video || target === last) become('failed')
  }, true)
  on(video, 'volumechange', hush)
  if (preview && alone) {
    on(preview, 'playing', () => {
      if (state !== 'poster') return
      become('preview')
      follow()
    })
    on(preview, 'pause', () => state === 'preview' && become('poster'))
    // it goes on from the frame in the window's picture
    preview.currentTime = rest
    if (alone.wanted) addEventListener('load', () => (preview.preload = 'auto'), { once: true, signal })
    let landing = player.closest('.landing')
    if (!landing || landing.hasAttribute('data-landed')) alone.begin()
    else on(landing, 'landed', () => alone.begin())
  }
  on(document, 'fullscreenchange', () => {
    let filled = document.fullscreenElement === (filmOnly ? video : player)
    full.setAttribute('aria-label', filled ? 'Leave full screen' : 'Full screen')
    if (filmOnly) video.controls = filled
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

// For a page drawn as plain HTML (the docs), where a film can't bring its own:
// it runs every player there. A new path starts it again, as in pictures.tsx.
export const FilmPlayers = clientEntry(import.meta.url, function FilmPlayers(handle: Handle<{ path: string }>) {
  let start = (signal: AbortSignal) => {
    for (let player of document.querySelectorAll<HTMLElement>('.film-player')) run(player, signal)
  }
  return () => (
    <>
      <span key={handle.props.path} hidden mix={ref((_node, signal) => start(signal))} />
    </>
  )
})

// Renders nothing itself: it runs the player it's put in.
export const FilmPlayer = clientEntry(import.meta.url, function FilmPlayer(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.film-player')!, signal))} />
})
