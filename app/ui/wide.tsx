import type { Handle, RemixNode } from 'remix/component'

/** What a picture inside <Wide> is drawn at, for the browser to pick a file by. */
export const WIDE_SIZES = '(min-width: 1400px) 1320px, (min-width: 1072px) calc(100vw - 2rem), 1040px'

/**
 * Something too wide for a phone to show whole, like the editor's timeline. On
 * a small screen it stays big enough to read, and you drag it sideways.
 */
export function Wide(handle: Handle<{ label: string; children?: RemixNode }>) {
  return () => (
    <div class="wide" role="group" aria-label={handle.props.label} tabIndex={0}>
      <div class="wide-inside">{handle.props.children}</div>
    </div>
  )
}
