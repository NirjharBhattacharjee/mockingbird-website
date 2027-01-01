import { clientEntry, ref, type Handle } from 'remix/component'

import { clock } from './lib/clock.ts'
import { prefersReducedMotion } from './lib/events.ts'

/** How long a wait of so many seconds takes here, in ms: a long one is longer, and none drags. */
const shorter = (seconds: number) => Math.min(700 + seconds * 24, 2800)
const TYPED = 16
const READ = 3400
const MARKS = ['·', '✢', '✶', '✻', '✶', '✢']

// Plays the conversation in #today again: each request is typed, and each answer
// comes in its turn, with the time it really took counting beside it. Everything
// is on the page to begin with. This only hides what hasn't come yet, and only
// while it plays, so without it, or with reduced motion, it's all there to read.
function run(root: HTMLElement, signal: AbortSignal) {
  let screen = root.querySelector<HTMLElement>('[data-replay-screen]')!
  let button = root.querySelector<HTMLButtonElement>('[data-replay-button]')!

  // when everything comes, in ms from the start
  let end = 300
  let turns = [...root.querySelectorAll<HTMLElement>('[data-turn]')].map((el) => {
    let typed = el.querySelector<HTMLElement>('[data-typed]')!
    let words = typed.textContent!
    let from = end
    let sent = from + words.length * TYPED + 350
    let last = { at: 0, ms: sent }
    // the real seconds into this turn, each with its moment here
    let marks = [last]
    let answers = [...el.querySelectorAll<HTMLElement>('[data-at]')].map((answer) => {
      let at = Number(answer.dataset.at)
      last = { at, ms: last.ms + shorter(at - last.at) }
      marks.push(last)
      return { el: answer, ms: last.ms }
    })
    end = last.ms + READ
    return { el, typed, words, from, sent, marks, answers, came: last.ms, asked: el.querySelector<HTMLElement>('[data-asked]')!, doing: el.querySelector<HTMLElement>('[data-doing]')!, done: el.querySelector<HTMLElement>('[data-done]')! }
  })
  end -= READ
  type Turn = (typeof turns)[number]

  /** The seconds into a turn at a moment of the replay, and the other way round. */
  const between = (x: number, [a, b]: [number, number], [c, d]: [number, number]) => (b === a ? d : c + ((d - c) * (x - a)) / (b - a))
  function secondsAt({ marks }: Turn, ms: number) {
    let i = Math.max(1, marks.findIndex((mark) => mark.ms >= ms))
    return between(Math.min(ms, marks[i].ms), [marks[i - 1].ms, marks[i].ms], [marks[i - 1].at, marks[i].at])
  }
  function momentOf({ marks }: Turn, at: number) {
    let i = Math.max(1, marks.findIndex((mark) => mark.at >= at))
    return between(at, [marks[i - 1].at, marks[i].at], [marks[i - 1].ms, marks[i].ms])
  }
  let files = [...root.querySelectorAll<HTMLElement>('[data-came]')].map((el) => {
    let [turn, at] = el.dataset.came!.split(' ').map(Number)
    return { el, ms: momentOf(turns[turn], at) }
  })

  let now = end
  let playing = false
  let onScreen = false
  /** Until somebody scrolls it, it follows what comes. */
  let follows = true
  let frame = 0
  let before = 0

  const shown = (el: HTMLElement, on: boolean) => el.toggleAttribute('data-coming', !on)

  function draw() {
    let bottom = 0
    let top = 0
    for (let turn of turns) {
      let { el, typed, words, from, sent, answers, came, asked, doing, done } = turn
      shown(asked, now >= from)
      let letters = Math.floor((now - from) / TYPED)
      let text = now >= sent ? words : words.slice(0, Math.max(0, letters))
      if (typed.textContent !== text) typed.textContent = text
      asked.toggleAttribute('data-typing', now >= from && now < sent)
      let next = answers.find((answer) => now < answer.ms)
      for (let answer of answers) shown(answer.el, now >= answer.ms)
      shown(done, now >= came)
      let waits = now >= sent && next !== undefined
      shown(doing, waits)
      if (waits) {
        doing.textContent = `${MARKS[Math.floor(now / 160) % MARKS.length]} ${doing.dataset.doing} (${clock(secondsAt(turn, now)).replace(/^0:0?/, '').replace(':', 'm ')}s)`
        doing.style.top = `${next!.el.offsetTop}px`
      }
      if (now < from) continue
      let latest = answers.findLast((answer) => now >= answer.ms)?.el ?? asked
      top = el.offsetTop + latest.offsetTop
      bottom = now >= came ? el.offsetTop + done.offsetTop + done.offsetHeight : top + latest.offsetHeight + (waits ? doing.offsetHeight : 0)
    }
    for (let { el, ms } of files) shown(el, now >= ms)
    if (!follows) return
    // the newest at the bottom, like a terminal, but never so far that its first line is gone
    let to = Math.max(0, Math.min(bottom + 20 - screen.clientHeight, top - 20))
    let way = to - screen.scrollTop
    screen.scrollTop = Math.abs(way) < 2 ? to : screen.scrollTop + way * 0.18
  }

  function tick(time: number) {
    frame = 0
    if (signal.aborted || !playing || !onScreen) return
    // a tab that was away doesn't jump ahead
    now += Math.min(time - before, 100)
    before = time
    if (now >= end + 600) return stop()
    draw()
    frame = requestAnimationFrame(tick)
  }
  function go() {
    if (frame || !playing || !onScreen) return
    before = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function start() {
    now = 0
    playing = follows = true
    root.setAttribute('data-replaying', '')
    button.textContent = 'Skip to the end'
    screen.scrollTop = 0
    draw()
    go()
  }
  function stop() {
    playing = false
    now = end
    draw()
    root.removeAttribute('data-replaying')
    button.textContent = 'Play it again'
  }

  button.addEventListener('click', () => (playing ? stop() : start()), { signal })
  for (let type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) screen.addEventListener(type, () => (follows = false), { signal, passive: true })

  let first = !prefersReducedMotion()
  let seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (onScreen && first) {
      first = false
      start()
    } else go()
  }, { threshold: 0.35 })
  seen.observe(screen)
  signal.addEventListener('abort', () => {
    seen.disconnect()
    cancelAnimationFrame(frame)
  })
}

// Renders nothing itself: it runs the terminal it's put beside.
export const Replay = clientEntry(import.meta.url, function Replay(_handle: Handle) {
  return () => <span hidden mix={ref((node, signal) => run((node as HTMLElement).closest<HTMLElement>('[data-replay]')!, signal))} />
})
