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

/** And for a page about a job that needs those tools. */
export const colourSoon = RELEASE.editor
  ? ''
  : `The tools that match shots and grade a whole video come with the next release. Version ${RELEASE.version} doesn’t have them yet.`

/** What someone who installs it today gets, in a sentence or two. */
export const whatsOut = RELEASE.editor
  ? `Version ${RELEASE.version} is out, with the editor.`
  : `Version ${RELEASE.version} is out. It gives your agent ${RELEASE.tools} editing tools. The editor’s window comes with the next release.`
