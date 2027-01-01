// The home page, in order. Each section has its own file here, so two people
// never edit the same one. The page (home-page.tsx), the pixel field and the
// list of sections all read this.

import type { Ambient } from '../public/lib/ambient.ts'

export interface SectionInfo {
  id: string
  /** Its name in the list of sections. */
  label: string
  /** The accent it's lit in, one of the flavour's colours. */
  hue: 'sky' | 'teal' | 'blue' | 'mauve' | 'lavender' | 'green' | 'peach' | 'yellow' | 'red'
  /** How the pixels behind it move (public/lib/ambient.ts). */
  world?: Ambient
  /** What the pixels draw there: a shape in public/lib/shapes.ts. Without one they scatter into the background. */
  shape?: string
  /** It shows the editor's window, which comes with a later release (release.ts). */
  editor?: boolean
}

export const SECTIONS = [
  { id: 'top', label: 'mockingbird', hue: 'sky' },
  { id: 'edit', label: 'One edit', hue: 'sky', world: 'rush', shape: 'film' },
  { id: 'ask', label: 'What to ask', hue: 'blue', world: 'flock' },
  { id: 'shorts', label: 'Shorts', hue: 'mauve', world: 'rush' },
  { id: 'colour', label: 'Colour', hue: 'peach', world: 'rise', shape: 'wheel' },
  { id: 'motion', label: 'Graphics', hue: 'red', world: 'rise' },
  { id: 'hands', label: 'The editor', hue: 'lavender', world: 'rush', editor: true },
  { id: 'flavours', label: 'Flavours', hue: 'mauve', world: 'rise', editor: true },
  { id: 'today', label: 'Today', hue: 'green', world: 'fall' },
  { id: 'agents', label: 'Your agent', hue: 'lavender', world: 'rise' },
  { id: 'tools', label: 'Tools', hue: 'teal', world: 'orbit', shape: 'pipeline' },
  { id: 'local', label: 'Stays local', hue: 'yellow', world: 'motes', shape: 'lock' },
  { id: 'install', label: 'Install', hue: 'green', world: 'fall' },
  { id: 'questions', label: 'Questions', hue: 'blue', world: 'flock' },
  { id: 'involved', label: 'Get involved', hue: 'red', world: 'flock' },
  { id: 'fly', label: 'Fly', hue: 'blue', world: 'rush', shape: 'road' },
] as const satisfies readonly SectionInfo[]

export type SectionId = (typeof SECTIONS)[number]['id']

export function section(id: SectionId): SectionInfo {
  return SECTIONS.find((s) => s.id === id)!
}
