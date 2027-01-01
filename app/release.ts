// What's out, in one place. When a release goes out, change it here and every
// page that says so follows: the strip over the nav, the home page, the docs.

export const RELEASE = {
  version: '1.0.0',
  /** Whether the editor's window is in it. Until then the site says it comes next. */
  editor: false,
  /** How many tools it gives an agent. The next release's are in content/tools. */
  tools: 27,
}

/** What a docs page about the editor says first, until a release has it. Nothing after that. */
export const editorSoon = RELEASE.editor ? '' : `The editor comes with the next release. Version ${RELEASE.version} doesn’t have it yet.`

/** The same for the page of a tool that came after that release. */
export const toolSoon = RELEASE.editor ? '' : `This tool comes with the next release. Version ${RELEASE.version} doesn’t have it yet.`

/** And for a job that goes better with those tools: grading. */
export const colourSoon = RELEASE.editor
  ? ''
  : `Version ${RELEASE.version} grades one clip at a time: it fixes what’s dark, flat or washed out, and can put the same look on each. The tools that match all the shots in one go, or take the colours from a picture, come with the next release.`

/** The same beside the first screen's buttons, after "Version 1.0.0 is out". */
export const outToday = RELEASE.editor
  ? 'The editor you see here, and the tools it gives Claude Code, Codex and other agents.'
  : `${RELEASE.tools} editing tools for Claude Code, Codex and other agents, with no window yet.`

/** Right under the app's window on the first screen. */
export const windowSoon = RELEASE.editor ? '' : 'This window comes with the next release.'

/** What someone who installs it today gets, in a sentence or two. */
export const whatsOut = RELEASE.editor
  ? `Version ${RELEASE.version} is out, with the editor.`
  : `Version ${RELEASE.version} is out. It gives your agent ${RELEASE.tools} editing tools. The editor’s window comes with the next release.`
