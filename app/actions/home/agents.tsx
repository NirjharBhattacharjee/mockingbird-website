import type { Handle, RemixNode } from 'remix/component'

import { RELEASE } from '../../release.ts'
import { Command } from '../../ui/command.tsx'
import { install } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'
import { versioned } from '../../versioned.ts'

interface Agent {
  name: string
  /** Its logo in public/brand/agents, and whether it's one colour, to be drawn in the text's. */
  logo?: { file: string; plain?: boolean }
  /** Where to type it. */
  where: string
  command: string
  prompt?: string
  /** The same thing without `mockingbird setup`. */
  byHand?: { where: RemixNode; code: string }
  /** What it can and can't do in the editor. */
  editor: string
}

const inEditor = RELEASE.editor ? 'It also works inside the editor.' : 'It will also work inside the editor, which comes with the next release.'
const asTools = 'You keep talking to it where you do now. It isn’t in the editor’s own list of agents.'
const json = (config: object) => JSON.stringify(config, null, 2).replace(/\[\s+"mcp"\s+\]/, '["mcp"]')
const server = { command: 'mockingbird', args: ['mcp'] }
const servers = json({ mcpServers: { mockingbird: server } })
const DAY = 86_400

// The commands and files are the ones `mockingbird setup` writes: apps/daemon/src/agents.ts
// in mockingbird, where the long timeouts come from too.
const AGENTS: Agent[] = [
  {
    name: 'Claude Code',
    logo: { file: 'claude' },
    where: 'In Claude Code, add the plugin. It brings the tools, and guides for each kind of video.',
    command: install.plugin,
    prompt: '',
    byHand: { where: 'In a terminal, for the tools without the guides:', code: 'claude mcp add --scope user mockingbird -- mockingbird mcp' },
    editor: inEditor,
  },
  {
    name: 'Codex',
    logo: { file: 'codex', plain: true },
    where: 'In a terminal. It finds Codex and asks before it adds itself.',
    command: install.setup,
    byHand: {
      where: <>In <code>~/.codex/config.toml</code>:</>,
      code: `[mcp_servers.mockingbird]\ncommand = "mockingbird"\nargs = ["mcp"]\ntool_timeout_sec = ${DAY}`,
    },
    editor: asTools,
  },
  {
    name: 'Gemini CLI',
    logo: { file: 'gemini' },
    where: 'In a terminal. It finds Gemini CLI and asks before it adds itself.',
    command: install.setup,
    byHand: { where: <>In <code>~/.gemini/settings.json</code>:</>, code: json({ mcpServers: { mockingbird: { ...server, timeout: DAY * 1000 } } }) },
    editor: `${inEditor} Google asks for a paid API key, or Gemini Code Assist Standard or Enterprise.`,
  },
  {
    name: 'OpenCode',
    logo: { file: 'opencode', plain: true },
    where: 'In a terminal.',
    command: 'opencode mcp add mockingbird -- mockingbird mcp',
    editor: inEditor,
  },
  {
    name: 'Cursor',
    where: 'In a terminal. It finds Cursor and asks before it adds itself.',
    command: install.setup,
    byHand: { where: <>In <code>~/.cursor/mcp.json</code>:</>, code: servers },
    editor: asTools,
  },
  {
    name: 'VS Code',
    where: 'In a terminal. It finds VS Code and asks before it adds itself.',
    command: install.setup,
    byHand: { where: <>In your user <code>mcp.json</code>:</>, code: json({ servers: { mockingbird: { type: 'stdio', ...server } } }) },
    editor: asTools,
  },
  {
    name: 'Any other',
    where: 'Any agent that speaks MCP can use the tools. Most keep their servers in a JSON file like this:',
    command: servers,
    prompt: '',
    editor: RELEASE.editor
      ? 'The editor also takes agents that speak ACP, the Agent Client Protocol.'
      : 'The editor, in the next release, also takes agents that speak ACP, the Agent Client Protocol.',
  },
]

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
                <p>{agent.byHand.where}</p>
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
