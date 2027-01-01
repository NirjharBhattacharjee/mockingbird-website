// Turns a docs page's Markdown into HTML with Bun's built-in parser.

export interface TocEntry {
  id: string
  text: string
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

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

/**
 * Points a link to another page's file ("../tools/edit.md#options", which works
 * on GitHub) at that page's address here. Every other link stays as it is.
 */
export function rewriteHref(href: string, file = 'index.md'): string {
  if (!/^(?![a-z]+:|\/|#)[^#?]+\.md(#.*)?$/i.test(href)) return href
  let { pathname, hash } = new URL(href, `http://x/docs/${file}`)
  return pathname.replace(/\.md$/, '').replace(/\/index$/, '') + hash
}

// A picture in a page copied from mockingbird's docs is `assets/...`.
const rewriteSrc = (src: string) => (src.startsWith('assets/') ? `/media/docs/${src.slice(7)}` : src)

/** `file` is where the page is in content/docs, for the links that start from there. */
export function renderMarkdown(markdown: string, file?: string): { html: string; toc: TocEntry[] } {
  let toc: TocEntry[] = []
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
    .replace(/href="([^"]+)"/g, (_, href: string) => `href="${rewriteHref(href, file)}"`)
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
