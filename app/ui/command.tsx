import type { Handle, RemixNode } from 'remix/component'

import { CopyButton } from '../actions/public/copy-button.tsx'

export interface CommandProps {
  /** One command a line. */
  command: string
  /** What's drawn before each line, and never copied. */
  prompt?: string
  label?: string
  /** A few words beside the button. */
  foot?: RemixNode
}

/** A line that can break after a slash, so an address wraps where it reads best. */
export const breakable = (line: string) => line.split(/(?<=\/)(?=\w)/).flatMap((part, i) => (i ? [<wbr />, part] : [part]))

/** A command to run, all of it in sight, with a button that copies it. */
export function Command(handle: Handle<CommandProps>) {
  return () => {
    let { command, foot, prompt = '$ ', label = 'Copy command' } = handle.props
    return (
      <>
        <pre class="border border-surface0 bg-mantle px-4 py-3 text-[0.875rem] leading-relaxed break-words whitespace-pre-wrap text-text">
          {command.split('\n').map((line, i) => (
            <>
              {i > 0 && '\n'}
              {prompt && <span class="text-green">{prompt}</span>}
              {breakable(line)}
            </>
          ))}
        </pre>
        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <CopyButton text={command} label={label} />
          {foot && <span class="text-[0.875rem] text-overlay">{foot}</span>}
        </div>
      </>
    )
  }
}
