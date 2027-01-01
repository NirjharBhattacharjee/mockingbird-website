// The pictures shown when someone shares a page: one for the home page, one for
// each group of docs pages. `bun run share` draws them into public/share.

import type { CreditId } from './credits.ts'

export interface Share {
  title: string
  line: string
  /** The app picture on it, by its name in content/media. */
  picture: string
  credit?: CreditId
  /** What the whole picture shows, for someone who can't see it. */
  alt: string
}

export const SHARE_SIZE = { width: 1200, height: 630 }

export const SHARES = {
  home: {
    title: 'The video editor you talk to',
    line: 'Free and open source',
    picture: 'charge',
    credit: 'charge',
    alt: 'mockingbird, the video editor you talk to: a film title that says CHARGE in glowing letters beside a robot, above its clips, voices and music on the timeline',
  },
  start: {
    title: 'Start here',
    line: 'Install it, connect your agent, ask for a video',
    picture: 'ask',
    alt: 'Start here, from the mockingbird docs, over the editor with a request for a trailer typed in',
  },
  editor: {
    title: 'The editor',
    line: 'Ask, watch it work, change it by hand',
    picture: 'editor',
    credit: 'sintel',
    alt: 'The editor, from the mockingbird docs, over the editor with a finished trailer on the timeline',
  },
  make: {
    title: 'Make something',
    line: 'What to say, and what you get back',
    picture: 'short',
    credit: 'tears',
    alt: 'Make something, from the mockingbird docs, beside a vertical short with big word-by-word captions',
  },
  tools: {
    title: 'The tools',
    line: 'What your agent can do with your footage',
    picture: 'colour-hex',
    credit: 'sintel',
    alt: 'The tools, from the mockingbird docs, beside a shot split between as shot and graded, with its colour controls under it',
  },
  help: {
    title: 'Help',
    line: 'How it works, and what to do when it doesn’t',
    picture: 'settings',
    credit: 'sintel',
    alt: 'Help, from the mockingbird docs, over the editor’s settings',
  },
  claude: {
    title: 'Edit video with Claude Code',
    line: 'One real edit, in steps',
    picture: 'fixes',
    credit: 'sintel',
    alt: 'Edit video with Claude Code, over the editor while the agent checks its own cut and lists three things to fix',
  },
  agents: {
    title: 'Bring your own agent',
    line: 'Codex, Cursor, Gemini CLI or OpenCode',
    picture: 'short',
    credit: 'tears',
    alt: 'Bring your own agent, beside a vertical short with big word-by-word captions in the editor',
  },
  mcp: {
    title: 'Video tools over MCP',
    line: 'Five real calls, shown',
    picture: 'working',
    credit: 'charge',
    alt: 'Video tools over MCP, over the editor while an agent uses its tools for music, the edit and a draft',
  },
  opensource: {
    title: 'Open source AI editors',
    line: 'Nine, with their sources',
    picture: 'spring',
    credit: 'spring',
    alt: 'Open source AI editors, over mockingbird’s editor with a finished piece cut from Spring',
  },
  local: {
    title: 'AI editing without uploads',
    line: 'What stays, what goes out',
    picture: 'captions',
    credit: 'tears',
    alt: 'AI editing without uploads, over the editor’s list of every word in a video',
  },
} satisfies Record<string, Share>

export type ShareName = keyof typeof SHARES
