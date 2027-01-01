import { clientEntry, ref, type Handle } from 'remix/component'

import { wait } from './lib/events.ts'

/** What a copy button copies: the page at the address it has, or the text beside it. */
async function textFor(button: HTMLElement): Promise<Blob> {
  let text = button.parentElement?.querySelector('[data-text]')?.textContent ?? ''
  if (button.dataset.copy) {
    let response = await fetch(button.dataset.copy)
    if (!response.ok) throw new Error(String(response.status))
    text = await response.text()
  }
  return new Blob([text], { type: 'text/plain' })
}

async function copy(button: HTMLElement) {
  let label = button.querySelector('span')
  if (!label || button.dataset.said) return
  button.dataset.said = label.textContent
  try {
    // handed over before the text is here, or Safari says it wasn't you who asked
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': textFor(button) })])
    label.textContent = 'Copied'
  } catch {
    label.textContent = 'Copy failed'
  }
  await wait(1500)
  label.textContent = button.dataset.said
  delete button.dataset.said
}

/** Opens everything a page keeps folded, for developers, or closes it all again. */
function foldAll(button: HTMLElement) {
  let folds = [...document.querySelectorAll<HTMLDetailsElement>('.doc .fold')]
  let open = folds.some((fold) => !fold.open)
  for (let fold of folds) fold.open = open
  button.textContent = open ? 'Hide the details' : 'Show all the details'
}

/** A link or a search result that leads to the line that opens something opens it. */
function openTarget() {
  let fold = document.getElementById(decodeURIComponent(location.hash.slice(1)))?.closest<HTMLDetailsElement>('.doc .fold')
  if (fold) fold.open = true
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
  let menu = document.getElementById('docs-menu')
  // the page you picked in the menu is here, so the menu can go
  menu?.hidePopover?.()
  // beside the page it stays, with the page you're on in sight
  let here = menu?.querySelector('[aria-current]')
  if (menu && here) {
    let { top, bottom } = menu.getBoundingClientRect()
    let at = here.getBoundingClientRect()
    if (at.top < top || at.bottom > bottom) menu.scrollTop += at.top - (top + bottom) / 2
  }
  follow(signal)
  openTarget()
  addEventListener('hashchange', openTarget, { signal })
  document.addEventListener(
    'click',
    (e) => {
      let button = e.target instanceof Element && e.target.closest<HTMLElement>('[data-copy], [data-folds]')
      if (button) 'folds' in button.dataset ? foldAll(button) : copy(button)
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
