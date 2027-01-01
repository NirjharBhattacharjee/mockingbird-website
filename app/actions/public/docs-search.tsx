import { clientEntry, on, ref, type Handle } from 'remix/component'

import { type Entry, type Found, find } from './find.ts'
import { isPageShortcut } from './lib/events.ts'

// Search for the docs: a button, or "/" from anywhere on the page. The list of
// what's in them comes once, when it's first opened, and is searched right here.
export const DocsSearch = clientEntry(import.meta.url, function DocsSearch(handle: Handle) {
  let dialog: HTMLDialogElement
  let input: HTMLInputElement
  let entries: Entry[] | undefined
  let failed = false
  let found: Found[] = []

  async function load() {
    try {
      let response = await fetch('/search.json')
      if (!response.ok) throw new Error(String(response.status))
      entries = (await response.json()) as Entry[]
      failed = false
    } catch {
      failed = true
    }
    look()
  }

  function look() {
    found = entries ? find(entries, input.value) : []
    handle.update()
  }

  function open() {
    if (dialog.open) return
    dialog.showModal()
    input.select()
    if (!entries) load()
  }

  /** Down and up go through the results, and up from the first goes back to the words. */
  function move(e: KeyboardEvent) {
    // the page's own one-letter shortcuts wait until search is closed
    e.stopPropagation()
    let links = [...dialog.querySelectorAll<HTMLElement>('a')]
    let at = links.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      let to = e.key === 'ArrowDown' ? Math.min(at + 1, links.length - 1) : at - 1
      ;(links[to] ?? input).focus()
    } else if (e.key === 'Enter' && e.target === input) {
      e.preventDefault()
      links[0]?.click()
    } else if (e.key.length === 1 && at >= 0 && isPageShortcut(e)) input.focus()
  }

  function says() {
    if (failed) return 'Search didn’t load. Check your connection and open it again.'
    if (!input?.value.trim()) return 'A tool, a word, or what you want to do.'
    if (!entries) return 'Loading…'
    if (found[0]?.partly) return 'Nothing has all of those words. These come closest.'
    return found.length ? `${found.length} ${found.length === 1 ? 'result' : 'results'}` : 'Nothing here has that. Try another word for it.'
  }

  handle.queueTask(() => {
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== '/' || !isPageShortcut(e)) return
        e.preventDefault()
        open()
      },
      { signal: handle.signal },
    )
  })

  return () => (
    <>
      <button type="button" class="chip docs-search-button" aria-keyshortcuts="/" mix={on('click', open)}>
        <span aria-hidden="true" class="text-sky">
          [/]
        </span>
        search
      </button>
      <dialog
        class="docs-search"
        aria-label="Search the docs"
        mix={[
          ref((node) => void (dialog = node as HTMLDialogElement)),
          on<HTMLDialogElement, 'keydown'>('keydown', move),
          // a press outside it, or on a result
          on('click', (e) => {
            if (e.target === dialog || (e.target as Element).closest('a')) dialog.close()
          }),
        ]}
      >
        <div class="docs-search-box">
          <div class="docs-search-top">
            <input
              type="text"
              aria-label="Search the docs"
              placeholder="Search the docs"
              autocomplete="off"
              autocapitalize="off"
              spellcheck={false}
              enterkeyhint="go"
              mix={[ref((node) => void (input = node as HTMLInputElement)), on('input', look)]}
            />
            <button type="button" class="copy" mix={on('click', () => dialog.close())}>
              Close
            </button>
          </div>
          <p role="status">{says()}</p>
          <ul>
            {found.map((one) => (
              <li key={one.href}>
                <a href={one.href}>
                  <strong>{one.heading ?? one.title}</strong>
                  {one.heading && <span class="docs-search-where">{one.title}</span>}
                  <span class="docs-search-line">{one.line.map((piece, i) => (i % 2 ? <mark>{piece}</mark> : piece))}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  )
})
