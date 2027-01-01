import { RELEASE, whatsOut } from '../../release.ts'
import { Command } from '../../ui/command.tsx'
import { Tabs } from '../../ui/layout.tsx'
import { install, links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

export function Install() {
  return () => (
    <Section
      id="install"
      title="Install it with one line"
      lede="For macOS, Linux and Windows. It needs about 3 GB, most of it for the model that turns speech into words."
    >
      <div class="max-w-[52rem]">
        <Tabs
          name="install"
          label="How to install it"
          tabs={[
            {
              label: 'macOS and Linux',
              body: (
                <>
                  <p class="mb-4 text-soft">Paste this into a terminal. On Linux you need git, curl, unzip and ffmpeg first.</p>
                  <Command command={install.script} foot="Run it again any time to update." />
                </>
              ),
            },
            {
              label: 'Windows',
              body: (
                <>
                  <p class="mb-4 text-soft">Paste this into PowerShell.</p>
                  <Command command={install.powershell} prompt="> " foot="Run it again any time to update." />
                </>
              ),
            },
            {
              label: 'Homebrew',
              body: (
                <>
                  <p class="mb-4 text-soft">On a Mac with Apple silicon: install it, then fetch the speech model and Chrome.</p>
                  <Command command={install.brew} label="Copy commands" foot="Update with brew upgrade mockingbird." />
                </>
              ),
            },
            {
              label: 'Ask your agent',
              body: (
                <>
                  <p class="mb-4 text-soft">Paste this to your agent. It installs mockingbird, checks it, and connects itself.</p>
                  <Command command={install.agent} prompt="" label="Copy request" />
                </>
              ),
            },
          ]}
        />
        <p class="mt-10 mb-4 text-soft">Then connect it to your agent:</p>
        <Command command={install.setup} foot="mockingbird doctor checks that everything works." />
        {!RELEASE.editor && <p class="mt-10 border-l-[3px] border-green pl-4 text-soft">{whatsOut}</p>}
        <p class="mt-8">
          <a href={links.start} class="link">
            Your first edit, step by step
          </a>
        </p>
      </div>
    </Section>
  )
}
