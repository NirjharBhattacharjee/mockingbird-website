import { clientEntry, ref, type Handle } from 'remix/component'

import { wait } from './lib/events.ts'

async function copy(button: HTMLElement) {
  let label = button.querySelector('span')
  let text = button.parentElement?.querySelector('[data-text]')?.textContent
  if (!label || !text) return
  try {
    await navigator.clipboard.writeText(text)
    label.textContent = 'Copied'
  } catch {
    label.textContent = 'Copy failed'
  }
  await wait(1500)
  label.textContent = 'Copy'
}

/** Marks the heading you're reading in "On this page". */
function follow(signal: AbortSignal) {
  let links = [...document.querySelectorAll<HTMLAnchorElement>('.docs-contents a')]
  let headings = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
  let mark = () => {
    let at = headings.findLastIndex((heading) => heading && heading.getBoundingClientRect().top < innerHeight * 0.3)
    links.forEach((link, i) => (i === at ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')))
  }
  if (!links.length) return
  mark()
  addEventListener('scroll', mark, { passive: true, signal })
}

function listen(signal: AbortSignal) {
  // the page you picked in the menu is here, so the menu can go
  document.getElementById('docs-menu')?.hidePopover?.()
  follow(signal)
  document.addEventListener(
    'click',
    (e) => {
      let button = e.target instanceof Element && e.target.closest<HTMLElement>('[data-copy]')
      if (button) copy(button)
    },
    { signal },
  )
}

// The docs are drawn as plain HTML (app/docs-blocks.tsx), so their buttons have
// no code of their own. This listens for all of them, and renders nothing.
export const DocsActions = clientEntry(import.meta.url, function DocsActions(handle: Handle<{ path: string }>) {
  // a new key for every page, so going from one to the next starts this again
  // (keys only count among children, hence the fragment)
  return () => (
    <>
      <span key={handle.props.path} hidden mix={ref((_node, signal) => listen(signal))} />
    </>
  )
})
