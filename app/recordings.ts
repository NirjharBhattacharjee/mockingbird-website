// Short films of somebody using the editor, one for each tab of its bottom
// panel. Each has a file in content/recordings, written by
// `bun scripts/recording.ts`, and its last moment among the pictures, called
// hand-<name> and hand-<name>-phone.

import { readdirSync, readFileSync } from 'node:fs'

export interface Recording {
  /** What happens in it, for someone who can't see it. */
  alt: string
  /** Whose film is open in the editor, by its id in credits.ts. */
  credit: string
  seconds: number
  /** Where each of its steps starts, in seconds. */
  steps: number[]
  /** Changes when the recording does, so a browser can keep a file for good. */
  version: string
}

/** Each is recorded dark and light. The flavours between show the dark one. */
export const RECORDED = ['mocha', 'latte'] as const
/** Cropped for a computer, and again for a phone. */
export const SHAPES = ['wide', 'phone'] as const
export type Shape = (typeof SHAPES)[number]

const folder = new URL('../content/recordings/', import.meta.url)

export const recordingNames = () =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.slice(0, -5))
    .sort()

export const recording = (name: string) => JSON.parse(readFileSync(new URL(`${name}.json`, folder), 'utf8')) as Recording

export const recordingFile = (name: string, shape: Shape, flavour: (typeof RECORDED)[number], codec: 'av1' | 'h264') =>
  `/media/hands/${name}-${shape}-${flavour}.${codec}.mp4`
