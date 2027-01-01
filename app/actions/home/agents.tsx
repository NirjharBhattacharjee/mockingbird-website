import { install } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'
import { Command } from '../../ui/command.tsx'

const AGENTS = ['Claude Code', 'Codex', 'Gemini CLI', 'OpenCode', 'Cursor', 'VS Code']

export function Agents() {
  return () => (
    <Section
      id="agents"
      title="Bring the agent you already use"
      lede="mockingbird has no AI model, key or account of its own. It gives the agent you already have an edit room."
    >
      <ul class="flex flex-wrap gap-x-10 gap-y-4 text-[clamp(1.25rem,2.6vw,2rem)] font-extrabold tracking-tight text-text">
        {AGENTS.map((name) => (
          <li>{name}</li>
        ))}
        <li class="text-overlay">and anything else that speaks MCP</li>
      </ul>
      <div class="mt-10 max-w-[44rem]">
        <p class="mb-4 text-soft">One command finds the ones you have and asks before it adds mockingbird to each:</p>
        <Command command={install.setup} />
      </div>
    </Section>
  )
}
