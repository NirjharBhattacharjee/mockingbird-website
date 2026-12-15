import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { DOCS, loadDoc, renderMarkdown, rewriteHref } from './docs.ts'

describe('renderMarkdown', () => {
  it('numbers repeated headings like GitHub does', () => {
    let { html } = renderMarkdown('# Title\n\n## Setup\n\n## Setup\n\n### Setup')

    let ids = [...html.matchAll(/<h\d id="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(ids, ['setup', 'setup-1', 'setup-2'])
  })

  it('keeps a picture and its alt text, and points a doc picture at /media/docs', () => {
    let { html } = renderMarkdown('# T\n\n![The editor](/media/editor-overview.png)\n\n![A match](assets/colour/a.png)')

    assert.match(html, /<img loading="lazy" src="\/media\/editor-overview\.png" alt="The editor"/)
    assert.match(html, /src="\/media\/docs\/colour\/a\.png" alt="A match"/)
  })
})

describe('rewriteHref', () => {
  it('sends links between synced docs to this site, with or without ./', () => {
    assert.equal(rewriteHref('./MCP.md#register-it'), '/docs/mcp#register-it')
    assert.equal(rewriteHref('MODELS.md'), '/docs/models')
  })

  it('sends docs this site doesn\'t list, and the rest of the repo, to GitHub', () => {
    assert.match(rewriteHref('./WORKSPACE.md#6-running-it'), /github\.com\/.*\/blob\/staging\/docs\/WORKSPACE\.md#6-running-it$/)
    assert.match(rewriteHref('../plugin/README.md'), /\/blob\/staging\/plugin\/README\.md$/)
  })

  it('leaves the site\'s own links alone', () => {
    assert.equal(rewriteHref('/docs/engine'), '/docs/engine')
    assert.equal(rewriteHref('https://example.com'), 'https://example.com')
  })
})

describe('DOCS', () => {
  it('has unique slugs and files', () => {
    assert.equal(new Set(DOCS.map((d) => d.slug)).size, DOCS.length)
    assert.equal(new Set(DOCS.map((d) => d.file)).size, DOCS.length)
  })

  for (let meta of DOCS) {
    it(`${meta.file} renders a page`, async () => {
      let doc = await loadDoc(meta.slug)

      assert.ok(doc && doc.html.length > 500, `${meta.file} is empty`)
      // an unrendered link or picture would show up as raw Markdown
      assert.ok(!/\]\(/.test(doc.html), `${meta.file} has a link that didn't render`)
    })
  }

  it('the editor guide shows its five pictures', async () => {
    let doc = await loadDoc('editor')
    let srcs = [...(doc?.html ?? '').matchAll(/<img [^>]*src="([^"]+)" alt="([^"]+)"/g)]

    assert.deepEqual(
      srcs.map((m) => m[1]),
      ['overview', 'review', 'timeline', 'colour', 'agents'].map((n) => `/media/editor-${n}.png`),
    )
    assert.ok(srcs.every((m) => m[2].length > 10))
  })

  it('the site\'s own docs say when the editor releases and name no git words', async () => {
    for (let slug of ['start', 'engine', 'editor']) {
      let doc = await loadDoc(slug)
      assert.ok(doc?.site)
      assert.doesNotMatch(doc.html, /\b(commit|branch|merge|worktree|SHA)\b/i)
    }
    assert.match((await loadDoc('editor'))!.html, /1 January 2027/)
  })
})
