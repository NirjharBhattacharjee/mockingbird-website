import { clientEntry, ref, type Handle } from 'remix/component'

import { onTheme } from './lib/events.ts'
import { turnTo } from './lib/flavour.ts'

// The four slices of #flavours are radio buttons: choosing one turns the page,
// and the T key chooses the slice.
function run(signal: AbortSignal) {
  let radios = [...document.querySelectorAll<HTMLInputElement>('#flavours input[name="flavour"]')]
  let sync = () => {
    for (let radio of radios) radio.checked = radio.value === document.documentElement.dataset.flavor
  }
  for (let radio of radios) {
    radio.addEventListener('change', () => turnTo(radio.value), { signal })
    // A press gives the radio button focus, and the browser scrolls the page to
    // it. The slice is as tall as the screen, so choose it without moving.
    radio.closest('label')!.addEventListener(
      'click',
      (e) => {
        if (e.target === radio) return
        e.preventDefault()
        radio.focus({ preventScroll: true })
        if (!radio.checked) radio.click()
      },
      { signal },
    )
  }
  onTheme(sync, signal)
  sync()
}

// Renders nothing itself.
export const FlavourSlices = clientEntry(import.meta.url, function FlavourSlices(_handle: Handle) {
  return () => <span hidden mix={ref((_node, signal) => run(signal))} />
})
