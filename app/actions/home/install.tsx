import type { Handle, RemixNode } from 'remix/component'

import { breakable } from '../../ui/command.tsx'
import { Tabs } from '../../ui/layout.tsx'
import { install, links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'
import { CopyButton } from '../public/copy-button.tsx'
import { PickSystem } from '../public/pick-system.tsx'

// How to open a terminal is the same here as in content/docs/start/install.md.
const SYSTEMS: { id: string; label: string; first: RemixNode; command: string; prompt: string }[] = [
  {
    id: 'mac',
    label: 'Mac',
    first: 'Press Cmd+Space, type Terminal and press Enter. Paste this in the window that opens, and press Enter again. It uses Homebrew, and offers to install that if you don’t have it.',
    command: install.script,
    prompt: '$',
  },
  {
    id: 'linux',
    label: 'Linux',
    first: 'Get git, curl, unzip and ffmpeg 8 or newer with your package manager. Then open a terminal, paste this and press Enter.',
    command: install.script,
    prompt: '$',
  },
  {
    id: 'windows',
    label: 'Windows',
    first: 'Open the Start menu, type PowerShell and press Enter. Paste this in the window that opens, and press Enter again. It needs an ordinary PC (x64, not ARM).',
    command: install.powershell,
    prompt: '>',
  },
]

// What `mockingbird doctor` printed for 1.0.0 on a Mac, the lines that matter most.
const DOCTOR: [string, string][] = [
  ['ffmpeg', '/opt/homebrew/bin/ffmpeg'],
  ['whisper-server', '/opt/homebrew/bin/whisper-server'],
  ['speech model', 'ggml-large-v3-q5_0.bin'],
  ['speech detection model', 'silero_vad.onnx'],
  ['Claude Code', 'has mockingbird'],
]

export function Install() {
  return () => (
    <Section
      id="install"
      title="Install it in three steps"
      lede="Free, for Mac, Linux and Windows. It takes about 3 GB of space, and a few minutes at your computer."
    >
      <Tabs
        name="install"
        label="Your computer"
        tabs={[
          ...SYSTEMS.map(({ id, label, first, command, prompt }) => ({
            label,
            color: 'var(--green-ink)',
            body: (
              <ol class="install-steps">
                <Step title="Install it" command={command} prompt={prompt}>
                  {first}
                </Step>
                <Step title="Connect your agent" command={install.setup} prompt={prompt}>
                  Open a new terminal window for this. It finds most agents, and asks before it adds itself to each. Then close your agent and open
                  it again.
                </Step>
                <Step title="Check it" command="mockingbird doctor" prompt={prompt} after={id === 'mac' && <Doctor />}>
                  It looks at every part. If something’s missing, it says how to fix it.
                </Step>
              </ol>
            ),
          })),
          {
            label: 'Ask your agent',
            color: 'var(--green-ink)',
            body: (
              <div class="install-steps">
                <Step title="Let your agent do it" command={install.agent}>
                  Paste this to an agent that can run commands, as Claude Code and Codex can. It does all three steps for you.
                </Step>
              </div>
            ),
          },
        ]}
      />
      <PickSystem name="install" tabs={SYSTEMS.map((system) => system.id)} />

      <p class="install-after">
        Everything there?{' '}
        <a href={links.firstEdit} class="link">
          Make your first edit
        </a>
      </p>
    </Section>
  )
}

/** What to do on the left, and what to type on the right. In a list it's a numbered step. */
function Step(handle: Handle<{ title: string; command: string; prompt?: string; after?: RemixNode; children?: RemixNode }>) {
  return () => {
    let { title, command, prompt, after, children } = handle.props
    let Tag = (prompt ? 'li' : 'div') as 'li'
    return (
      <Tag>
        <div>
          <h3>{title}</h3>
          <p>{children}</p>
        </div>
        <div class="install-type">
          <div class="install-line">
            <code>
              {prompt && (
                <span aria-hidden="true" class="install-prompt">
                  {prompt}{' '}
                </span>
              )}
              {breakable(command)}
            </code>
            <CopyButton text={command} label="Copy" />
          </div>
          {after}
        </div>
      </Tag>
    )
  }
}

const Doctor = () => () => (
  <figure>
    <pre tabIndex={0} aria-label="What mockingbird doctor prints">
      {DOCTOR.map(([part, found]) => (
        <>
          <span class="text-green">✓</span> {part.padEnd(24)}
          <span class="install-found">
            {found}
          </span>
          {'\n'}
        </>
      ))}
    </pre>
    <figcaption>Some of what it says on a Mac where everything works.</figcaption>
  </figure>
)
