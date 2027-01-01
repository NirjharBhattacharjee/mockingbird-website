// The first time a docs page uses a word that only people who edit or code for a
// living know, it links to what it means in content/docs/help/words.md. What’s folded
// has a first time of its own, because it may be all you open.

const PAGE = '/docs/help/words'

/** A word as the pages write it, and its heading on the page of words. */
const WORDS: [RegExp, string][] = [
  [/\bdB(FS|TP)?\b/, 'db'],
  [/\bLUFS\b/, 'lufs'],
  [/\bLUTs?\b/, 'lut-file'],
  [/\bCDL\b/, 'cdl'],
  [/\b[Ss]copes?\b/, 'scope'],
  [/\b[Ww]aveform\b/, 'waveform'],
  // not "where to stop"
  [/(?<=(\d|\bin) )stops?\b/, 'stop'],
  [/(?<=\bin )log\b/, 'log'],
  [/\bRec\.709\b/, 'rec709'],
  [/\bHDR\b/, 'hdr'],
  [/\b[Bb]loom\b/, 'bloom'],
  [/\b[Hh]alation\b/, 'halation'],
  [/\bSRT\b/, 'srt-file'],
  [/\bFCPXML\b/, 'fcpxml'],
  [/\bOpenTimelineIO\b/, 'opentimelineio'],
  [/\bJSON\b/, 'json'],
  [/\bH\.264\b/, 'h264'],
  [/\bterminal\b/, 'terminal'],
  [/\bMCP\b(?! server)/, 'mcp'],
  [/\bplugin\b/, 'plugin'],
]

export const wordIds = () => WORDS.map(([, id]) => id)

/** Where a link doesn't belong: in another one, in code, in a heading, in what you copy, or in a line that opens something. */
const NOT_IN = /^<(a|code|pre|h[1-6]|summary|button|p class="ask-text")(?=[ >])/

export function linkWords(html: string): string {
  let open = { page: new Set<string>(), folds: new Set<string>() }
  let skip: { tag: string; link: boolean } | undefined
  let details: boolean[] = []
  return html
    .split(/(<[^>]+>)/)
    .map((piece) => {
      if (piece.startsWith('<')) {
        if (piece.startsWith('<details')) details.push(piece.includes('class="fold'))
        else if (piece === '</details>') details.pop()
        let tag = piece.match(/^<\/?(\w+)/)?.[1] ?? ''
        if (skip && piece === `</${skip.tag}>`) skip = undefined
        else if (!skip && NOT_IN.test(piece)) skip = { tag, link: tag === 'a' }
        return piece
      }
      let seen = details.includes(true) ? open.folds : open.page
      let found = WORDS.flatMap(([word, id]) => {
        let match = !seen.has(id) && piece.match(word)
        return match && (!skip || skip.link) ? [{ id, at: match.index!, word: match[0] }] : []
      })
      for (let { id } of found) seen.add(id)
      if (skip) return piece
      // from the last to the first, so the places still fit
      for (let { id, at, word } of found.sort((a, b) => b.at - a.at)) {
        piece = `${piece.slice(0, at)}<a class="word" href="${PAGE}#${id}">${word}</a>${piece.slice(at + word.length)}`
      }
      return piece
    })
    .join('')
}
