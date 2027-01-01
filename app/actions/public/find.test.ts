import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { searchEntries } from '../../docs-search.ts'
import { type Entry, find } from './find.ts'

const entries: Entry[] = [
  { href: '/a', title: 'Cut the pauses', text: 'Say what to keep. The render comes last, and nothing in your own video is written over while it happens.' },
  { href: '/a#settings', title: 'Cut the pauses', heading: 'Settings', text: 'How long a pause is before it goes.' },
  { href: '/t#render', title: 'Tools', heading: 'render', text: 'Makes a quick draft, or the finished video' },
  { href: '/t#color_grade', title: 'Tools', heading: 'color_grade', text: 'Grades every clip' },
]
const first = (typed: string) => find(entries, typed)[0]?.href

describe('search', () => {
  it('puts a name before a word in the text', () => {
    assert.deepEqual(find(entries, 'render').map((one) => one.href), ['/t#render', '/a'])
  })

  it('finds a tool however its name is typed', () => {
    for (let typed of ['color_grade', 'Color Grade', 'colour grade', 'grade col', ' colour ']) assert.equal(first(typed), '/t#color_grade')
  })

  it('wants every word, or else shows what has the most of them', () => {
    assert.equal(first('pauses settings'), '/a#settings')
    assert.equal(find(entries, 'pauses settings')[0].partly, false)
    assert.deepEqual(find(entries, 'render zebra').map((one) => [one.href, one.partly]), [['/t#render', true], ['/a', true]])
    assert.deepEqual(find(entries, 'zebra'), [])
    assert.deepEqual(find(entries, '  '), [])
    assert.deepEqual(find(entries, '(['), [])
  })

  it('puts what a page says people call it before a word in the text', () => {
    let all = [...entries, { href: '/b', title: 'Captions', text: 'Words on the picture.', also: 'subtitles, video srt' }, { href: '/c', title: 'Sound', text: 'No subtitles here.' }]
    assert.deepEqual(find(all, 'subtitle').map((one) => one.href), ['/b', '/c'])
    assert.equal(find(all, 'how do I add a video srt?')[0].href, '/b')
  })

  it('looks past the small words when it compares names', () => {
    let all = [{ href: '/tool', title: 'Find and remove silence', text: '' }, { href: '/how', title: 'Cut the pauses', text: '', also: 'dead air, remove silence' }, { href: '/price', title: 'What it costs', text: '' }]
    assert.equal(find(all, 'how to remove silence')[0].href, '/how')
    assert.equal(find(all, 'how much does it cost?')[0].href, '/price')
  })

  it("doesn't find a short word inside another", () => {
    assert.deepEqual(find(entries, 'eep'), [])
    assert.equal(first('inished'), '/t#render')
  })

  it('shows a line around the match, with the match marked', () => {
    let [one] = find(entries, 'written over')
    assert.deepEqual(one.line.filter((_, i) => i % 2), ['written', 'over'])
    assert.ok(one.line[0].startsWith('…'))
    assert.ok(entries[0].text.includes(one.line.join('').replaceAll('…', '')))
  })

  it('has every page and every tool, in words and not in code', async () => {
    let all = await searchEntries()
    assert.equal(find(all, 'transcribe')[0].heading, 'transcribe')
    assert.equal(find(all, 'install mockingbird')[0].href, '/docs/start/install')
    // render's own default is written "<source>-short-N.mp4"
    for (let { href, heading, text } of all) assert.doesNotMatch(`${heading} ${text.replace('<source>-', '')}`, /<\/?\w+[ >]|<!--|#$|Copy the code/, href)
    // small enough to fetch without a thought, before it's compressed
    assert.ok(JSON.stringify(all).length < 400_000)
  })
})
