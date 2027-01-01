import { readdirSync, readFileSync } from 'node:fs'

import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { film, filmNames } from '../../../films.ts'
import { levelsOf } from '../../../../scripts/levels.ts'
import { crossed, readLevels } from './levels.ts'

/** Two bands, ten steps a second: a low note, then both, then nothing. */
const small = readLevels(new Uint8Array([2, 10, 255, 0, 255, 255, 0, 0, 0, 0]))
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.001, `${a} is not ${b}`)

describe('a sound in the docs', () => {
  it('has its levels beside it', () => {
    let folder = new URL('../../../../public/media/sounds/', import.meta.url)
    let files = readdirSync(folder)
    for (let sound of files.filter((file) => file.endsWith('.m4a'))) {
      let levels = sound.replace('.m4a', '.levels')
      assert.ok(files.includes(levels), `run: bun scripts/levels.ts ${sound.replace('.m4a', '')}`)
      readLevels(new Uint8Array(readFileSync(new URL(levels, folder))))
    }
  })
})

describe("a film's levels", () => {
  it('is smooth between two steps and two bands', () => {
    near(small.at(0, 0), 1)
    near(small.at(0, 1), 0)
    near(small.at(0, 0.5), 0.5)
    near(small.at(0.05, 1), 0.5)
    near(small.at(0.1, 1), 1)
  })

  it('falls back softly', () => {
    near(small.at(0.2, 0), 0.85)
    near(small.at(0.3, 0), 0.7)
  })

  it('is silent before the film and after it', () => {
    for (let time of [-1, 0.4, 99, Number.NaN]) assert.equal(small.at(time, 0), 0)
    assert.throws(() => readLevels(new Uint8Array()))
  })

  it('hears a low note as low, a high one as high, and silence as nothing', () => {
    const loudest = (hz: number) => {
      let levels = readLevels(levelsOf(Float32Array.from({ length: 48_000 }, (_, i) => Math.sin((2 * Math.PI * hz * i) / 48_000) / 2)))
      let notes = Array.from({ length: 16 }, (_, i) => levels.at(0.5, i / 15))
      return notes.indexOf(Math.max(...notes))
    }
    assert.equal(loudest(48), 0)
    // 40 Hz to 12 kHz in 16 equal steps: 1 kHz is in the tenth
    assert.equal(loudest(1000), 9)
    assert.equal(loudest(11_000), 15)
    assert.ok(levelsOf(new Float32Array(48_000)).slice(2).every((level) => level === 0))
  })

  it('knows a cut from a jump through the film', () => {
    assert.ok(crossed([0, 3.13, 5], 3.12, 3.14))
    assert.ok(!crossed([0, 3.13, 5], 3.14, 3.16))
    // the start is no cut, and neither is going back or far ahead
    assert.ok(!crossed([0, 3.13, 5], 0, 0.02))
    assert.ok(!crossed([0, 3.13, 5], 4, 3))
    assert.ok(!crossed([0, 3.13, 5], 3, 9))
  })

  for (let name of filmNames()) {
    if (film(name).loop) continue
    it(`has them for all of ${name}, in under 12 kB`, async () => {
      let file = await Bun.file(new URL(`../../../../public/media/films/${name}.levels`, import.meta.url)).bytes()
      assert.ok(file.length < 12_000)
      // the sound may end a moment before the picture
      assert.ok(Math.abs((file.length - 2) / file[0] / file[1] - film(name).seconds) < 0.2)
      // it plays: loud somewhere
      assert.ok(Math.max(...file.slice(2)) > 200)
    })
  }
})
