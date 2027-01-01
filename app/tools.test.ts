import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { JOBS, SUMMARIES, listedTools, options, settings, settingsToFix, tool, tools } from './tools.ts'

describe('the tools', () => {
  let described = Object.values(SUMMARIES).flatMap((group) => Object.entries(group))

  it('each have a group and a summary', () => {
    let names = described.map(([name]) => name)
    let missing = listedTools().filter((name) => !names.includes(name))
    let gone = names.filter((name) => !listedTools().includes(name))

    assert.deepEqual(missing, [], `give these a summary in the right group in app/tools.ts: ${missing.join(', ')}`)
    assert.deepEqual(gone, [], `the app no longer lists these, so take them out of app/tools.ts: ${gone.join(', ')}`)
    assert.equal(new Set(names).size, names.length)
  })

  it('are summed up in under 12 words', () => {
    for (let [name, summary] of described) assert.ok(summary.split(' ').length < 12, `${name}: ${summary}`)
  })

  it('each have a job in a few words, short enough for a phone', () => {
    assert.deepEqual(Object.keys(JOBS).sort(), listedTools().sort(), 'give each tool a job in app/tools.ts')
    for (let [name, job] of Object.entries(JOBS)) assert.ok(job.length <= 31, `${name}: ${job}`)
  })

  it('say which ones v1.0.0 lacks', () => {
    assert.deepEqual(
      tools().filter((one) => one.isNew).map((one) => one.name).sort(),
      ['color_grade', 'color_lut', 'color_match', 'color_notes', 'color_read'],
    )
  })
})

describe('content/tools/settings.yaml', () => {
  it('has words for every setting, and only for those', () => {
    let { unsaid, gone } = settingsToFix()
    assert.deepEqual(gone, [], `the app no longer has these, so take them out: ${gone.join(', ')}`)
    assert.deepEqual(unsaid, [], `say what these do for the video: ${unsaid.join(', ')}`)
  })

  it('puts our words in place of the app\'s, inside a setting too', () => {
    let render = settings(tool('render')!)
    assert.match(render.find((one) => one.name === 'clips')!.inside[0].words, /^Where the part starts/)
    assert.equal(render.find((one) => one.name === 'ducking')!.inside[0].default, '0.04')
  })

  it('talks to a person, not to an AI', () => {
    let all = tools().flatMap((one) => JSON.stringify(settings(one).map(({ words, inside }) => [words, inside.map((more) => more.words)])))
    for (let words of all) assert.doesNotMatch(words, /\bthe user|shell|absolute path|deprecated|—|!/i)
  })
})

describe('a tool\'s options', () => {
  let of = (name: string) => Object.fromEntries(options(tool(name)!.inputSchema).map((one) => [one.name, one]))

  it('take the default and limits out of the words', () => {
    let { path, minPause } = of('pauses')
    assert.deepEqual([path.needed, path.default], [true, undefined])
    assert.deepEqual(minPause, { name: 'minPause', words: 'Shortest pause to cut, in seconds.', default: '0.4', type: 'Number', choices: [], limits: undefined, needed: false, inside: [] })
    assert.equal(of('scenes').threshold.limits, '0.5 to 100')
    assert.equal(of('screen_changes').every.default, '5')
    assert.equal(of('color_lut').name.default, "from the file's name")
    assert.equal(of('render').out.default, '<source>-short-N.mp4 beside it')
    assert.equal(of('render').out.words, 'Where to save the MP4.')
    assert.deepEqual([of('screen_normalize').fps.words, of('screen_normalize').fps.limits], ['', '1 to 120'])
    assert.equal(of('captions').lit.default, 'yes')
    assert.equal(of('render').ducking.default, undefined)
  })

  it('list the choices', () => {
    assert.equal(of('export').format.type, 'One of')
    assert.deepEqual(of('export').format.choices, ['fcpxml', 'otio', 'both'])
    assert.equal(of('render').captionStyle.type, 'Text or settings')
  })

  it('say what goes inside one', () => {
    assert.deepEqual(of('track').box.inside.map((one) => one.name), ['x', 'y', 'w', 'h'])
    assert.ok(of('render').clips.inside.find((one) => one.name === 'from')!.needed)
  })
})
