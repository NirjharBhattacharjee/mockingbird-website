// Where the words are, so the background's pixels can keep clear of them.
//
// The text on the page is measured line by line, once, and again when the page
// changes its shape. Each frame that becomes a grid of cells the same size as
// the background's: 1 where there are words on the screen right now.
//
// What scrolls with the page is measured from its top. Something that stands
// still while the page goes by has data-sticks, and its words are measured from
// its own corner. Words that are drawn in a picture have data-quiet over them.

/** Sent to something with data-sticks when it shows other words. */
export const WORDS_EVENT = 'mb:words'

/** Text that isn't on the screen, whatever its boxes say. */
const UNSEEN = '.sr-only, script, style, noscript, template, option'
/** room around a line, px */
const AROUND = 6

interface Line {
  /** px from the top of the page, or of what it stands still in */
  top: number
  bottom: number
  left: number
  right: number
}

/** Lines of text inside `root`, top to bottom, from `from` px down the screen. */
function measure(root: HTMLElement, from: number): Line[] {
  let lines: Line[] = []
  let add = (r: DOMRect) => {
    if (r.width < 2 || r.height < 2) return
    lines.push({ top: r.top - from - AROUND, bottom: r.bottom - from + AROUND, left: r.left - AROUND, right: r.right + AROUND })
  }
  let mine = (el: HTMLElement) => {
    let holder = el.closest<HTMLElement>('[data-sticks]')
    if (holder && holder !== root) return false
    // one of several that take turns in the same place
    return !holder || el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  }
  let range = document.createRange()
  let texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    let el = node.parentElement
    if (!el || !node.nodeValue?.trim() || el.closest(UNSEEN) || !mine(el)) continue
    range.selectNode(node)
    for (let r of range.getClientRects()) add(r)
  }
  for (let el of root.querySelectorAll<HTMLElement>('[data-quiet]')) if (mine(el)) add(el.getBoundingClientRect())
  return lines.sort((a, b) => a.top - b.top)
}

/** Marks the cells of a `cols` by `rows` grid that `lines` cover, with the page scrolled by `scroll`. */
export function mark(grid: Uint8Array, lines: Line[], cols: number, rows: number, cell: number, scroll: number) {
  let height = rows * cell
  for (let line of lines) {
    // sorted by their tops: nothing after this one is on the screen
    if (line.top - scroll > height) break
    if (line.bottom < scroll) continue
    let x0 = Math.max(0, Math.floor(line.left / cell))
    let x1 = Math.min(cols, Math.ceil(line.right / cell))
    let y1 = Math.min(rows, Math.ceil((line.bottom - scroll) / cell))
    for (let y = Math.max(0, Math.floor((line.top - scroll) / cell)); y < y1; y++) grid.fill(1, y * cols + x0, y * cols + x1)
  }
  return grid
}

export function createQuiet(root: HTMLElement, signal: AbortSignal) {
  let lines: Line[] | null = null
  let grid = new Uint8Array(0)
  let still = [...root.querySelectorAll<HTMLElement>('[data-sticks]')].map((box) => ({ box, lines: null as Line[] | null }))
  // measured the next time it's needed, never in the middle of a change
  let stale = () => {
    lines = null
    for (let it of still) it.lines = null
  }
  // other words have taken their turn in it
  for (let it of still) it.box.addEventListener(WORDS_EVENT, () => (it.lines = null), { signal })
  let shape = new ResizeObserver(stale)
  shape.observe(root)
  signal.addEventListener('abort', () => shape.disconnect())
  // tabs and switches can change the words without changing the page's height
  root.addEventListener('change', stale, { signal })
  document.fonts.addEventListener('loadingdone', stale, { signal })

  return (cols: number, rows: number, cell: number) => {
    if (grid.length !== cols * rows) grid = new Uint8Array(cols * rows)
    else grid.fill(0)
    mark(grid, (lines ??= measure(root, -scrollY)), cols, rows, cell, scrollY)
    for (let it of still) {
      let { top, bottom } = it.box.getBoundingClientRect()
      if (bottom > 0 && top < rows * cell) mark(grid, (it.lines ??= measure(it.box, top)), cols, rows, cell, -top)
    }
    return grid
  }
}
