import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

const script = readFileSync(join(import.meta.dirname, '../public/theme-init.js'), 'utf8')

/** The flavour the page ends up in, for a browser that remembers `saved`. */
function flavourFor(saved: string | null) {
  let root = { dataset: { flavor: 'mocha' }, classList: { add() {} }, style: { setProperty() {} } }
  new Function('document', 'localStorage', 'window', script)({ documentElement: root }, { getItem: () => saved }, { innerWidth: 1440 })
  return root.dataset.flavor
}

describe('theme-init.js', () => {
  it('keeps a remembered flavour, and gives the default for one that is gone', () => {
    assert.equal(flavourFor('latte'), 'latte')
    assert.equal(flavourFor('halloween'), 'mocha')
    assert.equal(flavourFor(null), 'mocha')
  })
})
