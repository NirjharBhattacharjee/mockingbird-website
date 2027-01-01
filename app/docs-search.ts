// What search looks through: every page of the docs cut at its headings, and
// every tool by its name. Served as one small file, /search.json, which a page
// fetches when someone first opens search. Nothing typed leaves their computer.

import type { Entry } from './actions/public/find.ts'
import { loadDoc } from './docs-markdown.ts'
import { docPages, toolHref } from './docs.ts'
import { textOf } from './html.ts'
import { tools } from './tools.ts'

/** The words a reader sees: no buttons, no heading anchors, and a space where a block ends. The list of tools is in already, tool by tool. */
const words = (html: string) =>
  textOf(
    html
      .replace(/<button[\s\S]*?<\/button>|<video[\s\S]*?<\/video>|<noscript>[\s\S]*?<\/noscript>|<a class="anchor"[\s\S]*?<\/a>|<!--[\s\S]*?-->|<dl class="tool-list">[\s\S]*?<\/dl>/g, '')
      .replace(/<\/(p|li|dt|dd|td|th|pre|div|summary|figcaption|h\d)>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()

export async function searchEntries(): Promise<Entry[]> {
  let entries: Entry[] = tools().map(({ name, summary }) => ({ href: toolHref(name), title: 'Tools', heading: name, text: summary }))
  for (let page of docPages()) {
    let { href, title, description } = page
    // the sidebar's name for it, and what its own file says people call it
    let also = [page.nav, page.also].filter(Boolean).join(', ')
    // the first page is drawn from the others, so there's nothing more in it to find
    let html = page.path ? (await loadDoc(page.path))!.html : ''
    let [top, ...sections] = html.split(/(?=<h[23] id=")/)
    entries.push({ href, title, text: `${description} ${words(top)}`.trim(), also })
    for (let section of sections) {
      let [, id, heading, rest] = section.match(/^<h\d id="([^"]+)">([\s\S]*?)<\/h\d>([\s\S]*)$/)!
      entries.push({ href: `${href}#${id}`, title, heading: words(heading), text: words(rest) })
    }
  }
  return entries
}

let built: Promise<Entry[]> | undefined
/** The same, built once. While developing, built every time. */
export const searchIndex = () => (process.env.NODE_ENV === 'development' ? searchEntries() : (built ??= searchEntries()))
