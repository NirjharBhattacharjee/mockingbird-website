import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { tidy } from './docs-blocks.tsx'
import { loadDoc, renderMarkdown } from './docs-markdown.ts'
import { toolAsk } from './docs.ts'
import { listedTools } from './tools.ts'

const block = (kind: string, text: string) => renderMarkdown(`\`\`\`${kind}\n${text}\n\`\`\``)
const problem = async (markdown: string) => (await renderMarkdown(markdown)).problems[0] ?? ''

describe('blocks on a docs page', () => {
  it('draws what you say as plain text to copy', async () => {
    let { html } = await block('ask', 'Cut <b>this</b> & "that"')

    assert.match(html, /data-text>Cut &lt;b&gt;this&lt;\/b&gt; &amp; &quot;that&quot;<\/p>/)
    assert.match(html, /<button[^>]* data-copy/)
  })

  it('has a copy button on a command, and none on what a terminal prints', async () => {
    assert.match((await block('sh', 'mockingbird setup')).html, / data-copy/)
    let { html } = await block('text', '✓ <models>')
    assert.match(html, /✓ &lt;models&gt;/)
    assert.doesNotMatch(html, / data-copy/)
  })

  it('draws an answer as Markdown, with its links', async () => {
    let { html } = await block('reply', 'It is **done**. See [the cut](edit.md).')

    assert.match(html, /<strong>done<\/strong>/)
    assert.match(html, /href="\/docs\/edit"/)
  })

  it('draws a tool call, and says what is wrong with one', async () => {
    let { html, problems } = await block('call', '{"pauses":{"path":"<talk>.mp4","minPause":0.8}}')

    assert.deepEqual(problems, [])
    assert.match(html, /<summary>What your agent sends to <code>pauses<\/code><\/summary>/)
    assert.match(html, /&lt;talk&gt;/)
    assert.match(await problem('```call\n{"pause":{}}\n```'), /no tool called pause$/)
    assert.match(await problem('```call\n{"pauses":{"path":"a","min":1}}\n```'), /pauses has no option called min/)
    assert.match(await problem('```call\n{"pauses":{}}\n```'), /pauses needs path/)
    assert.match(await problem('```call\npauses talk.mp4\n```'), /has to be JSON/)
  })

  it('closes what a tool and an agent say to each other, on a docs page', async () => {
    let { html } = (await loadDoc('tools/pauses'))!
    assert.match(html, /<details class="fold call"><summary>/)
    assert.match(html, /<details class="fold result"><summary>What comes back<\/summary>/)
    assert.doesNotMatch(html, /<details[^>]* open/)
  })

  it('keeps what fits of a call on one line', () => {
    assert.equal(tidy({ a: 1, b: [1, 2] }), '{ "a": 1, "b": [ 1, 2 ] }')
    assert.equal(tidy({ words: 'x'.repeat(60), b: [1] }), `{\n  "words": "${'x'.repeat(60)}",\n  "b": [ 1 ]\n}`)
  })

  it('shows a picture with its words, its caption and its film\'s credit', async () => {
    let { html } = await renderMarkdown('![Ready to watch](shot:editor)')

    assert.match(html, /<img [^>]*alt="The editor with a finished trailer/)
    assert.match(html, /<figcaption>Ready to watch .*Sintel.*Blender Foundation.*CC BY 3\.0/s)
    assert.match(await problem('![Hi](shot:nope)'), /no picture called nope/)
    assert.match(await problem('![](shot:editor)'), /needs a caption/)
    assert.match(await problem('![Hi](/media/a.png)'), /shot:name/)
    assert.match(await problem('Look: ![Hi](shot:editor)'), /paragraph of its own/)
  })

  it('plays a sound, with what you hear in words', async () => {
    let { html, problems } = await renderMarkdown('![A quiet evening tune](sound:music-evening)')

    assert.deepEqual(problems, [])
    assert.match(html, /<audio controls[^>]* src="\/media\/sounds\/music-evening\.m4a\?v=\w{8}"[^>]* aria-label="A quiet evening tune"/)
    assert.match(html, /<figcaption>A quiet evening tune \(19 seconds\)/)
    assert.match(await problem('![Hi](sound:nope)'), /no sound called nope/)
    assert.match(await problem('![](sound:music-evening)'), /needs words/)
    assert.match(await problem('Listen: ![Hi](sound:music-evening)'), /paragraph of its own/)
  })

  it('plays a film, with its credit, and leaves running it to the page', async () => {
    let { html, problems } = await renderMarkdown('![A calm piece](film:spring-calm)')

    assert.deepEqual(problems, [])
    assert.match(html, /<figure [^>]*data-film="spring-calm"/)
    assert.match(html, /A calm piece.*© 2019 Blender Studio.*CC BY 4\.0/s)
    for (let [tag] of html.matchAll(/<video[^>]*>/g)) assert.match(tag, / preload="none"/)
    // what remix would run a component by: it can't from here, and it names a file on this computer
    assert.doesNotMatch(html, /rmx|file:/)
    assert.match(await problem('![Hi](film:nope)'), /no film called nope/)
    assert.match(await problem('![](film:spring-calm)'), /needs a caption/)
    assert.match(await problem('Watch: ![Hi](film:spring-calm)'), /paragraph of its own/)
  })

  it('lists every tool with something to say, from its own page', async () => {
    let { html } = await renderMarkdown('<!-- tools -->')
    assert.ok(html.split('id="render"')[1].includes(`data-text>${toolAsk('render')}</span></button>`))
    for (let name of listedTools()) assert.ok(toolAsk(name), `content/docs/tools/${name}.md needs an ask block`)
  })

  it('draws notes', async () => {
    let { html } = await renderMarkdown('> [!TIP]\n> Say it **once**.')

    assert.match(html, /class="note note-tip" role="note"><p class="note-name">Tip<\/p><p>Say it <strong>once/)
    assert.match(await problem('> [!HINT]\n> Hi'), /isn't a kind of note: use NOTE, TIP, WARNING/)
  })

  it('lists a tool\'s settings under a line that opens them', async () => {
    let { html, toc, problems } = await renderMarkdown('<!-- options: pauses -->')

    assert.deepEqual(problems, [])
    assert.deepEqual(toc, [{ id: 'every-setting', text: 'Every setting' }])
    assert.match(html, /<summary><h2 id="every-setting">Every setting<\/h2> <span>7<\/span><\/summary>/)
    assert.match(html, /id="pauses-path"><dt><code>path<\/code><span class="option-needed">needed/)
    assert.match(html, /The shortest pause to cut, in seconds\.<\/dd><dd class="option-facts">Number · default: <code>0\.4<\/code>/)
    let grade = (await renderMarkdown('<!-- options: color_grade -->')).html
    assert.match(grade, /default: the look it had before, or <code>natural<\/code>/)
    assert.ok(!grade.includes('`'))
    assert.match(await problem('<!-- options: pause -->'), /no tool called pause/)
  })
})
