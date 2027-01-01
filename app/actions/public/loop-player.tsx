import { clientEntry, ref, type Handle } from 'remix/component'

import { createAlone } from './lib/alone.ts'

// Runs one silent film that plays by itself (Loop in app/ui/loop.tsx). Once you
// press its button, you decide.
function run(frame: HTMLElement, signal: AbortSignal) {
  let video = frame.querySelector<HTMLVideoElement>('[data-loop-video]')!
  let button = frame.querySelector<HTMLButtonElement>('[data-loop-toggle]')!
  let alone = createAlone(video, frame, signal)

  function show() {
    frame.toggleAttribute('data-playing', !video.paused)
    button.setAttribute('aria-label', video.paused ? 'Play' : 'Pause')
  }

  for (let type of ['play', 'pause']) video.addEventListener(type, show, { signal })
  button.addEventListener('click', () => alone.want(video.paused), { signal })
  alone.begin()
}

// Renders nothing itself: it runs the loop it's put in.
export const LoopPlayer = clientEntry(import.meta.url, function LoopPlayer(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.loop-frame')!, signal))} />
})
