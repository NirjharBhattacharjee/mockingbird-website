// The docs pages are Markdown in content/docs, rendered with Bun's built-in
// parser. Most of them are mockingbird's own docs/*.md, copied by
// `bun run docs:sync`: don't edit those here, edit them in the mockingbird repo.
// The ones marked `site: true` are written for this site (what a first-time
// user needs, in plain words). Sync never touches them.

import { links } from './ui/links.ts'

export interface DocMeta {
  slug: string
  file: string
  title: string
  blurb: string
  /** Written for this site, not copied from mockingbird's docs/. */
  site?: true
}

export const DOCS: DocMeta[] = [
  { slug: 'start', file: 'GETTING_STARTED.md', title: 'Getting started', blurb: 'Install it, connect your agent, make your first edit', site: true },
  { slug: 'agent-install', file: 'AGENT_INSTALL.md', title: 'Set up with an agent', blurb: 'Let a coding agent install and connect it for you' },
  { slug: '', file: 'README.md', title: 'User guide', blurb: 'Install, every command, settings, troubleshooting' },
  { slug: 'editor', file: 'EDITOR.md', title: 'The editor', blurb: 'The window where you talk to an agent and see each change in pictures', site: true },
  { slug: 'engine', file: 'ENGINE.md', title: 'The engine', blurb: 'What your agent can do with mockingbird, in plain words', site: true },
  { slug: 'mcp', file: 'MCP.md', title: 'Tools for agents (MCP)', blurb: 'Every tool and option, and how to register it with an agent' },
  { slug: 'colour', file: 'COLOUR.md', title: 'Colour', blurb: 'Grading, matching a reference, LUTs and scopes' },
  { slug: 'philosophy', file: 'PHILOSOPHY.md', title: 'Philosophy', blurb: 'Why it exists, and what it must never become' },
  { slug: 'architecture', file: 'ARCHITECTURE.md', title: 'Architecture', blurb: 'The stack, how an edit flows, and who owns what' },
  { slug: 'models', file: 'MODELS.md', title: 'Models', blurb: 'Every model it runs, and why' },
  { slug: 'privacy', file: 'SECURITY_PRIVACY.md', title: 'Security & privacy', blurb: 'What it touches, and what it never does' },
  { slug: 'database', file: 'DATABASE.md', title: 'Database', blurb: 'The SQLite files it keeps, in full' },
]

export interface Doc extends DocMeta {
  html: string
  toc: { id: string; text: string }[]
}

export const docHref = (slug: string) => (slug ? `/docs/${slug}` : '/docs')

// GitHub's heading anchors, so links written for GitHub keep working:
// "16. Known gaps — scope" becomes "16-known-gaps--scope".
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')
}

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

// The mockingbird branch content/docs was synced from. Links out of the
// synced docs go to that branch, since some files they name aren't on main
// yet. Switch it to 'main' once the editor's docs land there.
export const DOCS_BRANCH = 'staging'
export const docsBlob = `${links.repo}/blob/${DOCS_BRANCH}`

/**
 * Points links between docs at these pages, and the rest of the repo at
 * GitHub. Links in the site's own docs are already written as /docs/... or
 * https://..., so they pass through.
 */
export function rewriteHref(href: string): string {
  let doc = href.match(/^(?:\.\/)?([A-Z_]+\.md)(#.*)?$/)
  if (doc) {
    let target = DOCS.find((d) => d.file === doc[1])
    if (target) return docHref(target.slug) + (doc[2] ?? '')
    return `${docsBlob}/docs/${doc[1]}${doc[2] ?? ''}`
  }
  if (href.startsWith('../')) return `${docsBlob}/${href.slice(3)}`
  if (href.startsWith('./')) return `${docsBlob}/docs/${href.slice(2)}`
  return href
}

// A picture in a synced doc is `assets/...` next to the doc; the sync script
// copies those to /media/docs.
const rewriteSrc = (src: string) => (src.startsWith('assets/') ? `/media/docs/${src.slice(7)}` : src)

export function renderMarkdown(markdown: string): Pick<Doc, 'html' | 'toc'> {
  let toc: Doc['toc'] = []
  let seen = new Map<string, number>()
  let html = Bun.markdown
    .html(markdown)
    .replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (_, level: string, inner: string) => {
      let text = stripTags(inner)
      // a repeated heading gets -1, -2, ... like on GitHub
      let base = slugify(text)
      let n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      let id = n ? `${base}-${n}` : base
      if (level === '2') toc.push({ id, text })
      return `<h${level} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${level}>`
    })
    .replace(/href="([^"]+)"/g, (_, href: string) => `href="${rewriteHref(href)}"`)
    .replace(/<img src="([^"]+)"/g, (_, src: string) => `<img loading="lazy" src="${rewriteSrc(src)}"`)
    // code and wide tables scroll sideways on their own, so a keyboard has to reach them
    .replace(/<pre>/g, '<pre tabindex="0">')
    .replace(/<table>/g, '<table tabindex="0">')
    // a table's empty corner cell isn't a heading of anything
    .replace(/<th([^>]*)><\/th>/g, '<td$1></td>')
    // the first h1 is the page title, which the page draws itself
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '')
  return { html, toc }
}

// Rendering takes a millisecond or two, so there's no cache to go stale.
export async function loadDoc(slug: string): Promise<Doc | null> {
  let meta = DOCS.find((d) => d.slug === slug)
  if (!meta) return null
  let markdown = await Bun.file(new URL(`../content/docs/${meta.file}`, import.meta.url)).text()
  return { ...meta, ...renderMarkdown(markdown) }
}
