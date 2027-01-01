// The docs pages that used to be here, and what replaced each. Their addresses
// are in people's bookmarks and in mockingbird's own files, so they keep working.

const REPO_DOCS = 'https://github.com/NirjharBhattacharjee/mockingbird/blob/staging/docs'

const MOVED: Record<string, string> = {
  start: '/docs/start/install',
  'agent-install': '/docs/start/install#let-your-agent-do-it',
  engine: '/docs/tools',
  mcp: '/docs/tools',
  colour: '/docs/make#one-look-across-every-shot',
  privacy: '/docs/help/privacy',
  // for people working on mockingbird, so they live with its code
  architecture: `${REPO_DOCS}/ARCHITECTURE.md`,
  database: `${REPO_DOCS}/DATABASE.md`,
  models: `${REPO_DOCS}/MODELS.md`,
}

export const movedPaths = () => Object.keys(MOVED)

/** Where an old page is now. */
export const movedTo = (path: string): string | undefined => (Object.hasOwn(MOVED, path) ? MOVED[path] : undefined)
