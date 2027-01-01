// What a docs page can show besides text. Each is ordinary Markdown that still
// reads well on GitHub, drawn properly here:
//
//   ```ask                       what you'd say to your agent
//   ```reply                     what it says back, in Markdown
//   ```call                      a tool it uses: { "pauses": { "path": "talk.mp4" } }
//   ```result                    what the tool gives back. Both are for developers, so a docs page
//                                folds them: what they show has to be said in the text as well
//   ![caption](shot:editor)      a picture from content/media
//   ![caption](sound:music-evening)   a sound to play, from content/sounds
//   ![caption](film:sintel-trailer)   a film to play, from content/films, with its credit
//   > [!NOTE]                    a note; [!TIP] and [!WARNING] too
//   <!-- options: pauses -->     that tool's options, from the app itself
//   <!-- tools -->               every tool, group by group
//   <!-- colour -->              the same for the tools that match and grade shots
//   <!-- editor -->              that the editor isn't out yet, for as long as that's so (app/release.ts)
//
// The same blocks as text, for agents, are in app/docs-plain.ts.
//
// A name that isn't there never breaks a page. It's a problem a test reports.

import { renderToString } from 'remix/component/server'

import { type Credit, credit } from './credits.ts'
import { toolAsk, toolHref } from './docs.ts'
import { escapeHtml, unescapeHtml } from './html.ts'
import { film, filmNames } from './films.ts'
import { media, pictureNames } from './media.ts'
import { colourSoon, editorSoon, toolSoon } from './release.ts'
import { sound, soundUrl } from './sounds.ts'
import { TOOL_GROUPS, type ToolOption, listedTools, options, tool, tools } from './tools.ts'
import { Film } from './ui/film.tsx'
import { Picture } from './ui/picture.tsx'

/** Told what's wrong with a page. */
export type Problem = (what: string) => void

/** How wide a docs page draws a picture. */
const DOC_SIZES = '(min-width: 1024px) 800px, calc(100vw - 2rem)'

const copyButton = (what: string) =>
  `<button type="button" class="copy" data-copy><span aria-live="polite">Copy</span><span class="sr-only"> ${what}</span></button>`

const code = (name: string) => `<code>${escapeHtml(name)}</code>`

/** Plain text with `code` in it. */
const withCode = (words: string) => escapeHtml(words).replace(/`([^`]+)`/g, '<code>$1</code>')

const ask = (text: string) =>
  `<div class="ask"><span class="sr-only">Say to your agent:</span><p class="ask-text" data-text>${escapeHtml(text)}</p>${copyButton('what to say')}</div>`

const reply = (markdown: string) => `<div class="reply"><p class="block-name">Your agent</p>${Bun.markdown.html(markdown)}</div>`

/** Something to open. It's drawn open, and a docs page closes it (app/docs-markdown.ts). */
const fold = (kind: string, name: string, inner: string) => `<details class="fold ${kind}" open><summary>${name}</summary>${inner}</details>`

const result = (text: string) => fold('result', 'What comes back', `<pre tabindex="0"><code>${escapeHtml(text)}</code></pre>`)

/** JSON with what fits on a line kept on one. */
export function tidy(value: unknown, indent = ''): string {
  let line = JSON.stringify(value, null, 1).replace(/\n\s*/g, ' ')
  if (line.length + indent.length <= 64 || typeof value !== 'object' || !value) return line
  let deeper = `${indent}  `
  let rows = Array.isArray(value)
    ? value.map((one) => tidy(one, deeper))
    : Object.entries(value).map(([key, one]) => `${JSON.stringify(key)}: ${tidy(one, deeper)}`)
  let [open, close] = Array.isArray(value) ? '[]' : '{}'
  return `${open}\n${rows.map((row) => deeper + row).join(',\n')}\n${indent}${close}`
}

const coloured = (json: string) =>
  json.replace(/("(?:[^"\\]|\\.)*")(:)?|(-?\d[\d.e+-]*|true|false|null)|[<>&]/g, (all, text, key, other) =>
    text ? `<span class="${key ? 'json-key' : 'json-text'}">${escapeHtml(text)}</span>${key ?? ''}` : other ? `<span class="json-other">${other}</span>` : escapeHtml(all),
  )

/** What a call block says: the tool, and what it's given. Nothing when it can't be read. */
export function callOf(text: string): { name: string; given: Record<string, unknown> } | undefined {
  try {
    let [only, ...more] = Object.entries(JSON.parse(text) as object)
    if (only && !more.length && only[1] && typeof only[1] === 'object') return { name: only[0], given: only[1] }
  } catch {}
}

function call(text: string, problem: Problem): string {
  let read = callOf(text)
  if (!read) {
    problem('a call has to be JSON with the tool\'s name around its options: { "pauses": { "path": "talk.mp4" } }')
    return result(text)
  }
  let { name, given } = read
  let schema = tool(name)?.inputSchema
  if (!schema) problem(`there's no tool called ${name}`)
  else {
    for (let key of Object.keys(given)) if (!Object.hasOwn(schema.properties ?? {}, key)) problem(`${name} has no option called ${key}`)
    for (let key of schema.required ?? []) if (!Object.hasOwn(given, key)) problem(`${name} needs ${key}`)
  }
  let body = Object.keys(given).length ? `<pre tabindex="0"><code>${coloured(tidy(given))}</code></pre>` : '<p>Only the name of the tool.</p>'
  return fold('call', `What your agent sends to ${code(name)}`, body)
}

function option(one: ToolOption, id: string): string {
  let facts = [
    one.choices.length ? `${one.type}${one.type === 'One of' ? '' : ':'} ${one.choices.map(code).join(', ')}` : escapeHtml(one.type),
    one.limits && escapeHtml(one.limits),
    one.default && `default: ${withCode(one.default)}`,
  ].filter(Boolean)
  return [
    `<div class="option" id="${id}"><dt>${code(one.name)}${one.needed ? '<span class="option-needed">needed</span>' : ''}</dt>`,
    one.words && `<dd>${withCode(one.words)}</dd>`,
    `<dd class="option-facts">${facts.join(' · ')}</dd>`,
    one.inside.length && `<dd><details><summary>What goes in ${code(one.name)}</summary>${list(one.inside, id)}</details></dd>`,
    '</div>',
  ]
    .filter(Boolean)
    .join('')
}

const list = (all: ToolOption[], id: string) => `<dl class="options">${all.map((one) => option(one, `${id}-${one.name}`)).join('')}</dl>`

/** A tool's options. `say` is what the page puts in place of the app's own words: "minPause: The shortest pause to cut." */
export function toolOptions(name: string, say: string, problem: Problem): ToolOption[] | undefined {
  let found = tool(name)
  if (!found) {
    problem(`there's no tool called ${name}: the app has ${listedTools().join(', ')}`)
    return
  }
  let all = options(found.inputSchema)
  let words: Record<string, string> = {}
  try {
    words = (Bun.YAML.parse(say) ?? {}) as Record<string, string>
  } catch {
    problem(`the words for ${name}'s options can't be read: write "option: what it does", with quotes around any with a colon in them`)
  }
  for (let key of Object.keys(words)) if (!all.some((one) => one.name === key)) problem(`${name} has no option called ${key}`)
  for (let one of all) {
    one.words = String(words[one.name] ?? one.words)
    if (!one.words) problem(`the app doesn't say what ${name}'s ${one.name} does, so say it: <!-- options: ${name}\n${one.name}: ...\n-->`)
  }
  return all
}

function optionList(name: string, say: string, problem: Problem): string {
  let all = toolOptions(name, say, problem)
  if (!all) return ''
  return all.length ? list(all, name) : '<p>It has no options.</p>'
}

/** What to say, as one button that copies itself. The first <span> is what docs-actions.tsx changes to "Copied". */
const say = (text: string) =>
  `<dd class="tool-say"><button type="button" data-copy><span class="tool-say-copy" aria-live="polite">Copy</span><span class="sr-only"> what to say: </span><span data-text>${escapeHtml(text)}</span></button></dd>`

const everyTool = () =>
  TOOL_GROUPS.map((group) => {
    let rows = tools().filter((one) => one.group === group).map((one) => {
      let soon = one.isNew && toolSoon ? ' <small>next release</small>' : ''
      let words = toolAsk(one.name)
      return `<div id="${one.name}"><dt><a href="${toolHref(one.name)}">${code(one.name)}</a></dt><dd>${escapeHtml(one.summary)}${soon}</dd>${words ? say(words) : ''}</div>`
    })
    return `<h3>${group}</h3><dl class="tool-list">${rows.join('')}</dl>`
  }).join('')

const Credited = ({ title, by, href, licence, licenceHref }: Credit) => (
  <span class="credit">
    From <a href={href}>{title}</a>, © {by}, <a href={licenceHref}>{licence}</a>
  </span>
)

/** What a picture or a sound says under it, with the credit of the film it's from. */
const captioned = (words: string, from?: string) => {
  let whose = credit(from ?? '')
  return (
    <>
      {words} {whose && Credited(whose)}
    </>
  )
}

async function player(name: string, words: string, problem: Problem): Promise<string> {
  let it = sound(name)
  if (!it) problem(`there's no sound called ${name} in content/sounds`)
  else if (!words) problem(`the sound ${name} needs words that say what you hear: ![words](sound:${name})`)
  else {
    return renderToString(
      <figure class="sound">
        <audio controls preload="none" src={soundUrl(name)} aria-label={words} />
        <figcaption>{captioned(`${words} (${Math.round(it.seconds)} seconds)`, it.credit)}</figcaption>
      </figure>,
    )
  }
  return ''
}

async function watch(name: string, words: string, problem: Problem): Promise<string> {
  if (!filmNames().includes(name)) problem(`there's no film called ${name} in content/films`)
  else if (!words) problem(`the film ${name} needs a caption: ![caption](film:${name})`)
  // a tall one is narrower than the page, and knows its own sizes
  else return renderToString(<Film name={name} caption={words} sizes={film(name).height > film(name).width ? undefined : DOC_SIZES} asText />)
  return ''
}

async function picture(src: string, words: string, problem: Problem): Promise<string> {
  if (src.startsWith('sound:')) return player(src.slice(6), words, problem)
  if (src.startsWith('film:')) return watch(src.slice(5), words, problem)
  let name = src.replace(/^shot:/, '')
  if (name === src) problem(`a picture is written ![caption](shot:name), not ${src}`)
  else if (!pictureNames().includes(name)) problem(`there's no picture called ${name} in content/media`)
  else {
    if (!words) problem(`the picture ${name} needs a caption: ![caption](shot:${name})`)
    return renderToString(<Picture name={name} sizes={DOC_SIZES} caption={captioned(words, media(name).credit)} />)
  }
  return ''
}

const NOTES: Record<string, string> = { NOTE: 'Note', TIP: 'Tip', WARNING: 'Careful' }

const note = (kind: string, inner: string) =>
  `<div class="note note-${kind.toLowerCase()}" role="note"><p class="note-name">${NOTES[kind] ?? 'Note'}</p><p>${inner}</div>`

/** Draws the blocks in a page's HTML. */
export async function drawBlocks(html: string): Promise<{ html: string; problems: string[] }> {
  let problems: string[] = []
  let problem = (what: string) => void problems.push(what)

  html = html
    .replace(/<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g, (_, language: string | undefined, inner: string) => {
      let text = unescapeHtml(inner).trimEnd()
      if (language === 'ask') return ask(text)
      if (language === 'reply') return reply(text)
      if (language === 'call') return call(text, problem)
      if (language === 'result') return result(text)
      // on a phone a long address wraps, after a / if it can
      return `<div class="code"><pre tabindex="0"><code data-text>${inner.trimEnd().replace(/\/(?=\w)/g, '/<wbr>')}</code></pre>${copyButton('the code')}</div>`
    })
    .replace(/<blockquote>\s*<p>\[!(\w+)\]\s*([\s\S]*?)<\/blockquote>/g, (_, kind: string, inner: string) => {
      if (!NOTES[kind]) problem(`[!${kind}] isn't a kind of note: use ${Object.keys(NOTES).join(', ')}`)
      return note(kind, inner)
    })
    .replace(/<!--\s*options:\s*(\w+)([\s\S]*?)-->/g, (_, name: string, say: string) => optionList(name, say, problem))
    .replace(/<!--\s*tools\s*-->/g, everyTool)
    .replace(/<!--\s*colour\s*-->/g, colourSoon && note('NOTE', `${colourSoon}</p>`))
    .replace(/<!--\s*editor\s*-->/g, editorSoon && note('NOTE', `${editorSoon}</p>`))

  // pictures draw with the site's own <Picture>, which takes a promise
  let parts = html.split(/<p>\s*<img src="([^"]*)" alt="([^"]*)"[^>]*>\s*<\/p>/)
  for (let i = 1; i < parts.length; i += 3) {
    parts[i] = await picture(unescapeHtml(parts[i]), unescapeHtml(parts[i + 1]), problem)
    parts[i + 1] = ''
  }
  html = parts.join('')
  if (/<img src="(shot|sound|film):/.test(html)) problem('give a picture, a sound or a film a paragraph of its own')
  return { html, problems }
}
