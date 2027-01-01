// The docs. Every page is one Markdown file: content/docs/start/install.md is
// served at /docs/start/install, and a folder's index.md at the folder itself.
// The sidebar, previous and next, and the list of pages all come from what each
// file says about itself at its top, so two people never edit the same file:
//
//   ---
//   title: Cut the pauses
//   description: For search results, under 155 characters.
//   group: make          (start, editor, make, tools or help)
//   order: 20            (its place in the group)
//   nav: Pauses          (optional: a shorter name for the sidebar)
//   also: silence, gaps  (optional: what else people type when they look for it)
//   ---
//
// <!-- agent: Codex --> in a page becomes the steps to connect that agent (app/agents.ts).

import { readdirSync, readFileSync } from 'node:fs'

import { agentSteps } from './agents.ts'
import { toolSoon } from './release.ts'
import { tool } from './tools.ts'

export const DOC_GROUPS = {
  start: 'Start here',
  editor: 'The editor',
  make: 'Make something',
  tools: 'Tools',
  help: 'Help',
} as const
export type DocGroup = keyof typeof DOC_GROUPS

export interface DocPage {
  /** "start/install", or "" for the docs' own first page. */
  path: string
  href: string
  /** Its file in content/docs. */
  file: string
  title: string
  description: string
  group: DocGroup
  order: number
  /** What the sidebar calls it. */
  nav: string
  /** What else people type in search when they want this page, with a comma between each. */
  also?: string
  /** Its Markdown, without the front matter. */
  body: string
  /** What's wrong with it. A test fails on these; the page still shows. */
  problems: string[]
}

// what a search result has room for, with the site's name after the title
export const TITLE_MAX = 40
export const DESCRIPTION_MAX = 155
const KEYS = ['title', 'description', 'group', 'order', 'nav', 'also']

export const docHref = (path: string) => (path ? `/docs/${path}` : '/docs')

export function parsePage(file: string, source: string): DocPage {
  let problems: string[] = []
  let [, top, body = source] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
  let given: Record<string, unknown> = {}
  if (top === undefined) problems.push('it needs front matter: start the file with ---, title, description, group, order, ---')
  else {
    try {
      given = (Bun.YAML.parse(top) ?? {}) as Record<string, unknown>
    } catch {
      problems.push('its front matter can\'t be read: put "quotes" around any text with a colon in it')
    }
  }

  for (let key of Object.keys(given)) if (!KEYS.includes(key)) problems.push(`"${key}" isn't known front matter: use ${KEYS.join(', ')}`)
  let words = (key: string) => {
    let value = given[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    problems.push(`it needs a ${key}`)
  }
  let path = file.replace(/\.md$/, '').replace(/(^|\/)index$/, '')
  let title = words('title') ?? path
  if (title.length > TITLE_MAX) problems.push(`its title has ${title.length} characters: keep it to ${TITLE_MAX}`)
  let description = words('description') ?? ''
  if (description.length >= DESCRIPTION_MAX) problems.push(`its description has ${description.length} characters: keep it under ${DESCRIPTION_MAX}`)
  let group = given.group as DocGroup
  if (!Object.hasOwn(DOC_GROUPS, String(group))) {
    problems.push(`its group has to be one of ${Object.keys(DOC_GROUPS).join(', ')}`)
    group = 'help'
  }
  let order = given.order
  if (typeof order !== 'number') {
    problems.push('its order has to be a number')
    order = 999
  }
  // said for every tool that isn't out yet, so no page can forget to
  if (toolSoon && tool(path.replace(/^tools\//, ''))?.isNew) body = `> [!NOTE]\n> ${toolSoon}\n\n${body}`
  let nav = given.nav === undefined ? title : (words('nav') ?? title)
  let also = given.also === undefined ? undefined : words('also')
  body = body.replace(/<!--\s*agent:\s*(.+?)\s*-->/g, (_, name: string) => {
    let steps = agentSteps(name)
    if (!steps) problems.push(`there's no agent called "${name}" in app/agents.ts`)
    return steps ?? ''
  })
  return { path, href: docHref(path), file, title, description, group, order: order as number, nav, also, body, problems }
}

const folder = new URL('../content/docs/', import.meta.url)
const groups = Object.keys(DOC_GROUPS)

function readPages(): DocPage[] {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md'))
    .map((file) => parsePage(file.replaceAll('\\', '/'), readFileSync(new URL(file, folder), 'utf8')))
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.order - b.order || a.title.localeCompare(b.title))
}

const atStart = readPages()

/** Every page, in the order of the sidebar. While developing, a reload shows what you just wrote. */
export const docPages = (): DocPage[] => (process.env.NODE_ENV === 'development' ? readPages() : atStart)

/** A tool's page, or its line in the list of all of them until it has one. */
export function toolHref(name: string): string {
  let path = `tools/${name}`
  return docPages().some((page) => page.path === path) ? docHref(path) : `${docHref('tools')}#${name}`
}

/** Something to say that makes your agent use a tool: the first thing its own page says to ask for. */
export const toolAsk = (name: string) =>
  docPages()
    .find((page) => page.path === `tools/${name}`)
    ?.body.match(/^```ask\n([\s\S]*?)\n```$/m)?.[1]

/** The group of tools a page belongs under in the sidebar, when it's a tool's page. */
export const toolGroupOf = (page: DocPage) => tool(page.path.replace(/^tools\//, ''))?.group
