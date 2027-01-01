import type { Handle } from 'remix/component'

import { AGENTS } from '../../agents.ts'
import { Command } from '../../ui/command.tsx'
import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'
import { versioned } from '../../versioned.ts'

export function Agents() {
  return () => (
    <Section
      id="agents"
      title="You need an agent"
      lede="An agent is a program with AI that can do things on your computer, not only chat. It listens and decides, and mockingbird does the editing."
    >
      <div class="agents-two">
        <div class="agents-none">
          <h3>Don’t have one? Start with Claude Code</h3>
          <p>
            It made the videos on this page. Its maker, Anthropic, asks for a paid plan or account. What any agent costs is between you and its maker:
            mockingbird itself is free.
          </p>
          <p>A chat on a website won’t do, because it can’t reach the videos on your computer.</p>
          <a href={links.claudeCode} class="btn-primary">
            Get Claude Code
          </a>
        </div>
        <div class="agents">
          <h3>Have one? Type this once mockingbird is installed</h3>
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
