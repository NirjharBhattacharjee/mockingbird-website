import type { Handle } from 'remix/component'

import { docPages, toolHref } from '../docs.ts'
import type { Doc } from '../docs-markdown.ts'
import { TOOL_GROUPS, tools } from '../tools.ts'
import { Command } from '../ui/command.tsx'
import { DocsFrame } from '../ui/docs-frame.tsx'
import { Tabs } from '../ui/layout.tsx'
import { install, links } from '../ui/links.ts'

/** The docs' first page, for three people: one without mockingbird, one with something to make, one looking up a tool. */
export function DocsHome(handle: Handle<{ doc: Doc }>) {
  return () => {
    let jobs = docPages().filter((page) => page.group === 'make')
    let help = docPages().filter((page) => page.group === 'help')
    return (
      <DocsFrame page={handle.props.doc} title="Docs · mockingbird, the video editor you talk to">
        <h1 class="docs-title">What do you want to do?</h1>

        <section class="docs-home-start">
          <div>
            <h2>Get it running</h2>
            <p>It takes one command. Then you tell it which agent you use, and ask for your first edit.</p>
            <ol>
              <li>
                <a href={links.start}>Install mockingbird</a>
              </li>
              <li>
                <a href={links.firstEdit}>Make your first edit</a>
              </li>
              <li>
                <a href={links.editor}>Look around the editor</a>
              </li>
            </ol>
          </div>
          <div class="min-w-0">
            <Tabs
              name="docs-install"
              label="Your computer"
              tabs={[
                { label: 'Mac or Linux', body: <Command command={install.script} /> },
                { label: 'Windows', body: <Command command={install.powershell} prompt="> " /> },
              ]}
            />
          </div>
        </section>

        <section class="docs-home-make">
          <h2>Make something</h2>
          <ul>
            {jobs.map((page) => (
              <li>
                <a href={page.href}>{page.title}</a>
                <span>{page.description}</span>
              </li>
            ))}
          </ul>
        </section>

        <section class="docs-home-tools">
          <h2>Look up a tool</h2>
          <dl>
            {TOOL_GROUPS.map((group) => (
              <div>
                <dt>{group}</dt>
                <dd>
                  {tools()
                    .filter((one) => one.group === group)
                    .map((one) => (
                      <a href={toolHref(one.name)} title={one.summary}>
                        {one.name}
                      </a>
                    ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section class="docs-home-help">
          <h2>Get help</h2>
          <ul>
            {help.map((page) => (
              <li>
                <a href={page.href}>{page.title}</a>
              </li>
            ))}
          </ul>
        </section>
      </DocsFrame>
    )
  }
}
