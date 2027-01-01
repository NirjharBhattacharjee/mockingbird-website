import { clientEntry, ref, type Handle } from 'remix/component'

import { systemOf } from './lib/system.ts'

// Picks the visitor's own system among the install tabs, unless they already
// picked one. Renders nothing itself: `tabs` is the order of the radio buttons.
export const PickSystem = clientEntry(import.meta.url, function PickSystem(handle: Handle<{ name: string; tabs: string[] }>) {
  return () => (
    <span
      hidden
      mix={ref(() => {
        let { name, tabs } = handle.props
        let radios = document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)
        let mine = radios[tabs.indexOf(systemOf(navigator.userAgent) ?? '')]
        if (mine && radios[0].checked) mine.checked = true
      })}
    />
  )
})
