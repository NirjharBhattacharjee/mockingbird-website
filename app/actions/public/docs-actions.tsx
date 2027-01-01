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

// The docs are drawn as plain HTML (app/docs-blocks.tsx), so their buttons have
// no code of their own. This listens for all of them, and renders nothing.
export const DocsActions = clientEntry(import.meta.url, function DocsActions(_handle: Handle) {
  return () => (
    <span
      hidden
      mix={ref((_node, signal) => {
        document.addEventListener(
          'click',
          (e) => {
            let button = e.target instanceof Element && e.target.closest<HTMLElement>('[data-copy]')
            if (button) copy(button)
          },
          { signal },
        )
      })}
    />
  )
})
