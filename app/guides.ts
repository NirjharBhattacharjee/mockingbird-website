// Pages that answer one question each, for someone who may never have heard of
// mockingbird. Every one is a Markdown file: content/guides/mcp.md says at its
// top what its address is, and the rest comes from there:
//
//   ---
//   path: /video-editing-mcp-server
//   order: 30                  (its place in the footer)
//   title: The question, as the page's heading
//   search: What a search engine shows as its title, under 60 characters
//   description: What it shows under that, under 155 characters
//   nav: What the footer and the breadcrumbs call it
//   share: mcp                 (its picture in app/share.ts)
//   checked: "2027-01-01"      (the day everything on it was last checked)
//   answer: The short answer, first on the page.
//   ---
//
// It can show what a docs page can (app/docs-blocks.tsx), and a film on a line of
// its own: ![caption](film:sintel-trailer). <!-- agent: Codex --> becomes the steps
// to connect that agent, and <!-- release --> says what's out.

import { readdirSync, readFileSync } from 'node:fs'

import { agentSteps } from './agents.ts'
import { renderMarkdown } from './docs-markdown.ts'
import { whatsOut } from './release.ts'
import type { ShareName } from './share.ts'

export interface Guide {
  path: string
  order: number
  title: string
  search: string
  description: string
  nav: string
  share: ShareName
  checked: string
  answer: string
  /** Its Markdown, without the front matter. */
  body: string
}

/** A heading and what's under it: HTML, and films between it. */
export interface GuideSection {
  heading: string
  parts: (string | { film: string; caption: string })[]
}

const folder = new URL('../content/guides/', import.meta.url)

export function parseGuide(source: string): Guide {
  let [, top, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!
  body = body
    .replace(/<!--\s*release\s*-->/g, whatsOut)
    .replace(/<!--\s*agent:\s*(.+?)\s*-->/g, (_, name: string) => {
      let steps = agentSteps(name)
      if (!steps) throw new Error(`There's no agent called "${name}" in app/agents.ts`)
      return steps
    })
  return { ...(Bun.YAML.parse(top) as Omit<Guide, 'body'>), body: body.trim() }
}

const readGuides = () =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parseGuide(readFileSync(new URL(file, folder), 'utf8')))
    .sort((a, b) => a.order - b.order)

const atStart = readGuides()

/** Every one, in order. While developing, a reload shows what you just wrote. */
export const guides = (): Guide[] => (process.env.NODE_ENV === 'development' ? readGuides() : atStart)

export const guideAt = (path: string) => guides().find((one) => one.path === path)

export const FILM = /^!\[([^\]]*)\]\(film:([\w-]+)\)$/m

export async function drawGuide({ body }: Guide): Promise<{ sections: GuideSection[]; problems: string[] }> {
  let problems: string[] = []
  let draw = async (markdown: string) => {
    let drawn = await renderMarkdown(markdown)
    problems.push(...drawn.problems)
    return drawn.html
  }
  let sections: GuideSection[] = []
  for (let text of body.split(/^(?=## )/m)) {
    let [, heading = '', rest] = text.match(/^(## .*\n)?([\s\S]*)$/)!
    let bits = rest.split(FILM)
    let parts: GuideSection['parts'] = []
    for (let i = 0; i < bits.length; i += 3) {
      if (bits[i].trim()) parts.push(await draw(bits[i]))
      if (i + 2 < bits.length) parts.push({ caption: bits[i + 1], film: bits[i + 2] })
    }
    sections.push({ heading: heading && (await draw(heading)), parts })
  }
  return { sections, problems }
}
