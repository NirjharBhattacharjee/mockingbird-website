// Finds words in the docs. Runs in the reader's browser, over /search.json.

/** A page, a heading on one, or a tool. */
export interface Entry {
  href: string
  /** The page it's on. */
  title: string
  heading?: string
  text: string
  /** What else people call it, from the page's front matter: "subtitles, srt". */
  also?: string
}

export interface Found extends Entry {
  /** A line around the first match, in pieces: the ones at odd places are what was typed. */
  line: string[]
  /** Nothing has every word, and this has some of them. */
  partly: boolean
}

// "color grade" finds color_grade
const plain = (text: string) => text.toLowerCase().replaceAll('_', ' ').replaceAll('’', "'")
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A word, how the other side of the Atlantic spells it, and one of it when it's several. */
const spellings = (word: string) => {
  let both = [word, word.replace('color', 'colour'), word.replace('colour', 'color')]
  return [...new Set([...both, ...both.map((one) => one.replace(/(?<=\w{3}[^s])s$/, ''))])]
}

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

/** Words that say nothing about what you're after. */
const SMALL = new Set('a an and are can do does for from how i in is it many much my of on or the to what where why with you your'.split(' '))

const wordsOf = (text: string) => text.split(/\s+/).map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean)
/** The words that do: "how do I remove silence" is "remove silence". All of them when they're all small. */
function gist(text: string) {
  let all = wordsOf(text)
  let telling = all.filter((word) => !SMALL.has(word))
  return telling.length ? telling : all
}

/** How well one word of the query fits a piece of text: a word of its own, the start of one, or inside one. */
function fits(text: string, word: string[]): 0 | 1 | 2 | 3 {
  let best: 0 | 1 | 2 | 3 = 0
  for (let one of word) {
    for (let at = text.indexOf(one); at >= 0; at = text.indexOf(one, at + 1)) {
      let starts = !/[a-z0-9]/.test(text[at - 1] ?? '')
      if (starts && !/[a-z0-9]/.test(text[at + one.length] ?? '')) return 3
      if (starts) best = 2
      // "ram" isn't in "frames"
      else if (!best && one.length > 3) best = 1
    }
  }
  return best
}

// a word in a name counts most, then in the page's extra words, the page's title and the text
const NAME = [0, 20, 50, 60]
const ALSO = [0, 0, 20, 30]
const TITLE = [0, 5, 12, 15]
const TEXT = [0, 1, 2, 3]

/** The best matches for what was typed, best first. When nothing has every word, what has the most of them. */
export function find(entries: Entry[], typed: string, most = 8): Found[] {
  let telling = gist(plain(typed))
  let words = telling.map(spellings)
  if (!words.length) return []
  let query = spellings(wordsOf(plain(typed)).join(' '))
  let after = spellings(telling.join(' '))
  let same = (name: string) => spellings(gist(name).join(' ')).some((one) => after.includes(one))
  let any = new RegExp(words.flat().map(escape).join('|'))

  let scored: { entry: Entry; score: number; has: number }[] = []
  for (let entry of entries) {
    let name = plain(entry.heading ?? entry.title)
    let title = plain(entry.title)
    let text = plain(entry.text)
    let also = plain(entry.also ?? '')
    let score = same(name) ? 1000 : also.split(', ').some(same) ? 500 : 0
    if (query.some((one) => one.includes(' ') && `${name} ${text}`.includes(one))) score += 25
    let has = 0
    for (let word of words) {
      let points = Math.max(NAME[fits(name, word)], ALSO[fits(also, word)], TITLE[fits(title, word)], TEXT[fits(text, word)])
      score += points
      if (points) has++
    }
    if (has) scored.push({ entry, score, has })
  }
  let best = Math.max(0, ...scored.map((one) => one.has))
  let seen = new Set<string>()
  return scored
    .filter((one) => one.has === best)
    .sort((a, b) => b.score - a.score)
    .filter(({ entry }) => !seen.has(entry.href) && seen.add(entry.href))
    .slice(0, most)
    .map(({ entry }) => ({ ...entry, line: lineAround(entry.text, any), partly: best < words.length }))
}
