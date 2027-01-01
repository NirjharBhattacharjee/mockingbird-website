import type { Handle } from 'remix/component'

import { toolHref } from '../../docs.ts'
import { RELEASE } from '../../release.ts'
import { type Tool, type ToolGroup, tools } from '../../tools.ts'
import { Section } from '../../ui/section.tsx'

type Vars = Record<string, string>

/** The four stages of the pixels' ring, in its order: what you get, and who does it. */
const JOBS: { name: string; hue: string; does: string; groups: ToolGroup[] }[] = [
  { name: 'See', hue: 'teal', does: 'It watches your footage, and writes down every word with its time.', groups: ['Watch and listen', 'Screen recordings'] },
  { name: 'Cut', hue: 'sky', does: 'It takes out the pauses, joins the clips and balances the sound.', groups: ['Cut', 'Sound'] },
  { name: 'Draw', hue: 'mauve', does: 'You get captions that follow your voice, and titles that move.', groups: ['Words', 'Motion and looks'] },
  { name: 'Grade', hue: 'peach', does: 'It measures the light and colour of a shot, and puts them right.', groups: ['Colour'] },
]

// The radio buttons turn the ring to a job: lib/pixel-field.ts listens to them.
export function Tools() {
  let out = tools().filter((tool) => !tool.isNew || RELEASE.editor)
  let soon = tools().length - out.length
  // whoever isn't on the ring
  let rest = out.filter((tool) => !JOBS.some((job) => job.groups.includes(tool.group)))
  return () => (
    <Section
      id="tools"
      title={`Your agent gets a crew of ${out.length}`}
      lede={`Each is a tool with one job. You never have to name one: ask for a video, and your agent picks who it needs.${soon ? ` The next release adds ${soon} more.` : ''}`}
    >
      <fieldset class="crew-parts">
        <legend class="sr-only">What the tools do</legend>
        {JOBS.map(({ name, hue, does, groups }, i) => {
          let crew = tools().filter((tool) => groups.includes(tool.group))
          return (
            <div style={{ '--part': `var(--${hue}-ink)` } as Vars}>
              <h3>
                <label>
                  <input type="radio" class="sr-only" name="tools" value={String(i)} checked={i === 0} />
                  {name}
                </label>
              </h3>
              <div class="crew-job">
                <p>{does}</p>
                <Names tools={crew.filter((tool) => out.includes(tool))} />
                {crew.some((tool) => !out.includes(tool)) && (
                  <>
                    <p class="crew-soon">With the next release</p>
                    <Names tools={crew.filter((tool) => !out.includes(tool))} />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </fieldset>
      <div class="crew-rest">
        <p>It also gets tips for each kind of video, and a check that everything works:</p>
        <Names tools={rest} />
      </div>
    </Section>
  )
}

function Names(handle: Handle<{ tools: Tool[] }>) {
  return () => (
    <ul class="crew-names">
      {handle.props.tools.map(({ name, summary }) => (
        <li>
          <a href={toolHref(name)} title={summary}>
            {name}
          </a>
        </li>
      ))}
    </ul>
  )
}
