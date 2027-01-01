import type { RemixNode } from 'remix/component'

import { RELEASE, whatsOut } from '../../release.ts'
import { breakable } from '../../ui/command.tsx'
import { Tabs } from '../../ui/layout.tsx'
import { install, links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'
import { CopyButton } from '../public/copy-button.tsx'
import { PickSystem } from '../public/pick-system.tsx'

const WAYS: { id: string; label: string; first: RemixNode; command: string; prompt?: string }[] = [
  {
    id: 'mac',
    label: 'Mac',
    first: 'Open Terminal and paste this. It uses Homebrew, and offers to install that if you don’t have it.',
    command: install.script,
    prompt: '$',
  },
  {
    id: 'linux',
    label: 'Linux',
    first: 'Install git, curl, unzip and ffmpeg 8 or newer with your package manager. Then paste this into a terminal.',
    command: install.script,
    prompt: '$',
  },
  { id: 'windows', label: 'Windows', first: 'Open PowerShell and paste this.', command: install.powershell, prompt: '>' },
  { id: 'agent', label: 'Ask your agent', first: 'Paste this to an agent that can run commands. It does the steps below for you.', command: install.agent },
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
    <Section id="install" title="Install it with one line" lede="Free, for macOS, Linux and Windows. Have about 3 GB of space ready.">
      <Tabs
        name="install"
        label="Your computer"
        tabs={WAYS.map(({ label, first, command, prompt }) => ({
          label,
          color: 'var(--green-ink)',
          body: (
            <>
              <p class="max-w-[65ch] text-soft">{first}</p>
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
            </>
          ),
        }))}
      />
      <PickSystem name="install" tabs={WAYS.map((way) => way.id)} />

      <div class="install-next">
        <ol>
          <li>
            <h3>Let it finish</h3>
            <p>It fetches the speech model and everything else it needs, and skips what you already have. Run the same line again to update.</p>
          </li>
          <li>
            <h3>
              Type <code>{install.setup}</code>
            </h3>
            <p>Do this in a new terminal window. It finds the agents you have and asks before it adds itself to each. Then restart your agent.</p>
          </li>
          <li>
            <h3>
              Type <code>mockingbird doctor</code>
            </h3>
            <p>It checks every part. If something’s missing, it says how to fix it.</p>
          </li>
        </ol>
        <figure>
          <pre tabIndex={0} aria-label="What mockingbird doctor prints">
            {DOCTOR.map(([part, found]) => (
              <>
                <span class="text-green">✓</span> {part.padEnd(24)}
                <span class="install-found">
                  {found}
                  {'\n'}
                </span>
              </>
            ))}
          </pre>
          <figcaption>Some of what doctor says on a Mac where everything works.</figcaption>
        </figure>
      </div>

      <p class="mt-10 max-w-[65ch] text-soft">
        {!RELEASE.editor && <>{whatsOut} </>}
        <a href={links.firstEdit} class="link">
          Make your first edit
        </a>
      </p>
    </Section>
  )
}
