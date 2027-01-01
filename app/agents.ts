// How to connect each agent: what the home page shows, and what a docs page
// writes as <!-- agent: Codex -->. Say it here, and both have it.

import { RELEASE } from './release.ts'
import { install } from './ui/links.ts'

export interface Agent {
  name: string
  /** Its logo in public/brand/agents, and whether it's one colour, to be drawn in the text's. */
  logo?: { file: string; plain?: boolean }
  /** Where to type it. */
  where: string
  command: string
  prompt?: string
  /** The same thing without `mockingbird setup`. In `where`, a file's name is between backticks. */
  byHand?: { where: string; code: string }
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
export const AGENTS: Agent[] = [
  {
    name: 'Claude Code',
    logo: { file: 'claude' },
    where: 'In a terminal. It finds Claude Code and asks before it adds itself.',
    command: install.setup,
    byHand: { where: 'In Claude Code, these two lines add mockingbird’s plugin. Do this or the line above, not both, or every tool is there twice:', code: install.plugin },
    editor: inEditor,
  },
  {
    name: 'Codex',
    logo: { file: 'codex', plain: true },
    where: 'In a terminal. It finds Codex and asks before it adds itself.',
    command: install.setup,
    byHand: {
      where: 'In `~/.codex/config.toml`:',
      code: `[mcp_servers.mockingbird]\ncommand = "mockingbird"\nargs = ["mcp"]\ntool_timeout_sec = ${DAY}`,
    },
    editor: asTools,
  },
  {
    name: 'Gemini CLI',
    logo: { file: 'gemini' },
    where: 'In a terminal. It finds Gemini CLI and asks before it adds itself.',
    command: install.setup,
    byHand: { where: 'In `~/.gemini/settings.json`:', code: json({ mcpServers: { mockingbird: { ...server, timeout: DAY * 1000 } } }) },
    editor: `${inEditor} Google asks for a paid API key, unless you already have Gemini Code Assist Standard or Enterprise.`,
  },
  {
    name: 'OpenCode',
    logo: { file: 'opencode', plain: true },
    where: 'In a terminal.',
    command: 'opencode mcp add mockingbird --global -- mockingbird mcp',
    editor: inEditor,
  },
  {
    name: 'Cursor',
    where: 'In a terminal. It finds Cursor and asks before it adds itself.',
    command: install.setup,
    byHand: { where: 'In `~/.cursor/mcp.json`:', code: servers },
    editor: asTools,
  },
  {
    name: 'VS Code',
    where: RELEASE.editor
      ? 'In a terminal. It finds VS Code and asks before it adds itself.'
      : `On a Mac, in a terminal. Version ${RELEASE.version} doesn’t find VS Code on Linux or Windows, so there, add it by hand.`,
    command: install.setup,
    byHand: { where: 'In your user `mcp.json`:', code: json({ servers: { mockingbird: { type: 'stdio', ...server } } }) },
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

/** An agent's steps as Markdown, for a docs page. */
export function agentSteps(name: string): string | undefined {
  let agent = AGENTS.find((one) => one.name === name)
  if (!agent) return
  let code = (text: string) => `\`\`\`${text.startsWith('{') ? 'json' : text.startsWith('[') ? 'toml' : 'sh'}\n${text}\n\`\`\``
  let { where, command, byHand, editor } = agent
  return [where, code(command), ...(byHand ? [`Or add it by hand. ${byHand.where}`, code(byHand.code)] : []), editor].join('\n\n')
}
