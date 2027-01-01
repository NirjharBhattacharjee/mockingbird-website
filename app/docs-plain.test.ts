import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { llms, llmsFull, plainPage } from './docs-plain.ts'
import { docPages, parsePage, toolAsk } from './docs.ts'
import { RELEASE } from './release.ts'
import { router } from './router.ts'

const get = (path: string) => router.fetch(new URL(path, 'http://localhost'))
const plain = (body: string) =>
  plainPage(parsePage('make/pauses.md', `---\ntitle: Pauses\ndescription: Cut them.\ngroup: make\norder: 1\n---\n${body}`))

describe('the docs for agents', () => {
  it('writes the blocks out as text', () => {
    let text = plain(
      [
        '```ask\nCut the pauses.\nKeep the laugh.\n```',
        '```reply\nDone.\n```',
        '```call\n{ "pauses": { "path": "talk.mp4" } }\n```',
        '```result\n3 pauses\n```',
        '![A quiet tune](sound:music-evening)',
        '![A calm piece](film:spring-calm)',
        '> [!TIP]\n> Say how tight.',
        '<!-- options: pauses\npath: The video to listen to.\n-->',
        '<!-- tools -->',
        '<!-- editor -->',
      ].join('\n\n'),
    )
    assert.ok(text.startsWith('# Pauses\n\n> Cut them.\n\nYou say:\n\n> Cut the pauses.\n> Keep the laugh.\n'))
    assert.ok(text.includes('Your agent says:\n\n> Done.\n'))
    assert.ok(text.includes('Your agent uses `pauses`:\n\n```json\n{ "path": "talk.mp4" }\n```'))
    assert.ok(text.includes('What comes back:\n\n```\n3 pauses\n```'))
    assert.match(text, /\[Listen\]\(https:\/\/\S+\/media\/sounds\/music-evening\.m4a\?v=\w+\): A quiet tune/)
    assert.match(text, /\[Watch\]\(https:\/\/\S+\/media\/films\/spring-calm\.h264\.mp4\?v=\w+\): A calm piece \(30 seconds\)\. From \[Spring\].*CC BY 4\.0.*\n\nWhat happens in it: Mist/)
    assert.ok(text.includes('> **Tip:** Say how tight.'))
    assert.match(text, /- `path` \(needed; text\): The video to listen to\./)
    assert.equal(text.includes('comes with the next release'), !RELEASE.editor)
    assert.ok(text.split('\n').find((line) => line.startsWith('- [`render`](https://'))?.endsWith(`. Say: "${toolAsk('render')}"`))
  })

  it('gives links a full address, and leaves code alone', () => {
    let text = plain('[Tools](../tools/index.md#every-tool) [Home](/) [Here](#here) [Out](https://x.org/a.md)\n\n```sh\necho "[a](b.md)"\n```')
    assert.ok(text.includes('[Tools](https://mockingbirdvoice.org/docs/tools.md#every-tool) [Home](https://mockingbirdvoice.org/) [Here](#here) [Out](https://x.org/a.md)'))
    assert.ok(text.includes('echo "[a](b.md)"'))
  })

  it('has every page at its address plus .md, in the list, and in the one file', async () => {
    let list = llms()
    let full = llmsFull()
    for (let page of docPages()) {
      let response = await get(`${page.href}.md`)
      let text = await response.text()
      assert.equal(response.status, 200, page.href)
      assert.match(response.headers.get('Content-Type') ?? '', /^text\/markdown/)
      assert.doesNotMatch(text, /<!--|\]\((shot|sound|film):|```(ask|reply|call|result)|\]\((?!https?:|#|mailto:)/, page.file)
      assert.ok(list.includes(`${page.href}.md): ${page.description}`), page.href)
      assert.ok(full.includes(text), page.href)
    }
    assert.equal(await (await get('/llms.txt')).text(), list)
    assert.equal(await (await get('/llms-full.txt')).text(), full)
    assert.equal((await get('/docs/nothing.md')).status, 404)
  })
})
