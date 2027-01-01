import { readFileSync } from 'node:fs'

import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { LOOKS, type StoryData, chase, clockAt, stepAt, stills, wall } from './story.ts'

const data: StoryData = JSON.parse(readFileSync(new URL('../../../../public/media/story/story.json', import.meta.url), 'utf8'))
const all = stills(data)

describe("the story's clock", () => {
  it('starts at the request and ends with the draft', () => {
    assert.equal(clockAt(-1), 0)
    assert.equal(clockAt(0), 0)
    assert.equal(clockAt(6), 515.4)
  })

  it('never runs backwards', () => {
    let last = 0
    for (let p = 0; p <= 6; p += 0.01) {
      assert.ok(clockAt(p) >= last, `at ${p.toFixed(2)}`)
      last = clockAt(p)
    }
  })

  it('says when each batch of stills was really looked at', () => {
    data.batches.forEach(({ at }, i) => assert.ok(Math.abs(clockAt(LOOKS[i]) - at) < 0.05, `batch ${i}`))
  })

  it('knows what the agent was doing', () => {
    let doing = (p: number) => data.steps[stepAt(data.steps, clockAt(p))][1]
    assert.equal(doing(0), 'You press send')
    assert.match(doing(3.1), /21 clips/)
    assert.equal(doing(6), 'The draft is ready')
  })
})

describe('the edit it tells', () => {
  it('looked at 318 stills, none past the end of the film, all before it picks', () => {
    assert.equal(all.length, 318)
    assert.ok(all.every(({ at, lands }) => at < data.film && lands <= 2))
  })

  it('has clips that follow each other to the end', () => {
    let end = data.clips.reduce((at, clip) => {
      assert.ok(Math.abs(clip.at - at) < 0.05, `the clip at ${clip.at}`)
      return clip.at + clip.d
    }, 0)
    assert.ok(Math.abs(end - data.length) < 0.05)
  })

  it('picked each clip by a still from near it', () => {
    for (let { from, d, still } of data.clips) assert.ok(all[still].at > from - 6 && all[still].at < from + d + 6, `the clip from ${from}`)
  })

  it('heard its words in order, in the film', () => {
    assert.equal(data.words.length, 143)
    assert.ok(data.words.every((at, i) => at < data.film && at >= (data.words[i - 1] ?? 0)))
  })

  it('has ten levels for each second of sound', () => {
    for (let wave of [data.voice, data.score, data.hit, data.dragon]) assert.equal(wave.length, data.length * 10)
  })
})

describe('its wall of stills', () => {
  it('fits every one of them in the box, as big as they go', () => {
    for (let [width, height] of [[1320, 480], [358, 380], [700, 300]]) {
      let { cols, rows, height: tall } = wall(318, width, height)
      assert.ok(cols * rows >= 318)
      assert.ok(rows * tall <= height)
      // with one column fewer they wouldn't
      assert.ok((Math.ceil(318 / (cols - 1)) * (width / (cols - 1)) * 56) / 128 > height)
    }
  })
})

describe('how it chases your scroll', () => {
  let frames = (from: number, goal: number, enough = 0) => {
    let p = from
    let n = 0
    for (; Math.abs(goal - p) > enough && n < 1000; n++) {
      p = chase(p, goal, 1 / 60)
      assert.ok((goal - p) * Math.sign(goal - from) >= 0, 'it went past')
    }
    return n
  }

  it('gets there, forwards and back, and never past it', () => {
    for (let [from, goal] of [[0, 0.8], [3, 0], [0, 6]]) assert.ok(frames(from, goal) < 400)
  })

  it('plays a beat out, and hurries when it has fallen far behind', () => {
    assert.ok(frames(0, 1, 0.1) > 0.8 * 60)
    assert.ok(frames(0, 6, 0.6) < 2.2 * 60)
  })
})
