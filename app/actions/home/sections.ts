// The home page, in order. Each section has its own file here, so two people
// never edit the same one. The page (home-page.tsx), the pixel field and the
// list of sections all read this.

export interface SectionInfo {
  id: string
  /** Its name in the list of sections. */
  label: string
  /** The accent it's lit in, one of the flavour's colours. */
  hue: 'sky' | 'teal' | 'blue' | 'mauve' | 'lavender' | 'green' | 'peach' | 'yellow' | 'red'
  /** What the pixels draw beside its heading: a shape in public/lib/shapes.ts. */
  shape?: string
}

export const SECTIONS = [
  { id: 'top', label: 'mockingbird', hue: 'sky' },
  { id: 'edit', label: 'One edit', hue: 'sky', shape: 'film' },
  { id: 'hands', label: 'By hand', hue: 'lavender', shape: 'hands' },
  { id: 'colour', label: 'Colour', hue: 'peach', shape: 'wheel' },
  { id: 'shorts', label: 'Shorts', hue: 'mauve', shape: 'shorts' },
  { id: 'ask', label: 'What to ask', hue: 'sky', shape: 'ask' },
  { id: 'motion', label: 'Graphics', hue: 'red', shape: 'motion' },
  { id: 'tools', label: 'Tools', hue: 'teal', shape: 'pipeline' },
  { id: 'agents', label: 'Your agent', hue: 'lavender', shape: 'agents' },
  { id: 'flavours', label: 'Flavours', hue: 'mauve', shape: 'flavours' },
  { id: 'local', label: 'Stays local', hue: 'yellow', shape: 'lock' },
  { id: 'install', label: 'Install', hue: 'green', shape: 'terminal' },
  { id: 'questions', label: 'Questions', hue: 'blue', shape: 'questions' },
  { id: 'involved', label: 'Get involved', hue: 'red', shape: 'heart' },
  { id: 'fly', label: 'Fly', hue: 'blue', shape: 'road' },
] as const satisfies readonly SectionInfo[]

export type SectionId = (typeof SECTIONS)[number]['id']

export function section(id: SectionId): SectionInfo {
  return SECTIONS.find((s) => s.id === id)!
}
