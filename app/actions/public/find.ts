// Finds words in the docs. Runs in the reader's browser, over /search.json.

/** A page, a heading on one, or a tool. */
export interface Entry {
  href: string
  /** The page it's on. */
  title: string
  heading?: string
  text: string
}

export interface Found extends Entry {
  /** A line around the first match, in pieces: the ones at odd places are what was typed. */
  line: string[]
}

// "color grade" finds color_grade
const plain = (text: string) => text.toLowerCase().replaceAll('_', ' ')
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A word, and how the other side of the Atlantic spells it. */
const spellings = (word: string) => [...new Set([word, word.replace('color', 'colour'), word.replace('colour', 'color')])]

function lineAround(text: string, any: RegExp): string[] {
  let at = Math.max(0, plain(text).search(any))
  let from = at < 50 ? 0 : text.indexOf(' ', at - 40) + 1
  // never past the match itself, when what's before it is one long word
  if (from > at) from = at
  let to = text.length - from <= 130 ? text.length : text.lastIndexOf(' ', from + 130)
  if (to <= at) to = from + 130
  let line = text.slice(from, to)
  let pieces: string[] = []
  let done = 0
  for (let match of plain(line).matchAll(new RegExp(any, 'g'))) {
    pieces.push(line.slice(done, match.index), line.slice(match.index, match.index + match[0].length))
    done = match.index + match[0].length
  }
  pieces.push(line.slice(done))
  if (from) pieces[0] = `…${pieces[0]}`
  if (to < text.length) pieces[pieces.length - 1] += '…'
  return pieces
}

/** The best matches for what was typed, best first. Every word has to be in there somewhere. */
export function find(entries: Entry[], typed: string, most = 8): Found[] {
  let query = plain(typed).trim()
  let words = query.split(/\s+/).filter(Boolean).map(spellings)
  if (!words.length) return []
  let any = new RegExp(words.flat().map(escape).join('|'))

  let scored: { entry: Entry; score: number }[] = []
  for (let entry of entries) {
    let name = plain(entry.heading ?? entry.title)
    let title = plain(entry.title)
    let text = plain(entry.text)
    let score = spellings(query).includes(name) ? 1000 : 0
    let all = words.every((word) => {
      let has = (where: string) => word.some((one) => where.includes(one))
      let starts = word.some((one) => ` ${name}`.includes(` ${one}`))
      let points = starts ? 50 : has(name) ? 20 : has(title) ? 10 : has(text) ? 1 : 0
      score += points
      return points
    })
    if (all) scored.push({ entry, score })
  }
  let seen = new Set<string>()
  return scored
    .sort((a, b) => b.score - a.score)
    .filter(({ entry }) => !seen.has(entry.href) && seen.add(entry.href))
    .slice(0, most)
    .map(({ entry }) => ({ ...entry, line: lineAround(entry.text, any) }))
}
