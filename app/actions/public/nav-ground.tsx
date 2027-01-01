import { clientEntry, ref, type Handle } from 'remix/component'

// Gives the home page's bar its ground once the wordmark has scrolled under it.
// Renders nothing itself: it marks the header it sits in.
export const NavGround = clientEntry(import.meta.url, function NavGround(_handle: Handle) {
  return () => (
    <span
      hidden
      mix={ref((node, signal) => {
        let header = node.closest('header')
        let word = document.getElementById('wordmark-slot')
        if (!header || !word) return
        let seen = new IntersectionObserver(
          ([word]) => header.toggleAttribute('data-ground', !word.isIntersecting && word.boundingClientRect.top < header.offsetHeight),
          { rootMargin: `-${header.offsetHeight}px 0px 0px` },
        )
        seen.observe(word)
        signal.addEventListener('abort', () => seen.disconnect())
      })}
    />
  )
})
