// Copies the docs this site lists from mockingbird's docs/ into content/docs.
// Run with `bun run docs:sync`. It reads ../mockingbird, or $MOCKINGBIRD_DIR.
// Only the upstream files named in DOCS are copied. Site-owned docs
// (`site: true`) are never touched, and neither is any other file.

import { fileURLToPath } from 'node:url'

import { DOCS } from '../app/docs.ts'

let from = `${process.env.MOCKINGBIRD_DIR ?? '../mockingbird'}/docs`
let into = fileURLToPath(new URL('../content/docs/', import.meta.url))

for (let doc of DOCS) {
  if (doc.site) continue
  let src = Bun.file(`${from}/${doc.file}`)
  if (!(await src.exists())) throw new Error(`${from}/${doc.file} is missing: is MOCKINGBIRD_DIR a mockingbird checkout?`)
  await Bun.write(`${into}${doc.file}`, src)
  console.log(`copied ${doc.file}`)
}

// Pictures a synced doc shows as `assets/...` are served from /media/docs
// (see rewriteSrc in app/docs.ts). Copy each one, and stop if one is missing.
for (let doc of DOCS) {
  if (doc.site) continue
  let markdown = await Bun.file(`${from}/${doc.file}`).text()
  for (let [, path] of markdown.matchAll(/\]\((assets\/[^)\s]+)\)/g)) {
    let src = Bun.file(`${from}/${path}`)
    if (!(await src.exists())) throw new Error(`${doc.file} shows ${path}, which is missing from ${from}`)
    let out = fileURLToPath(new URL(`../public/media/docs/${path.slice('assets/'.length)}`, import.meta.url))
    await Bun.write(out, src)
    console.log(`copied ${path}`)
  }
}
