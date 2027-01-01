// The site's pictures. Each has a file in content/media, written by
// `bun scripts/media.ts`, so two people adding pictures never meet.

import { readdirSync, readFileSync } from 'node:fs'

export const FLAVOURS = ['mocha', 'macchiato', 'frappe', 'latte'] as const
export type Flavour = (typeof FLAVOURS)[number]

export interface Media {
  /** What it shows, for someone who can't see it. */
  alt: string
  width: number
  height: number
  /** The widths it was made in, smallest first. */
  widths: number[]
  /** Its folder in public/media. */
  folder: string
  /** Changes when the picture does, so a browser never keeps an old one. */
  version: string
  /** Set when there's one for each flavour: the page shows the one that matches. */
  flavours?: Flavour[]
  /** Whose film it shows, by its id in credits.ts. */
  credit?: string
  /** It in a few dozen pixels, for while it loads: a dark one and a light one, or `any`. */
  mosaic: { mocha?: string; latte?: string; any?: string }
}

const folder = new URL('../content/media/', import.meta.url)

const all = new Map<string, Media>(
  readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => [file.slice(0, -5), JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as Media]),
)

export const pictureNames = () => [...all.keys()]

export function media(name: string): Media {
  let found = all.get(name)
  if (!found) throw new Error(`There's no picture called "${name}". Make it with: bun scripts/media.ts ${name} ...`)
  return found
}

/** The address of one of a picture's files. */
export function mediaUrl(name: string, width: number, type: 'avif' | 'webp', flavour: Flavour = 'mocha'): string {
  let { folder, flavours, version } = media(name)
  return `/media/${folder}/${name}${flavours ? `-${flavour}` : ''}-${width}.${type}?v=${version}`
}

/** The WebP's width: one size, for the few browsers that can't read AVIF. */
export const webpWidth = ({ widths }: Media) => Math.min(1600, Math.max(...widths))
