// The tools mockingbird gives an agent. content/tools/tools.json is what the app
// itself lists (`bun run tools:sync` refreshes it). What a tool is called here in
// plain words, and which group it's in, is ours: a test fails for one without.
// So is what each setting does, in content/tools/settings.yaml.

import { readFileSync } from 'node:fs'

export const TOOL_GROUPS = [
  'Watch and listen',
  'Cut',
  'Words',
  'Colour',
  'Sound',
  'Motion and looks',
  'Screen recordings',
  'Set up',
] as const
export type ToolGroup = (typeof TOOL_GROUPS)[number]

/** Group by group, in the order they're shown. Each summary is under 12 words. */
export const SUMMARIES: Record<ToolGroup, Record<string, string>> = {
  'Watch and listen': {
    transcribe: 'Turns speech into text, with a time for every word',
    frames: 'Takes stills from a video, to see what is on screen',
    scenes: 'Finds the cuts in a video',
    measure: 'Reads a finished video’s size, length and loudness',
  },
  Cut: {
    edit: 'Builds the cut and changes it one step at a time',
    pauses: 'Finds the pauses, and the clips that leave them out',
    sync: 'Lines up several recordings of one take by their sound',
    track: 'Follows a face, a logo or anything else through a shot',
    effects: 'Lists the picture and sound effects a clip can have',
    render: 'Makes a quick draft, or the finished video',
    export: 'Saves the edit for Final Cut, Resolve or Premiere',
  },
  Words: {
    captions: 'Makes captions that light up each word as it’s said',
    dictionary_add: 'Teaches mockingbird how to spell a name',
    dictionary_list: 'Lists the names it already knows',
  },
  Colour: {
    color_read: 'Looks at every shot and measures its light',
    color_grade: 'Grades every clip in a project in one go',
    color_match: 'Gives a clip the colours of a picture you like',
    color_lut: 'Brings in, lists and saves colour files',
    color_notes: 'Remembers what you’ve said about colour',
    scopes: 'Measures brightness, colour and skin in the picture',
  },
  Sound: {
    audio_stats: 'Measures loudness, background noise, and music under speech',
    music: 'Makes background music from code, with nothing to license',
  },
  'Motion and looks': {
    motion: 'Draws titles and moving graphics, written as code',
    look: 'Shows you a look to say yes to before the edit',
  },
  'Screen recordings': {
    screen_frames: 'Saves exact full-size frames of a recording',
    screen_changes: 'Finds when the screen changed, and by how much',
    screen_watch: 'Puts timed stills on one sheet, and measures loudness',
    screen_privacy: 'Looks for email addresses, file paths and names on screen',
    screen_normalize: 'Gives an uneven recording a steady frame rate',
    screen_render: 'Zooms, blurs and points at things in a screen recording',
  },
  'Set up': {
    guide: 'Gives your agent tips for one kind of video',
    status: 'Says whether mockingbird is ready, and what’s missing',
  },
}

/** What you'd have each one do, in a few of your own words: how the home page lists them. */
export const JOBS: Record<string, string> = {
  transcribe: 'Write down what’s said',
  frames: 'Look at any moment',
  scenes: 'Find the cuts in a video',
  measure: 'Check a finished video',
  edit: 'Cut and join clips',
  pauses: 'Take out the pauses',
  sync: 'Line up two cameras',
  track: 'Follow a face or a logo',
  effects: 'Blur, steady or slow down',
  render: 'Make the video',
  export: 'Finish it in another editor',
  captions: 'Add captions',
  dictionary_add: 'Teach it to spell a name',
  dictionary_list: 'See the names it knows',
  color_read: 'See the light in every shot',
  color_grade: 'Grade a whole video',
  color_match: 'Match a picture you like',
  color_lut: 'Use a LUT',
  color_notes: 'Remember what you like',
  scopes: 'See if a shot is too dark',
  audio_stats: 'Check the music isn’t too loud',
  music: 'Make background music',
  motion: 'Draw titles that move',
  look: 'Choose a look first',
  screen_frames: 'Save a still of a screen',
  screen_changes: 'Find when a screen changed',
  screen_watch: 'See a recording at a glance',
  screen_privacy: 'Spot private details',
  screen_normalize: 'Even out the frame rate',
  screen_render: 'Zoom in on a screen',
  guide: 'Get tips for your kind of video',
  status: 'Check that it all works',
}

/** What v1.0.0 doesn't have. */
const SINCE_V1 = ['color_grade', 'color_lut', 'color_match', 'color_notes', 'color_read']

/** The parts of a JSON schema the tools use. */
export interface Schema {
  type?: string
  description?: string
  enum?: string[]
  minimum?: number
  maximum?: number
  maxItems?: number
  maxLength?: number
  items?: Schema
  oneOf?: Schema[]
  properties?: Record<string, Schema>
  required?: string[]
}

export interface Tool {
  name: string
  /** The app's own text about it, written for an agent. */
  description: string
  inputSchema: Schema
  group: ToolGroup
  summary: string
  /** From JOBS. */
  job: string
  isNew: boolean
}

const listed = JSON.parse(readFileSync(new URL('../content/tools/tools.json', import.meta.url), 'utf8')) as {
  tools: Pick<Tool, 'name' | 'description' | 'inputSchema'>[]
}

/** The names the app lists, whether or not they have a summary here. */
export const listedTools = (): string[] => listed.tools.map((tool) => tool.name)

const all: Tool[] = TOOL_GROUPS.flatMap((group) =>
  Object.entries(SUMMARIES[group]).flatMap(([name, summary]) => {
    let found = listed.tools.find((tool) => tool.name === name)
    return found ? [{ ...found, group, summary, job: JOBS[name], isNew: SINCE_V1.includes(name) }] : []
  }),
)

/** Every tool, group by group. */
export const tools = (): Tool[] => all

export const tool = (name: string): Tool | undefined => all.find((one) => one.name === name)

export interface ToolOption {
  name: string
  /** What it does. Empty when the app doesn't say. */
  words: string
  /** "Number", "One of", "List", ... */
  type: string
  choices: string[]
  limits?: string
  default?: string
  needed: boolean
  /** What goes inside it, when it's a group of settings or a list of them. */
  inside: ToolOption[]
}

const TYPES: Record<string, string> = {
  string: 'Text',
  number: 'Number',
  integer: 'Whole number',
  boolean: 'Yes or no',
  array: 'List',
  object: 'Settings',
}

function limits({ type, minimum, maximum, maxItems, maxLength }: Schema): string | undefined {
  // "0.000976563 to 1" is more than anyone needs to know
  if (minimum !== undefined && maximum !== undefined) return `${Number(minimum.toFixed(3))} to ${maximum}`
  if (minimum !== undefined) return `${minimum} or more`
  if (maximum !== undefined) return `up to ${maximum}`
  if (type === 'array' && maxItems) return `up to ${maxItems}`
  if (maxLength) return `up to ${maxLength} characters`
}

const capital = (words: string) => words.replace(/^[a-z](?![a-z]*[A-Z_])/, (first) => first.toUpperCase())

/** Takes the default out of the words: "(default 0.4)", "; default 5" at the end, "Default: the middle." */
function takeDefault(words: string): { words: string; default?: string } {
  let found =
    words.match(/\s*\(default:? ([^();]+)\)/i) ??
    words.match(/(?:^|; )default:? ([^;,]{1,40})\.?$/i) ??
    words.match(/\s*\bDefault: (.{1,70}?)(?:\.(?=\s|$)|$)/)
  return found ? { words: words.replace(found[0], ''), default: found[1] } : { words }
}

/** The app's words are written for an agent: say paths the way a person would. */
const plain = (words: string) =>
  words
    .replace(/^Absolute path to /, '')
    .replace(/^Absolute path for /, 'Where to save ')
    .replace(/^Absolute local video path$/, 'The video')
    .replace(/^New absolute (\S+) path$/, 'Where to save the $1 file')

function option(name: string, schema: Schema, needed: boolean): ToolOption {
  let variants = schema.oneOf ?? [schema]
  let choices = variants.flatMap((one) => one.enum ?? [])
  let holds = schema.items ?? variants.find((one) => one.properties) ?? {}
  let text = (schema.description ?? '').replace(/\s+/g, ' ').trim()
  // "`threshold` ... (default 0.04), `ratio` ...": those defaults belong to what's inside
  let said: { words: string; default?: string } =
    schema.type === 'object' && /`\w+`.*\(default/.test(text) ? { words: text } : takeDefault(text)
  if (schema.type === 'boolean') said.default = said.default?.replace(/^(true|on)\b/, 'yes').replace(/^(false|off)\b/, 'no')
  // "1 to 120" and nothing else, or in front of what the limits already say
  let range = said.words.match(/^([\d.]+)(?: to |-)([\d.]+)(?:$|: )/)
  if (range) said.words = said.words.slice(range[0].length)
  let type = [...new Set(variants.map((one) => TYPES[one.type ?? ''] ?? 'Anything'))].join(' or ').toLowerCase()
  return {
    name,
    ...said,
    words: capital(plain(said.words.trim())).replace(/([^.?!])$/, '$1.'),
    type: choices.length && variants.length === 1 ? 'One of' : type[0].toUpperCase() + type.slice(1),
    choices,
    limits: limits(schema) ?? (range ? `${range[1]} to ${range[2]}` : undefined),
    needed,
    inside: options(holds),
  }
}

/** A tool's options, in the app's order. */
export const options = ({ properties = {}, required = [] }: Schema): ToolOption[] =>
  Object.entries(properties).map(([name, schema]) => option(name, schema, required.includes(name)))

/** What we say about a setting, by its name, or "clips.from" for one inside another. */
type Said = Record<string, string | { words: string; default?: string }>

const said = Bun.YAML.parse(readFileSync(new URL('../content/tools/settings.yaml', import.meta.url), 'utf8')) as Record<string, Said | undefined>

const inOurWords = (all: ToolOption[], ours: Said, within = ''): ToolOption[] =>
  all.map((one) => {
    let name = within + one.name
    let mine = ours[name]
    return { ...one, ...(typeof mine === 'string' ? { words: mine } : mine), inside: inOurWords(one.inside, ours, `${name}.`) }
  })

/** A tool's settings, said for the person whose video it is. */
export const settings = (tool: Tool): ToolOption[] => inOurWords(options(tool.inputSchema), said[tool.name] ?? {})

/** The settings the app has that settings.yaml says nothing about, and what it says about ones that are gone: "render.clips.from". */
export function settingsToFix(): { unsaid: string[]; gone: string[] } {
  let names = (all: ToolOption[], within: string): string[] => all.flatMap((one) => [within + one.name, ...names(one.inside, `${within}${one.name}.`)])
  let has = listed.tools.flatMap((tool) => names(options(tool.inputSchema), `${tool.name}.`))
  let ours = Object.entries(said).flatMap(([tool, words]) => Object.keys(words ?? {}).map((name) => `${tool}.${name}`))
  return { unsaid: has.filter((name) => !ours.includes(name)), gone: ours.filter((name) => !has.includes(name)) }
}
