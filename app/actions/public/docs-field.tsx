import { clientEntry, ref, type Handle } from 'remix/component'

import { createDocsField } from './lib/docs-field.ts'

// The quiet pixels behind the docs and the pages that answer a question. Renders nothing itself. Like Pictures, it
// starts again when the page's path changes.
export const DocsField = clientEntry(import.meta.url, function DocsField(handle: Handle<{ path: string }>) {
  return () => (
    <>
      <span key={handle.props.path} hidden mix={ref((_node, signal) => createDocsField(signal))} />
    </>
  )
})
