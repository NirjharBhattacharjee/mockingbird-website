// The home page, in order. Each section has its own file here, so two people
// never edit the same one. The page (home-page.tsx), the pixel field and the
// list of sections all read this.

export interface SectionInfo {
  id: string
  /** Its name in the list of sections. */
  label: string
  /** The accent it's lit in, one of the flavour's colours. */
  hue: 'sky' | 'teal' | 'blue' | 'mauve' | 'lavender' | 'green' | 'peach' | 'yellow' | 'red'
  /** What the pixels draw there: a shape in public/lib/shapes.ts. Without one they scatter into the background. */
  shape?: string
  /** It shows the editor's window, which comes with a later release (release.ts). */
  editor?: boolean
}

export const SECTIONS = [
  { id: 'top', label: 'mockingbird', hue: 'sky' },
  { id: 'edit', label: 'One edit', hue: 'sky', shape: 'film' },
  { id: 'ask', label: 'What to ask', hue: 'blue' },
  { id: 'shorts', label: 'Shorts', hue: 'mauve' },
  { id: 'colour', label: 'Colour', hue: 'peach', shape: 'wheel' },
  { id: 'motion', label: 'Graphics', hue: 'red' },
  { id: 'hands', label: 'The editor', hue: 'lavender', editor: true },
  { id: 'flavours', label: 'Flavours', hue: 'mauve', editor: true },
  { id: 'agents', label: 'Your agent', hue: 'lavender' },
  { id: 'tools', label: 'Tools', hue: 'teal', shape: 'pipeline' },
  { id: 'local', label: 'Stays local', hue: 'yellow', shape: 'lock' },
  { id: 'install', label: 'Install', hue: 'green', shape: 'terminal' },
  { id: 'questions', label: 'Questions', hue: 'blue' },
  { id: 'involved', label: 'Get involved', hue: 'red' },
  { id: 'fly', label: 'Fly', hue: 'blue', shape: 'road' },
] as const satisfies readonly SectionInfo[]

export type SectionId = (typeof SECTIONS)[number]['id']

export function section(id: SectionId): SectionInfo {
  return SECTIONS.find((s) => s.id === id)!
}
