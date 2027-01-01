import { clientEntry, ref, type Handle } from 'remix/component'

import { clock } from './lib/clock.ts'
import { onTheme } from './lib/events.ts'
import { WORDS_EVENT } from './lib/quiet.ts'
import { createStoryCanvas } from './lib/story-canvas.ts'
import { createStoryClock } from './lib/story-clock.ts'
import { BEATS, LISTENS, LOOKS, REACH, type StoryData, chase, clamp01, clockAt, stepAt } from './lib/story.ts'

export interface StoryFiles {
  /** The edit, as numbers. */
  data: string
  /** Its pictures. The wall comes in two sizes. */
  film: string
  picks: string
  wall: { small: string; large: string }
  /** The stills again, bigger, 20 to a sheet. */
  closer: string[]
}

/** The same as in home/edit.css: otherwise the story is a plain list. */
const ROOM = '(prefers-reduced-motion: no-preference) and (min-height: 600px)'

const NARROW = '(max-width: 1099px)'

async function picture(src: string) {
  let img = new Image()
  img.src = src
  await img.decode()
  return img
}

// Runs the edit on the home page (home/edit.tsx). Its stage stands still while
// you scroll past, and how far you've come is the time in a real edit: the
// clock, the words, the agent's own steps and the picture all follow it.
function run(story: HTMLElement, files: StoryFiles, signal: AbortSignal) {
  // back to a plain list
  let give = () => story.removeAttribute('data-live')
  if (!matchMedia(ROOM).matches) return give()
  let stage = story.querySelector<HTMLElement>('.story-stage')!
  let beats = [...story.querySelectorAll<HTMLElement>('.story-beat')]
  let log = [...story.querySelectorAll<HTMLElement>('.story-step')]
  let canvas = story.querySelector<HTMLCanvasElement>('.story-picture')!
  let answer = story.querySelector<HTMLElement>('.story-answer')!
  let heard = story.querySelector<HTMLElement>('.story-heard')!
  let time = createStoryClock(story.querySelector<HTMLCanvasElement>('.story-clock')!)

  let data: StoryData | null = null
  let show: ReturnType<typeof createStoryCanvas> | null = null
  let p = 0
  let on = 0
  let step = -1
  let frame = 0
  let last = 0
  let near = false
  let stale = true
  /** how far down the screen it stands still, px */
  let top = 0

  /** How far you've scrolled through it, in beats. */
  function scrolled() {
    let box = story.getBoundingClientRect()
    return clamp01((top - box.top) / (box.height - stage.offsetHeight)) * REACH
  }

  function measure() {
    let box = stage.getBoundingClientRect()
    top = parseFloat(getComputedStyle(stage).top) || 0
    time.resize()
    // a beat that isn't on sits a little lower
    let under = (el: HTMLElement) => el.offsetTop + el.offsetHeight
    let clockEnds = under(stage.querySelector('.story-clock')!)
    let list = beats[0].parentElement!.offsetTop
    let words = beats.map((beat) => Math.max(clockEnds, list + under(beat)) + 22)
    stale = true
    if (!show) return
    show.resize({ width: box.width, height: box.height, words, narrow: matchMedia(NARROW).matches })
    let said = show.speech()
    Object.assign(heard.style, { top: `${said.y}px`, width: `${said.w}px`, height: `${said.h}px` })
    let cut = show.timeline()
    for (let [name, px] of Object.entries({ words: words[BEATS - 1], left: cut.left, bottom: cut.bottom, cut: cut.height })) {
      answer.style.setProperty(`--${name}`, `${Math.round(px)}px`)
    }
  }

  /** The background keeps clear of the words: here are others. */
  const reworded = () => stage.dispatchEvent(new Event(WORDS_EVENT))
  // and the last ones have gone
  story.querySelector('.story-beats')!.addEventListener('transitionend', reworded, { signal })

  function write(seconds: number) {
    let now = stepAt(data!.steps, seconds)
    if (now === step) return
    step = now
    // the newest at the bottom, like a log
    let first = Math.max(0, now - (log.length - 1))
    log.forEach((line, i) => {
      let it = first + i <= now ? data!.steps[first + i] : undefined
      line.toggleAttribute('data-now', first + i === now)
      line.querySelector('dt')!.textContent = it ? clock(it[0]) : ''
      line.querySelector('dd')!.textContent = it ? it[1] : ''
    })
    reworded()
  }

  /** What it heard is part of the picture: this says when, and where. */
  function hear(here: boolean) {
    if (heard.hidden !== here) return
    heard.hidden = !here
    reworded()
  }

  function tick(now: number) {
    frame = 0
    if (signal.aborted || !show || !near) return
    let dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    let goal = scrolled()
    let next = chase(p, goal, dt)
    let beat = Math.min(BEATS - 1, Math.floor(goal + 0.05))
    if (beat !== on) {
      beats[on].classList.remove('on')
      beats[(on = beat)].classList.add('on')
      reworded()
    }
    let seconds = clockAt(next)
    let moving = time.draw(clock(seconds))
    if (next !== p || stale) {
      p = next
      stale = false
      write(seconds)
      hear(p > LISTENS[0] && p < LOOKS[0] + 0.1)
      show.draw(p)
      end(p > 5.04)
    }
    if (p !== goal || moving) frame = requestAnimationFrame(tick)
    else last = 0
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function again() {
    stale = true
    wake()
  }

  // Point at the film, a word, a still or a clip to look closer: with a mouse
  // it's what's under it, on a touch screen what you tapped.
  let hand = { x: -1, y: -1 }
  let pointing = false
  function point(event: MouseEvent | null) {
    if (!show || (!event && !pointing)) return
    let box = stage.getBoundingClientRect()
    // not through the words and the buttons over the picture
    let to = event && (event.target === stage || event.target === canvas) ? { x: event.clientX - box.left, y: event.clientY - box.top } : null
    pointing = show.point(p, to)
    stage.style.cursor = pointing ? 'crosshair' : ''
    again()
  }
  stage.addEventListener(
    'pointermove',
    (event) => {
      // a page that scrolls under a still mouse says it moved
      if (event.pointerType === 'touch' || (event.clientX === hand.x && event.clientY === hand.y)) return
      hand = { x: event.clientX, y: event.clientY }
      point(event)
    },
    { signal, passive: true },
  )
  stage.addEventListener('pointerleave', (event) => event.pointerType !== 'touch' && point(null), { signal })
  // Safari's click doesn't say what it was made with, but the press before it does
  let touch = false
  stage.addEventListener('pointerdown', (event) => (touch = event.pointerType === 'touch'), { signal })
  stage.addEventListener('click', (event) => touch && point(event), { signal })

  // the last beat: the question, and the trailer
  let video = answer.querySelector<HTMLVideoElement>('[data-film-video]')!
  let says = answer.querySelector<HTMLElement>('[data-story-says]')!
  let yes = answer.querySelector<HTMLButtonElement>('[data-story-yes]')!
  function end(here: boolean) {
    if (stage.hasAttribute('data-end') === here) return
    stage.toggleAttribute('data-end', here)
    if (!here) video.pause()
  }
  // Tab goes to it from anywhere, so the story has to be there
  answer.addEventListener(
    'focusin',
    () => {
      if (stage.hasAttribute('data-end')) return
      story.querySelector('.story-stop:last-of-type')!.scrollIntoView({ block: 'start', behavior: 'instant' })
      p = scrolled()
      stale = true
      wake()
    },
    { signal },
  )
  function reply(said: 'yes' | 'no', text: string) {
    answer.dataset.said = said
    says.textContent = text
  }
  yes.addEventListener(
    'click',
    () => {
      reply('yes', 'Done. Making the full video took another minute.')
      answer.querySelector<HTMLButtonElement>('[data-film-toggle]')!.focus({ preventScroll: true })
      answer.querySelector<HTMLButtonElement>('[data-film-start]')!.click()
    },
    { signal },
  )
  answer.querySelector('[data-story-no]')!.addEventListener(
    'click',
    () => {
      reply('no', 'Then nothing is made, and the agent asks you what to change.')
      yes.textContent = 'Yes, make it'
      yes.focus({ preventScroll: true })
    },
    { signal },
  )

  async function load() {
    let wide = story.clientWidth * Math.min(devicePixelRatio, 2) > 1200
    let [it, film, wall, picks] = await Promise.all([
      fetch(files.data, { signal }).then((answer) => answer.json() as Promise<StoryData>),
      picture(files.film),
      picture(wide ? files.wall.large : files.wall.small),
      picture(files.picks),
    ])
    await document.fonts.ready
    data = it
    show = createStoryCanvas(canvas, it, { film, wall, picks }, files.closer, again)
    measure()
    p = scrolled()
    wake()
  }

  let approach = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      approach.disconnect()
      load().catch((error) => {
        if (signal.aborted) return
        console.error(error)
        give()
      })
    },
    { rootMargin: '120% 0px' },
  )
  approach.observe(story)
  let seen = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting
    if (!near) return
    // from wherever you came back to it
    p = scrolled()
    stale = true
    wake()
  })
  seen.observe(stage)
  let shape = new ResizeObserver(() => {
    measure()
    wake()
  })
  shape.observe(stage)
  for (let beat of beats) shape.observe(beat)
  window.addEventListener(
    'scroll',
    () => {
      if (!near) return
      point(null)
      wake()
    },
    { signal, passive: true },
  )
  onTheme(() => {
    time.restyle()
    show?.restyle()
    again()
  }, signal)
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame)
    for (let observer of [approach, seen, shape]) observer.disconnect()
  })
}

// Renders nothing itself: it runs the .story it's put in.
export const Story = clientEntry(import.meta.url, function Story(handle: Handle<{ files: StoryFiles }>) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('.story')!, handle.props.files, signal))} />
})
