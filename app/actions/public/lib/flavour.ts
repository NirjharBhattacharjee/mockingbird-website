import { THEME_EVENT, prefersReducedMotion, storage } from './events.ts'

const saved = storage('mb-flavor')

/** Turns the page to a flavour, with a wipe, and remembers it. */
export function turnTo(flavour: string) {
  let commit = () => {
    document.documentElement.dataset.flavor = flavour
    saved.set(flavour)
    window.dispatchEvent(new Event(THEME_EVENT))
  }
  if (!document.startViewTransition || prefersReducedMotion()) return commit()
  // Changing quickly skips the previous transition, which rejects its
  // promises. That's expected, so don't let it surface as an error.
  let transition = document.startViewTransition(commit)
  transition.ready.catch(() => {})
  transition.finished.catch(() => {})
}
