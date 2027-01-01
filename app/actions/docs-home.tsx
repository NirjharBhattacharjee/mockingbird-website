import type { Handle } from 'remix/component'

import { docPages, toolHref } from '../docs.ts'
import type { Doc } from '../docs-markdown.ts'
import { TOOL_GROUPS, tools } from '../tools.ts'
import { Command } from '../ui/command.tsx'
import { DocsFrame } from '../ui/docs-frame.tsx'
import { MadeFrom } from '../ui/film.tsx'
import { Tabs } from '../ui/layout.tsx'
import { install, links } from '../ui/links.ts'
import { Picture } from '../ui/picture.tsx'
import { film } from '../films.ts'

/** The pages that end in a finished film, and how wide its still is drawn. The first is the big one, the second the tall one. */
const MADE = [
  { path: 'make/trailer', film: 'sintel-trailer', sizes: '(min-width: 1024px) 680px, calc(100vw - 2rem)' },
  { path: 'make/vertical-short', film: 'tears-short', sizes: '(min-width: 1024px) 320px, 40vw' },
  { path: 'make/one-look', film: 'spring-calm', sizes: '(min-width: 1024px) 330px, 60vw' },
  { path: 'make/moving-title', film: 'charge-title', sizes: '(min-width: 1024px) 330px, 60vw' },
]

/** The docs' first page, for three people: one without mockingbird, one with something to make, one looking up a tool. */
export function DocsHome(handle: Handle<{ doc: Doc }>) {
  return () => {
    let made = MADE.map((one) => ({ ...one, page: docPages().find((page) => page.path === one.path)! }))
    let jobs = docPages().filter((page) => page.group === 'make' && !made.some((one) => one.page === page))
    let help = docPages().filter((page) => page.group === 'help')
    return (
      <DocsFrame page={handle.props.doc} title="Docs · mockingbird, the video editor you talk to">
        <h1 class="docs-title">What do you want to do?</h1>

        <section class="docs-home-start">
          <div>
            <h2>Get it running</h2>
            <p>You need an agent, such as Claude Code, and this command. Then you ask for your first edit.</p>
            <ol>
              <li>
                <a href={links.getAgent}>Get an agent, if you don’t have one</a>
              </li>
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
          <p>Each of these was asked for in a few sentences. Open one to read the request and watch it.</p>
          <div class="docs-made">
            {made.map((one) => (
              <Picture name={`${one.film}-poster`} alt="" sizes={one.sizes} caption={<a href={one.page.href}>{one.page.nav}</a>} />
            ))}
          </div>
          <p class="docs-made-from">
            {made.map((one) => (
              <MadeFrom id={film(one.film).credit} />
            ))}
          </p>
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
