import type { Handle } from 'remix/component'

import { AGENTS } from '../../agents.ts'
import { Command } from '../../ui/command.tsx'
import { Section } from '../../ui/section.tsx'
import { versioned } from '../../versioned.ts'

export function Agents() {
  return () => (
    <Section
      id="agents"
      title="Bring the agent you already use"
      lede="mockingbird has no AI model, key or account of its own. Pick your agent, and here’s what to type once mockingbird is installed."
    >
      <div class="agents">
        <fieldset class="agent-names">
          <legend class="sr-only">Your agent</legend>
          {AGENTS.map(({ name, logo }, i) => (
            <label>
              <input type="radio" class="sr-only" name="agent" value={String(i)} checked={i === 0} />
              {name}
              {logo && <Logo {...logo} />}
            </label>
          ))}
        </fieldset>
        {AGENTS.map((agent) => (
          <div class="agent">
            <p>{agent.where}</p>
            <Command command={agent.command} prompt={agent.prompt} label={agent.command.includes('\n') ? 'Copy it' : undefined} />
            {agent.byHand && (
              <details>
                <summary>Or add it by hand</summary>
                <p>{agent.byHand.where.split('`').map((words, i) => (i % 2 ? <code>{words}</code> : words))}</p>
                <Command command={agent.byHand.code} prompt={agent.byHand.code.startsWith('claude') ? undefined : ''} label="Copy it" />
              </details>
            )}
            <p class="agent-editor">{agent.editor}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Logo(handle: Handle<{ file: string; plain?: boolean }>) {
  return () => {
    let { file, plain } = handle.props
    let src = versioned(`/brand/agents/${file}.svg`)
    return plain ? (
      <span class="agent-logo" aria-hidden="true" style={{ mask: `url(${src}) center / contain no-repeat`, background: 'currentColor' }} />
    ) : (
      <img class="agent-logo" src={src} alt="" width="32" height="32" loading="lazy" />
    )
  }
}
