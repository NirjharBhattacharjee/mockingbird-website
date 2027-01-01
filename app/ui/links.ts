import { RELEASE } from '../release.ts'

const REPO = 'https://github.com/NirjharBhattacharjee/mockingbird'

export const links = {
  repo: REPO,
  releases: `${REPO}/releases`,
  release: `${REPO}/releases/tag/v${RELEASE.version}`,
  issues: `${REPO}/issues`,
  newIssue: `${REPO}/issues/new/choose`,
  issue: (n: number) => `${REPO}/issues/${n}`,
  license: `${REPO}/blob/main/LICENSE`,
  contributing: `${REPO}/blob/main/CONTRIBUTING.md`,
  docs: '/docs',
  start: '/docs/start/install',
  firstEdit: '/docs/start/first-edit',
  editor: '/docs/editor',
  make: '/docs/make',
  tools: '/docs/tools',
  engine: '/docs/tools',
  mcp: '/docs/tools',
  troubleshooting: '/docs/help/troubleshooting',
  manualInstall: `${REPO}/blob/staging/docs/README.md#manual-install`,
  privacy: '/docs/help/privacy',
  philosophy: '/docs/philosophy',
  /** Its maker's page, which says how to get it. */
  claudeCode: 'https://claude.com/claude-code',
}

const DOWNLOAD = `${REPO}/releases/latest/download`

export const install = {
  script: `curl -fsSL ${DOWNLOAD}/install.sh | bash`,
  powershell: `irm ${DOWNLOAD}/install.ps1 | iex`,
  brew: [
    'brew install nirjharbhattacharjee/mockingbird/mockingbird',
    'mockingbird models pull',
    'mockingbird models pull chrome',
  ].join('\n'),
  setup: 'mockingbird setup',
  agent: [
    'Set up mockingbird on this computer by following',
    'https://raw.githubusercontent.com/NirjharBhattacharjee/mockingbird/main/docs/AGENT_INSTALL.md',
  ].join('\n'),
  plugin: ['/plugin marketplace add NirjharBhattacharjee/mockingbird', '/plugin install mockingbird@mockingbird'].join('\n'),
}
