import { readFileSync } from 'node:fs'

import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { BEATS, LISTENS, LOOKS, REACH, type StoryData, beatAt, chase, clockAt, heard, nearest, sayings, sentences, stepAt, stills, typeset, wall } from './story.ts'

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

  it('says every step in one line, on a phone too', () => {
    for (let [, text] of data.steps) assert.ok(text.length <= 36, text)
  })

  it('brings each beat’s words in their turn, and the second’s as it starts to listen', () => {
    assert.equal(beatAt(0), 0)
    assert.equal(beatAt(REACH), BEATS - 1)
    assert.ok(beatAt(LISTENS[0]) === 1 && beatAt(LISTENS[0] - 0.05) === 0)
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

describe('what it heard', () => {
  let words = heard(data)

  it('is every word spoken in the film, each sentence after its time', () => {
    assert.ok(data.said.every(([at]) => data.words.includes(at)))
    assert.equal(words.filter((word) => !word.time).length, data.said.length)
    assert.equal(words.slice(0, 7).map((word) => word.text).join(' '), '1:46 This blade has a dark past.')
    words.forEach((word, i) => assert.equal(word.time, !i || /[.?!]$/.test(words[i - 1].text), word.text))
  })

  it('comes down in order once the film has been listened to there, and before the first still', () => {
    words.forEach(({ text, at, leaves, lands }, i) => {
      assert.ok(leaves >= (words[i - 1]?.leaves ?? 0), text)
      assert.ok(leaves >= LISTENS[0] + ((LISTENS[1] - LISTENS[0]) * at) / data.film - 1e-9, text)
      assert.ok(lands < LOOKS[0], text)
    })
  })

  it('stops at the end of a sentence where there is no room for more', () => {
    let first = 'the first, with its time, is seven words long'
    assert.equal(sentences(words, 6), 0, first)
    assert.equal(sentences(words, 7), 7, first)
    assert.equal(sentences(words, 9), 7, first)
    assert.equal(sentences(words, words.length), words.length)
  })
})

describe('a closer look', () => {
  it('knows what is said at a moment, a sentence at a time', () => {
    let all = sayings(data)
    assert.equal(all[0].text, 'This blade has a dark past.')
    assert.equal(all.map((one) => one.text).join(' '), data.said.map(([, word]) => word).join(' '))
    all.forEach(({ from, to, text }, i) => assert.ok(from < to && from >= (all[i - 1]?.from ?? 0), text))
  })

  it('finds the still taken nearest to it', () => {
    for (let at of [0, 141, 300.4, 887]) {
      let gap = Math.abs(all[nearest(all, at)].at - at)
      assert.ok(all.every((one) => Math.abs(one.at - at) >= gap), `${at}`)
    }
  })
})

describe('its type', () => {
  // a letter of the site's font is 0.6 of its size wide
  let fit = (words: string[], width: number, height: number) => typeset(words, width, height, 0.6, 1.5)
  let words = heard(data).map((word) => word.text)

  it('fills the box, as big as it goes, without a word over its edge or another', () => {
    for (let [width, height] of [[1320, 500], [1160, 260], [358, 380]]) {
      let { size, rows, places } = fit(words, width, height)
      assert.ok(rows * size * 1.5 <= height, `${rows} lines of ${size}px in ${height}`)
      places.forEach(({ row, col }, i) => {
        assert.ok((col + words[i].length) * 0.6 * size <= width, words[i])
        let next = places[i + 1]
        if (next?.row === row) assert.equal(next.col, col + words[i].length + 1)
      })
    }
  })

  it('stops at the biggest and the smallest it may be', () => {
    assert.equal(fit(['one', 'two'], 1000, 1000).size, 44)
    assert.equal(fit(words, 100, 100).size, 13)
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
