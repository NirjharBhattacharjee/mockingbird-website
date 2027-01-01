import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const known = new Map<string, string>()

/** A file in public/ with ?v= and a hash of what's in it, so its address changes when it does. */
export function versioned(path: string): string {
  let address = process.env.NODE_ENV === 'development' ? undefined : known.get(path)
  if (!address) {
    let hash = createHash('sha256').update(readFileSync(new URL(`../public${path}`, import.meta.url))).digest('hex')
    address = `${path}?v=${hash.slice(0, 8)}`
    known.set(path, address)
  }
  return address
}
