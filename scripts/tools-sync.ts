// Asks mockingbird itself which tools it has, and writes them to content/tools/tools.json.
//
//   bun run tools:sync                                  the mockingbird you have installed
//   bun run tools:sync bun ../mockingbird/apps/daemon/src/cli.ts    one you have the code of
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'

import { SUMMARIES } from '../app/tools.ts'

let command = process.argv.slice(2)
let app = Bun.spawn([...(command.length ? command : ['mockingbird']), 'mcp'], { stdin: 'pipe', stdout: 'pipe', stderr: 'inherit' })
let giveUp = setTimeout(() => app.kill(), 30_000)
let lines = createInterface({ input: Readable.fromWeb(app.stdout as never) })[Symbol.asyncIterator]()

function say(message: object) {
  app.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
  app.stdin.flush()
}

async function ask(id: number, method: string, params: object) {
  say({ id, method, params })
  for (let line = await lines.next(); !line.done; line = await lines.next()) {
    let answer = JSON.parse(line.value)
    if (answer.id !== id) continue
    if (answer.error) throw new Error(`${method}: ${answer.error.message}`)
    return answer.result
  }
  throw new Error(`mockingbird stopped, or took over 30 seconds, before it answered ${method}`)
}

let info = await ask(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'mockingbird-website', version: '1' } })
say({ method: 'notifications/initialized' })
let { tools } = (await ask(2, 'tools/list', {})) as { tools: { name: string }[] }
clearTimeout(giveUp)
app.stdin.end()
await app.exited

await Bun.write(new URL('../content/tools/tools.json', import.meta.url), JSON.stringify({ info, tools }, null, 1))
let known = Object.values(SUMMARIES).flatMap((group) => Object.keys(group))
let fresh = tools.map((tool) => tool.name).filter((name) => !known.includes(name))
console.log(`${tools.length} tools, from mockingbird ${info.serverInfo.version}`)
if (fresh.length) console.log(`Give these a summary and a group in app/tools.ts: ${fresh.join(', ')}`)
console.log('Now `bun run test` says which settings need words in content/tools/settings.yaml, and which are gone.')
