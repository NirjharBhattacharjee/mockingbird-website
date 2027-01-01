// The sounds a docs page plays. Each is public/media/sounds/<name>.m4a and has a
// file in content/sounds, written by `bun scripts/sound.ts`.

import { readdirSync, readFileSync } from 'node:fs'

export interface Sound {
  seconds: number
  /** Whose film it's from, by its id in credits.ts. */
  credit?: string
  /** Changes when the sound does, so a browser can keep a file for good. */
  version: string
}

const folder = new URL('../content/sounds/', import.meta.url)

const all = new Map<string, Sound>(
  readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .map((file) => [file.slice(0, -5), JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Sound]),
)

export const sound = (name: string): Sound | undefined => all.get(name)

export const soundUrl = (name: string) => `/media/sounds/${name}.m4a?v=${all.get(name)?.version}`
export const soundNames = () => [...all.keys()]
