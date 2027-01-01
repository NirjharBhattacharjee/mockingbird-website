// Where the words are, so the background's pixels can keep clear of them.
//
// The text on the page is measured line by line, once, and again when the page
// changes its shape. Each frame that becomes a grid of cells the same size as
// the background's: 1 where there are words on the screen right now.

const TEXT = 'h1, h2, h3, h4, p, li, dt, dd, label, legend, summary, figcaption, code, button, a, blockquote, td, th'
/** room around a line, px */
const AROUND = 6

interface Line {
  /** the page it's on scrolls: px from the top of the page */
  top: number
  bottom: number
  left: number
  right: number
}

/** Lines of text inside `root`, top to bottom. */
function measure(root: HTMLElement): Line[] {
  let lines: Line[] = []
  let range = document.createRange()
  for (let el of root.querySelectorAll(TEXT)) {
    // only what has words of its own: the rest is counted further down
    for (let node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim()) continue
      range.selectNode(node)
      for (let r of range.getClientRects()) {
        if (r.width < 2 || r.height < 2) continue
        lines.push({ top: r.top + scrollY - AROUND, bottom: r.bottom + scrollY + AROUND, left: r.left - AROUND, right: r.right + AROUND })
      }
    }
  }
  return lines.sort((a, b) => a.top - b.top)
}

/** Marks the cells of a `cols` by `rows` grid that `lines` cover, with the page scrolled by `scroll`. */
export function mark(grid: Uint8Array, lines: Line[], cols: number, rows: number, cell: number, scroll: number) {
  grid.fill(0)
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
  // measured the next time it's needed, never in the middle of a change
  let stale = () => {
    lines = null
  }
  let shape = new ResizeObserver(stale)
  shape.observe(root)
  signal.addEventListener('abort', () => shape.disconnect())
  // tabs and switches can change the words without changing the page's height
  root.addEventListener('change', stale, { signal })
  document.fonts.addEventListener('loadingdone', stale, { signal })

  return (cols: number, rows: number, cell: number) => {
    if (grid.length !== cols * rows) grid = new Uint8Array(cols * rows)
    return mark(grid, (lines ??= measure(root)), cols, rows, cell, scrollY)
  }
}
