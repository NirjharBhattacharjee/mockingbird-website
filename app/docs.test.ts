import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { DOC_GROUPS, docPages, parsePage } from './docs.ts'
import { toolSoon } from './release.ts'
import { loadDoc, renderMarkdown, rewriteHref } from './docs-markdown.ts'

const front = (lines: string) => parsePage('make/pauses.md', `---\n${lines}\n---\n\nText.\n`)
const GOOD = 'title: Cut the pauses\ndescription: Find the gaps and take them out.\ngroup: make\norder: 20'

describe('a page\'s front matter', () => {
  it('gives its address, place and names', () => {
    let page = front(`${GOOD}\nnav: Pauses`)

    assert.deepEqual(page.problems, [])
    assert.equal(page.href, '/docs/make/pauses')
    assert.equal(page.nav, 'Pauses')
    assert.equal(page.body.trim(), 'Text.')
    assert.equal(front(GOOD).nav, 'Cut the pauses')
  })

  it('serves index.md at its folder', () => {
    assert.equal(parsePage('index.md', '').href, '/docs')
    assert.equal(parsePage('editor/index.md', '').href, '/docs/editor')
  })

  it('writes out how to connect an agent', () => {
    let page = (name: string) => parsePage('a.md', `---\n${GOOD}\n---\n<!-- agent: ${name} -->`)

    assert.match(page('Codex').body, /```sh\nmockingbird setup\n```[\s\S]*`~\/.codex\/config.toml`:\n\n```toml\n\[mcp_servers/)
    assert.match(page('Codecks').problems[0], /no agent called "Codecks"/)
  })

  it('says so first when a tool isn\'t out yet', () => {
    let soon = (file: string) => parsePage(file, `---\n${GOOD}\n---\n\nText.\n`).body.includes(toolSoon)
    assert.ok(soon('tools/color_grade.md'))
    assert.equal(soon('tools/captions.md'), !toolSoon)
  })

  it('says what to fix', () => {
    let first = (lines: string) => front(lines).problems[0]

    assert.match(parsePage('a.md', 'Text').problems[0], /needs front matter/)
    assert.match(first(GOOD.replace('title: Cut', 'title: Cut: ')), /quotes/)
    assert.match(first(GOOD.replace('title', 'titel')), /"titel" isn't known.*title, description, group, order, nav, also/)
    assert.match(first(GOOD.replace(/description.*/, '')), /needs a description/)
    assert.match(first(GOOD.replace(/description:.*/, `description: ${'x'.repeat(155)}`)), /155 characters/)
    assert.match(first(GOOD.replace('the pauses', 'x'.repeat(40))), /title has 44 characters/)
    assert.match(first(GOOD.replace('group: make', 'group: toString')), /group has to be one of start, editor/)
    assert.match(first(GOOD.replace('order: 20', 'order: last')), /order has to be a number/)
  })
})

describe('renderMarkdown', () => {
  it('gives headings the anchors GitHub does', async () => {
    let { html } = await renderMarkdown('## Setup\n\n## Setup\n\n### 3. Sound — the "mix"')

    let ids = [...html.matchAll(/<h\d id="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(ids, ['setup', 'setup-1', '3-sound--the-mix'])
  })

  it('points a link to a page\'s file at the page', () => {
    assert.equal(rewriteHref('../tools/edit.md#options', 'make/pauses.md'), '/docs/tools/edit#options')
    assert.equal(rewriteHref('index.md', 'make/pauses.md'), '/docs/make')
    assert.equal(rewriteHref('../index.md', 'make/pauses.md'), '/docs')
  })

  it('leaves every other link alone', () => {
    for (let href of ['/docs/editor', '#options', 'https://github.com/x/y/blob/staging/docs/MODELS.md']) assert.equal(rewriteHref(href), href)
  })
})

describe('the pages', () => {
  let pages = docPages()

  it('come group by group, each in its own order', () => {
    let groups = Object.keys(DOC_GROUPS)
    let places = pages.map((page) => groups.indexOf(page.group) * 1e6 + page.order)
    assert.deepEqual(places, places.toSorted((a, b) => a - b))
  })

  it('have an address each', () => {
    assert.equal(new Set(pages.map((page) => page.path)).size, pages.length)
  })

  for (let page of pages) {
    it(`content/docs/${page.file}`, async () => {
      let { html, problems } = (await loadDoc(page.path))!
      assert.deepEqual(problems, [], `content/docs/${page.file}: ${problems.join('; ')}`)
      assert.doesNotMatch(html, /<h1/, 'start at ##: the title is drawn from the front matter')
      assert.doesNotMatch(html, /\b(commit|merge|worktree|SHA)\b/i, 'say it without git words')
      // an unrendered link or picture would show up as raw Markdown
      assert.ok(!/\]\(/.test(html), 'it has a link that didn\'t render')
      for (let [, path] of html.matchAll(/href="\/docs\/?([^"#]*)/g)) {
        assert.ok(pages.some((other) => other.path === path), `it links to /docs/${path}, which isn't a page`)
      }
    })
  }
})
