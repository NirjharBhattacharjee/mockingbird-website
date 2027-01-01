---
title: Install mockingbird
description: Install mockingbird on a Mac, Linux or Windows, connect it to your agent, and check that it works.
group: start
order: 10
nav: Install
---

You run one command, then tell mockingbird which agents may use it. Most of the wait is a download.

## What you need

- A Mac with [Homebrew](https://brew.sh), Linux (x64 or ARM) or Windows (x64)
- About 3 GB of free space
- An agent that can use tools over MCP, such as Claude Code, Codex, Cursor or Gemini CLI

On Linux, install git, curl, unzip and ffmpeg with your package manager first. ffmpeg should be version 8.0 or newer: an older one runs, but some videos can come out wrong.

## 1. Install it

On a Mac or Linux, paste this into a terminal:

```sh
curl -fsSL https://github.com/NirjharBhattacharjee/mockingbird/releases/latest/download/install.sh | bash
```

On Windows, paste this into PowerShell:

```powershell
irm https://github.com/NirjharBhattacharjee/mockingbird/releases/latest/download/install.ps1 | iex
```

It gets ffmpeg, a speech model (1.1 GB on an Apple Silicon Mac, 0.2 GB elsewhere) and a Chrome without a window, which draws captions and graphics (about 150 MB with its fonts). It checks mockingbird's own downloads before using them. It's safe to run again, and it skips what you already have.

On an Apple Silicon Mac, Homebrew works too:

```sh
brew install nirjharbhattacharjee/mockingbird/mockingbird
mockingbird models pull
mockingbird models pull chrome
```

## 2. Connect your agent

```sh
mockingbird setup
```

It finds Claude Code, Cursor, Codex, Gemini CLI and VS Code, and asks before it adds itself to each. Then restart your agent, because most agents only look for new tools when they start.

For any other agent, add a tool server that runs `mockingbird mcp`. Many agents keep these in a JSON file:

```json
{ "mcpServers": { "mockingbird": { "command": "mockingbird", "args": ["mcp"] } } }
```

## 3. Check it

```sh
mockingbird doctor
```

It checks every part. Anything missing has a line under it that says how to fix it. At the end it lists your agents, and whether each one has mockingbird.

## Let your agent do it

If you already have an agent that can run commands, paste this to it:

```ask
Set up mockingbird on this computer by following
https://raw.githubusercontent.com/NirjharBhattacharjee/mockingbird/main/docs/AGENT_INSTALL.md
```

## Update it or remove it

mockingbird never checks for updates, because that would mean using the network without asking you. To update, run the install command again. If you used Homebrew, run `brew upgrade mockingbird`.

To remove it, run `mockingbird uninstall`. It lists what it will delete and asks first. Your projects stay.

## Where to go next

- [Make your first edit](first-edit.md)
- [Something isn't working](../help/troubleshooting.md)
