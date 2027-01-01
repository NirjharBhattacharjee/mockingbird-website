import type { Handle, RemixNode } from 'remix/component'

import { RELEASE } from '../../release.ts'
import { breakable } from '../../ui/command.tsx'
import { Tabs } from '../../ui/layout.tsx'
import { install, links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'
import { CopyButton } from '../public/copy-button.tsx'
import { PickSystem } from '../public/pick-system.tsx'

const CODE = `code: v${RELEASE.version}`

// What the installer prints is from scripts/install.sh and install.ps1 in mockingbird.
// How to open a terminal is the same here as in content/docs/start/install.md.
const SYSTEMS: { id: string; label: string; first: string; also?: string; command: string; prompt: string; prints: string[] }[] = [
  {
    id: 'mac',
    label: 'Mac',
    first: 'Press Cmd+Space, type Terminal and press Enter. Paste this in the window that opens, and press Enter again. It needs a Mac with an Apple chip (M1 or newer).',
    also: 'It gets its parts with Homebrew, a free program for installing others. If you don’t have that, it offers to get it first, which asks for your Mac’s password and adds 5 to 15 minutes.',
    command: install.script,
    prompt: '$',
    prints: ['tools: Bun, whisper-cpp, ffmpeg', CODE, 'dependencies', 'models', 'Chrome'],
  },
  {
    id: 'linux',
    label: 'Linux',
    first: 'Get git, curl, unzip and ffmpeg (6 or newer) with your package manager. Then open a terminal, paste this and press Enter.',
    command: install.script,
    prompt: '$',
    prints: ['tools: Bun, ffmpeg', CODE, 'dependencies', 'models', 'Chrome'],
  },
  {
    id: 'windows',
    label: 'Windows',
    first: 'Open the Start menu, type PowerShell and press Enter. Paste this in the window that opens, and press Enter again. It needs an ordinary PC (x64, not ARM).',
    command: install.powershell,
    prompt: '>',
    prints: ['tools: Git, ffmpeg, Bun', CODE, 'dependencies', 'models and whisper-server', 'Chrome'],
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
      title="Get it running in four steps"
      lede="Free, for Mac, Linux and Windows. It takes about 3 GB of space, and a few minutes at your computer."
    >
      <Tabs
        name="install"
        label="Your computer"
        tabs={[
          ...SYSTEMS.map(({ id, label, first, also, command, prompt, prints }) => ({
            label,
            color: 'var(--green-ink)',
            body: (
              <ol class="install-steps">
                <li>
                  <div>
                    <h3>Have an agent</h3>
                    <p>mockingbird has no AI of its own. Your agent does the thinking, and uses mockingbird to edit.</p>
                  </div>
                  <div class="install-have">
                    <p>Already use Claude Code, Codex, Gemini CLI, OpenCode, Cursor or VS Code? Go on to the next step.</p>
                    <a href={links.getAgent} class="btn-ghost">
                      I don’t have one yet
                    </a>
                  </div>
                </li>
                <Step title="Install it" command={command} prompt={prompt} after={<Installer parts={prints} />}>
                  <p>{first}</p>
                  {also && <p>{also}</p>}
                </Step>
                <Step title="Connect your agent" command={install.setup} prompt={prompt}>
                  <p>
                    Open a new terminal window for this{id === 'linux' && ' (on Ubuntu and Debian, log out and in again first)'}. It finds the agents you
                    have, and asks if it may add itself. Type y and press Enter. Then close your agent and open it again.
                  </p>
                </Step>
                <Step title="Check it" command="mockingbird doctor" prompt={prompt} after={id === 'mac' && <Doctor />}>
                  <p>It looks at every part. If something’s missing, it says how to fix it.</p>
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
                  <p>Paste this to an agent that can run commands, as Claude Code and Codex can. It does the rest for you.</p>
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
          {children}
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

function Installer(handle: Handle<{ parts: string[] }>) {
  return () => (
    <figure>
      <pre tabIndex={0} aria-label="What the installer prints">
        {handle.props.parts.map((part) => (
          <>
            <span class="text-green">✓</span> {part}
            {'\n'}
          </>
        ))}
        {'\n'}
        <span class="text-green">All set.</span> mockingbird is installed.
      </pre>
      <figcaption>What you’ll see, one line at a time, with a clock while you wait. It takes a few minutes.</figcaption>
    </figure>
  )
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
