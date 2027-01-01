import type { Handle } from 'remix/component'

import { docPages } from '../../docs.ts'
import { type ToolGroup, tools } from '../../tools.ts'
import { Section } from '../../ui/section.tsx'
import { CrewRing } from '../public/crew-ring.tsx'

type Vars = Record<string, string>

/** The four stages of the pixels' ring, in its order, and who works in each. */
const PARTS: { name: string; hue: string; groups: ToolGroup[] }[] = [
  { name: 'See', hue: 'teal', groups: ['Watch and listen', 'Screen recordings'] },
  { name: 'Cut', hue: 'sky', groups: ['Cut', 'Sound'] },
  { name: 'Draw', hue: 'mauve', groups: ['Words', 'Motion and looks'] },
  { name: 'Grade', hue: 'peach', groups: ['Colour'] },
]

export function Tools() {
  // whatever isn't on the ring closes the credits
  let rest = [...new Set(tools().map((tool) => tool.group))].filter((group) => !PARTS.some((part) => part.groups.includes(group)))
  return () => (
    <Section
      id="tools"
      title={`Your agent gets a crew of ${tools().length}`}
      lede="Each is a tool with one job. You never have to name one: ask for a video, and your agent picks who it needs."
    >
      <fieldset class="crew-parts">
        <legend class="sr-only">Show the tools that</legend>
        {PARTS.map(({ name, hue }, i) => (
          <label style={{ '--part': `var(--${hue}-ink)` } as Vars}>
            <input type="radio" class="sr-only" name="tools" value={String(i)} checked={i === 0} />
            {name}
          </label>
        ))}
      </fieldset>
      <div class="crew">
        {PARTS.map(({ hue, groups }) => (
          <div class="crew-part" style={{ '--part': `var(--${hue}-ink)` } as Vars}>
            <Credits groups={groups} />
          </div>
        ))}
        <div class="crew-rest">
          <Credits groups={rest} />
        </div>
      </div>
      <CrewRing />
    </Section>
  )
}

/** What each tool does on the left, its name on the right, like the end of a film. */
function Credits(handle: Handle<{ groups: ToolGroup[] }>) {
  return () => {
    let pages = new Set(docPages().map((page) => page.href))
    let page = (name: string) => {
      let href = `/docs/tools/${name.replaceAll('_', '-')}`
      return pages.has(href) ? href : '/docs/tools'
    }
    return handle.props.groups.map((group) => (
      <section>
        <h3>{group}</h3>
        <dl>
          {tools()
            .filter((tool) => tool.group === group)
            .map(({ name, summary, isNew }) => (
              <div>
                <dt>
                  <a href={page(name)}>{name}</a>
                  {isNew && <small> next release</small>}
                </dt>
                <dd>{summary}</dd>
              </div>
            ))}
        </dl>
      </section>
    ))
  }
}
