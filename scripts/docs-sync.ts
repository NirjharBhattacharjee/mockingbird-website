// Copies the docs this site lists from mockingbird's docs/ into content/docs.
// Run with `bun run docs:sync`. It reads ../mockingbird, or $MOCKINGBIRD_DIR.
// Only the upstream files named in DOCS are copied. Site-owned docs
// (`site: true`) are never touched, and neither is any other file.

import { cp, mkdir } from 'node:fs/promises'

import { DOCS } from '../app/docs.ts'

let from = `${process.env.MOCKINGBIRD_DIR ?? '../mockingbird'}/docs`
let into = new URL('../content/docs/', import.meta.url)

for (let doc of DOCS) {
  if (doc.site) continue
  let src = Bun.file(`${from}/${doc.file}`)
  if (!(await src.exists())) throw new Error(`${from}/${doc.file} is missing: is MOCKINGBIRD_DIR a mockingbird checkout?`)
  await Bun.write(new URL(doc.file, into), src)
  console.log(`copied ${doc.file}`)
}

// Pictures the docs show (COLOUR.md) are served from /media/docs.
let pictures = `${from}/assets/colour`
if (await Bun.file(`${pictures}/match-nasa.png`).exists()) {
  let out = new URL('../public/media/docs/colour/', import.meta.url)
  await mkdir(out, { recursive: true })
  await cp(pictures, out.pathname, { recursive: true })
  console.log('copied assets/colour')
}
