import { clientEntry, on, type Handle } from 'remix/component'

import { isPageShortcut, onTheme } from './lib/events.ts'
import { turnTo } from './lib/flavour.ts'

type Flavor = 'mocha' | 'macchiato' | 'frappe' | 'latte'
const FLAVORS: Flavor[] = ['mocha', 'macchiato', 'frappe', 'latte']
const LABELS: Record<Flavor, string> = { mocha: 'Mocha', macchiato: 'Macchiato', frappe: 'Frappé', latte: 'Latte' }

function currentFlavor(): Flavor {
  let f = document.documentElement.dataset.flavor as Flavor | undefined
  return f && FLAVORS.includes(f) ? f : 'mocha'
}

// Cycles the Catppuccin flavor. Also owns the page-wide letter shortcuts: T
// for the flavor, and the nav links marked with data-key ("[d] Docs").
// A second one on a page passes keys={false}, so a key press counts once.
export const FlavorButton = clientEntry(import.meta.url, function FlavorButton(handle: Handle<{ keys?: boolean }>) {
  let flavor: Flavor = 'mocha'

  function apply(next: Flavor) {
    // Track the target right away: the DOM only changes once the transition
    // callback runs, and a quick second press must build on this one.
    flavor = next
    turnTo(next)
  }

  function cycle() {
    apply(FLAVORS[(FLAVORS.indexOf(flavor) + 1) % FLAVORS.length])
  }

  handle.queueTask(() => {
    flavor = currentFlavor()
    handle.update()
    onTheme(() => {
      flavor = currentFlavor()
      handle.update()
    }, handle.signal)
    if (handle.props.keys === false) return
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.repeat || !isPageShortcut(e)) return
        let key = e.key.toLowerCase()
        if (key === 't') return cycle()
        document.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)?.click()
      },
      { signal: handle.signal },
    )
  })

  return () => (
    <span class="flex items-center gap-2">
      <button type="button" title="Change the flavour (T)" class="chip" aria-keyshortcuts="t" mix={on('click', cycle)}>
        <span aria-hidden="true" class="nav-key">
          [t]
        </span>
        <span aria-hidden="true" class="grid grid-cols-2 gap-px">
          <i class="block size-[5px] bg-sky" />
          <i class="block size-[5px] bg-mauve" />
          <i class="block size-[5px] bg-peach" />
          <i class="block size-[5px] bg-green" />
        </span>
        <span>
          <span class="sr-only">Flavour: </span>
          {LABELS[flavor]}
        </span>
      </button>
    </span>
  )
})
