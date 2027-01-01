import { clientEntry, on, ref, type Handle } from 'remix/component'

/** Moves the line to where the slider is. */
function place(slider: HTMLInputElement) {
  slider.parentElement!.style.setProperty('--at', `${slider.value}%`)
  slider.setAttribute('aria-valuetext', `${slider.value}% as it was, ${100 - Number(slider.value)}% changed`)
}

// The line across app/ui/compare.tsx: a real slider, laid unseen over both
// pictures, so a mouse, a finger, the arrow keys and a screen reader all move it.
export const Wipe = clientEntry(import.meta.url, function Wipe(handle: Handle<{ label: string; at: number }>) {
  return () => (
    <input
      type="range"
      min="0"
      max="100"
      defaultValue={String(handle.props.at)}
      autoComplete="off"
      aria-label={handle.props.label}
      // a browser can bring the page back with the slider where it was left
      mix={[ref((slider: HTMLInputElement) => place(slider)), on('input', (event) => place(event.currentTarget as HTMLInputElement))]}
    />
  )
})
