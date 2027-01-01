// Turns a docs page's Markdown into HTML with Bun's built-in parser.

import { drawBlocks } from './docs-blocks.tsx'
import { type DocPage, docPages } from './docs.ts'
import { textOf } from './html.ts'
import { linkWords } from './words.ts'

export interface TocEntry {
  id: string
  text: string
}

export interface Doc extends DocPage {
  html: string
  toc: TocEntry[]
  previous?: DocPage
  next?: DocPage
}

// GitHub's heading anchors, so links written for GitHub keep working:
// "16. Known gaps — scope" becomes "16-known-gaps--scope".
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')
}

/**
 * Points a link to another page's file ("../tools/edit.md#options", which works
 * on GitHub) at that page's address here. Every other link stays as it is.
 */
export function rewriteHref(href: string, file = 'index.md'): string {
  if (!/^(?![a-z]+:|\/|#)[^#?]+\.md(#.*)?$/i.test(href)) return href
  let { pathname, hash } = new URL(href, `http://x/docs/${file}`)
  return pathname.replace(/\.md$/, '').replace(/\/index$/, '') + hash
}

/** `file` is where the page is in content/docs, for the links that start from there. */
export async function renderMarkdown(markdown: string, file?: string): Promise<{ html: string; toc: TocEntry[]; problems: string[] }> {
  let toc: TocEntry[] = []
  let seen = new Map<string, number>()
  let drawn = await drawBlocks(Bun.markdown.html(markdown))
  let html = drawn.html
    .replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (_, level: string, inner: string, at: number, all: string) => {
      let text = textOf(inner)
      // a repeated heading gets -1, -2, ... like on GitHub
      let base = slugify(text)
      let n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      let id = n ? `${base}-${n}` : base
      if (level === '2') toc.push({ id, text })
      // one in a line that opens something can't have a link in it
      let anchor = all.startsWith('<summary>', at - 9) ? '' : `<a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>`
      return `<h${level} id="${id}">${anchor}${inner}</h${level}>`
    })
    .replace(/href="([^"]+)"/g, (_, href: string) => `href="${rewriteHref(href, file)}"`)
    // a wide table scrolls sideways on its own, so a keyboard has to reach it
    .replace(/<table>/g, '<table tabindex="0">')
    // a table's empty corner cell isn't a heading of anything
    .replace(/<th([^>]*)><\/th>/g, '<td$1></td>')
  return { html, toc, problems: drawn.problems }
}

// Rendering takes a few milliseconds, so there's no cache to go stale.
export async function loadDoc(path: string): Promise<Doc | null> {
  let pages = docPages()
  let at = pages.findIndex((page) => page.path === path)
  if (at < 0) return null
  let page = pages[at]
  let drawn = await renderMarkdown(page.body, page.file)
  // the page is for the person, so what an agent and a tool say to each other starts closed
  let html = drawn.html.replace(/(<details class="fold [^"]*") open/g, '$1')
  if (page.path !== 'help/words') html = linkWords(html)
  return { ...page, ...drawn, html, problems: [...page.problems, ...drawn.problems], previous: pages[at - 1], next: pages[at + 1] }
}
