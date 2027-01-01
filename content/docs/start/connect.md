---
title: Connect your agent
description: Give mockingbird to Claude Code, Codex, Gemini CLI, OpenCode, Cursor, VS Code or any agent that speaks MCP, and check that it worked.
group: start
order: 15
nav: Connect your agent
also: claude desktop, mcp, api key, agent
---

mockingbird has no AI model of its own. The agent you already use does the thinking, and mockingbird gives it the tools to edit.

[Install mockingbird](install.md) first. Then one command connects most agents:

```sh
mockingbird setup
```

It lists the agents it finds, and asks before it adds itself to each. It edits an agent's settings file and leaves the rest of it as it was.

## Claude Code

<!-- agent: Claude Code -->

The plugin and the command by hand do the same job, so you only need one of them.

## Codex

<!-- agent: Codex -->

The last line lets a tool run for as long as a day, so a long video isn't cut off. If `mockingbird setup` left it out, add it.

## Gemini CLI

<!-- agent: Gemini CLI -->

The `timeout` is there for the same reason. It's a day, in milliseconds. Add it too if it's missing.

## OpenCode

<!-- agent: OpenCode -->

## Cursor

<!-- agent: Cursor -->

## VS Code

<!-- agent: VS Code -->

## Any other agent

<!-- agent: Any other -->

If the file has other servers in it, add only the `mockingbird` part beside them.

## On Windows, by hand

Many agents can't start `mockingbird` directly on Windows. In a JSON file, write it like this:

```json
{ "command": "cmd", "args": ["/c", "mockingbird", "mcp"] }
```

`mockingbird setup` does this for you.

## Check that it worked

Restart your agent, because most only look for new tools when they start. Then ask it:

```ask
Is mockingbird ready? Check its status.
```

It should answer with the speech model it will use, and whether anything is missing. You can also run `mockingbird doctor`, which lists your agents and says which of them have mockingbird.

If the agent can't find it, see [Something isn't working](../help/troubleshooting.md#my-agent-cant-find-mockingbird).

## Where to go next

- [Make your first edit](first-edit.md)
- [What goes to your agent, and what stays](../help/privacy.md)
