// The site's films: finished videos made with mockingbird. Each has a file in
// content/films, written by `bun scripts/film.ts`, and a poster among the
// pictures, called <name>-poster.

import { existsSync, readdirSync, readFileSync } from 'node:fs'

export interface Film {
  /** Set when it's silent and plays by itself. */
  loop?: boolean
  title: string
  /** What happens in it, for someone who can't see it. */
  alt: string
  width: number
  height: number
  seconds: number
  /** What a browser asks itself before it picks a file. */
  codecs: { av1: string; h264: string }
  /** Where its clips start, from its own project, in seconds. */
  cuts?: number[]
  /** `drawn`: its captions are in the picture already, so ours start off. */
  captions?: 'track' | 'drawn'
  /** Whose film it's made from, by its id in credits.ts. */
  credit: string
  /** Changes when the film does, so a browser can keep a file for good. */
  version: string
}

const folder = new URL('../content/films/', import.meta.url)

const all = new Map<string, Film>(
  readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => [file.slice(0, -5), JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Film]),
)

export const filmNames = () => [...all.keys()]

export function film(name: string): Film {
  let found = all.get(name)
  if (!found) throw new Error(`There's no film called "${name}". Make it with: bun scripts/film.ts ${name} ...`)
  return found
}

/** The address of one of a film's files. */
export const filmUrl = (name: string, type: 'av1.mp4' | 'h264.mp4' | 'vtt') => `/media/films/${name}.${type}?v=${film(name).version}`

/** What's said in a film, line by line, from its captions. */
export function filmWords(name: string): string[] {
  let file = new URL(`../public/media/films/${name}.vtt`, import.meta.url)
  if (!existsSync(file)) return []
  let cues = readFileSync(file, 'utf8').trim().split('\n\n').slice(1)
  return cues.map((cue) => cue.split('\n').slice(1).join(' '))
}

/** Seconds as the editor writes them: 0:12. */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
