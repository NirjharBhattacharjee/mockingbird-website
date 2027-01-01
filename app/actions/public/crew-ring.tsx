import { clientEntry, ref, type Handle } from 'remix/component'

// Beside the credits of #tools, the pixels' ring turns to whoever you're reading
// about. The four radio buttons are what it listens to (lib/pixel-field.ts):
// scrolling checks the one whose part is mid-screen, and choosing one scrolls
// there. On a narrow screen there's no ring beside the credits, and the
// stylesheet shows only the chosen part.
function run(signal: AbortSignal) {
  let wide = matchMedia('(min-width: 1024px)')
  let radios = [...document.querySelectorAll<HTMLInputElement>('#tools input[name="tools"]')]
  let parts = [...document.querySelectorAll<HTMLElement>('#tools .crew-part')]
  // the part a choice is scrolling to: the ones it passes stay out of it
  let going: number | null = null
  let following = false

  function follow() {
    if (!wide.matches) return
    let at = Math.max(0, parts.findLastIndex((part) => part.getBoundingClientRect().top < innerHeight / 2))
    if (going !== null && going !== at) return
    going = null
    if (radios[at].checked) return
    radios[at].checked = true
    following = true
    radios[at].dispatchEvent(new Event('change', { bubbles: true }))
    following = false
  }

  for (let [i, radio] of radios.entries()) {
    radio.addEventListener(
      'change',
      () => {
        if (following || !wide.matches) return
        going = i
        parts[i].scrollIntoView({ block: 'center' })
      },
      { signal },
    )
  }
  let letGo = () => (going = null)
  for (let hand of ['wheel', 'touchmove', 'keydown']) window.addEventListener(hand, letGo, { passive: true, signal })
  window.addEventListener('scroll', follow, { passive: true, signal })
  follow()
}

// Renders nothing itself.
export const CrewRing = clientEntry(import.meta.url, function CrewRing(_handle: Handle) {
  return () => <span hidden mix={ref((_node, signal) => run(signal))} />
})
