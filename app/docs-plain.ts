// The docs for agents: every page as plain Markdown at its address plus .md,
// a list of them at /llms.txt, and all of them in one file at /llms-full.txt.
// What a page draws (app/docs-blocks.tsx) is written out here as text.

import { credit } from './credits.ts'
import { type Problem, callOf, tidy, toolOptions } from './docs-blocks.tsx'
import { rewriteHref } from './docs-markdown.ts'
import { DOC_GROUPS, type DocPage, docPages, toolAsk, toolHref } from './docs.ts'
import { film, filmNames, filmUrl } from './films.ts'
import { type Guide, guides } from './guides.ts'
import { media, mediaUrl, pictureNames, webpWidth } from './media.ts'
import { pageUrl } from './pages.ts'
import { colourSoon, editorSoon, whatsOut } from './release.ts'
import { sound, soundUrl } from './sounds.ts'
import { TOOL_GROUPS, type Tool, type ToolOption, tools } from './tools.ts'

/** A page's address as Markdown: /docs/tools → /docs/tools.md, and #every-tool stays on the end. */
export const plainHref = (href: string) => href.replace(/^(\/docs[^#]*)/, '$1.md')

// a page's own test reports these (app/docs.test.ts)
const ignore: Problem = () => {}

const quote = (text: string) => text.replace(/^/gm, '> ').replace(/ +$/gm, '')
const fence = (language: string, text: string) => `\`\`\`${language}\n${text}\n\`\`\``

const optionLines = (all: ToolOption[], indent = ''): string =>
  all
    .map((one) => {
      let choices = one.choices.map((choice) => `\`${choice}\``).join(', ')
      let facts = [one.needed && 'needed', choices ? `${one.type.toLowerCase()}: ${choices}` : one.type.toLowerCase(), one.limits, one.default && `default: ${one.default}`]
      let line = `${indent}- \`${one.name}\` (${facts.filter(Boolean).join('; ')})${one.words && `: ${one.words.replace(/\s+/g, ' ')}`}`
      return one.inside.length ? `${line}\n${optionLines(one.inside, `${indent}  `)}` : line
    })
    .join('\n')

const everyTool = () =>
  TOOL_GROUPS.map((group) => {
    let rows = tools().filter((one) => one.group === group)
    let line = ({ name, summary }: Tool) => {
      let words = toolAsk(name)
      return `- [\`${name}\`](${pageUrl(plainHref(toolHref(name)))}): ${summary}.${words ? ` Say: "${words}"` : ''}`
    }
    return `### ${group}\n\n${rows.map(line).join('\n')}`
  }).join('\n\n')

function credited(words: string, from?: string): string {
  let whose = credit(from ?? '')
  return whose ? `${words.replace(/[^.!?]$/, '$&.')} From [${whose.title}](${whose.href}), © ${whose.by}, [${whose.licence}](${whose.licenceHref}).` : words
}

function picture(words: string, name: string): string {
  if (!pictureNames().includes(name)) return words
  let shown = media(name)
  return `![${shown.alt}](${pageUrl(mediaUrl(name, webpWidth(shown), 'webp'))})\n\n${credited(words, shown.credit)}`
}

const player = (words: string, name: string) => `[Listen](${pageUrl(soundUrl(name))}): ${credited(words, sound(name)?.credit)}`

function watch(words: string, name: string): string {
  if (!filmNames().includes(name)) return words
  let { alt, seconds, credit: whose } = film(name)
  return `[Watch](${pageUrl(filmUrl(name, 'h264.mp4'))}): ${credited(`${words} (${Math.round(seconds)} seconds)`, whose)}\n\nWhat happens in it: ${alt}`
}

function block(language: string, text: string): string {
  if (language === 'ask') return `You say:\n\n${quote(text)}`
  if (language === 'reply') return `Your agent says:\n\n${quote(text)}`
  if (language === 'result') return `What comes back:\n\n${fence('', text)}`
  let call = language === 'call' && callOf(text)
  if (call) return `Your agent uses \`${call.name}\`:\n\n${fence('json', tidy(call.given))}`
  return fence(language, text)
}

const text = (markdown: string, file: string) =>
  markdown
    .replace(/<!--\s*options:\s*(\w+)([\s\S]*?)-->/g, (_, name: string, say: string) => optionLines(toolOptions(name, say, ignore) ?? []) || 'It has no options.')
    .replace(/!\[([^\]]*)\]\(shot:([^)]+)\)/g, (_, words: string, name: string) => picture(words, name))
    .replace(/!\[([^\]]*)\]\(sound:([^)]+)\)/g, (_, words: string, name: string) => player(words, name))
    .replace(/!\[([^\]]*)\]\(film:([^)]+)\)/g, (_, words: string, name: string) => watch(words, name))
    .replace(/<!--\s*tools\s*-->/g, everyTool)
    .replace(/<!--\s*colour\s*-->/g, colourSoon && `> **Note:** ${colourSoon}`)
    .replace(/<!--\s*editor\s*-->/g, editorSoon && `> **Note:** ${editorSoon}`)
    .replace(/^> \[!(\w+)\]\s*\n> ?/gm, (_, kind: string) => `> **${kind[0]}${kind.slice(1).toLowerCase()}:** `)
    .replace(/\]\(([^)\s]+)\)/g, (all, href: string) => {
      let to = rewriteHref(href, file)
      return to.startsWith('/') ? `](${pageUrl(to === href ? to : plainHref(to))})` : all
    })

/** A page as Markdown that reads well on its own, with full addresses. */
export function plainPage({ title, description, body, file }: Pick<DocPage, 'title' | 'description' | 'body' | 'file'>): string {
  // a block between ``` is taken as it is, and nothing in it is changed
  let parts = body.split(/^```([^\n`]*)\n([\s\S]*?)\n```$/m)
  let out = ''
  for (let i = 0; i < parts.length; i += 3) out += text(parts[i], file) + (i + 1 < parts.length ? block(parts[i + 1].trim(), parts[i + 2]) : '')
  return `# ${title}\n\n> ${description}\n\n${out.trim()}\n`
}

/** One of the pages that answer a question (app/guides.ts), the same way. */
export const plainGuide = ({ title, answer, body }: Guide) => plainPage({ title, description: answer, body, file: 'index.md' })

const about = () => `# mockingbird

> A free video editor you talk to. You tell your agent what you want, and it edits your footage on your own computer.

${whatsOut}
`

/** /llms.txt: what's here, and where each page is (llmstxt.org). */
export function llms(): string {
  let groups = Object.entries(DOC_GROUPS).map(([group, name]) => {
    let pages = docPages().filter((page) => page.group === group)
    return `## ${name}\n\n${pages.map((page) => `- [${page.title}](${pageUrl(plainHref(page.href))}): ${page.description}`).join('\n')}\n`
  })
  let answers = guides().map((guide) => `- [${guide.title}](${pageUrl(`${guide.path}.md`)}): ${guide.description}`)
  return [about(), `## Questions people ask\n\n${answers.join('\n')}\n`, `All of these pages in one file: ${pageUrl('/llms-full.txt')}\n`, ...groups].join('\n')
}

/** /llms-full.txt: every page, one after another. */
export const llmsFull = () =>
  [about(), ...guides().map((guide) => `Address: ${pageUrl(guide.path)}\n\n${plainGuide(guide)}`), ...docPages().map((page) => `Address: ${pageUrl(page.href)}\n\n${plainPage(page)}`)].join('\n---\n\n')
