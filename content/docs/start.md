---
title: "Getting started"
description: "Install mockingbird, connect your agent and make your first edit."
group: start
order: 1
---

mockingbird is the video editing engine for AI agents. You give your agent a recording, and it edits it with mockingbird's tools, on your computer.

Your footage never leaves your machine. There's no account, no cloud and no usage limit, and every feature is free.

## What you need

- A Mac with [Homebrew](https://brew.sh), Linux (x64 or ARM) or Windows (x64)
- About 3 GB of free space
- An AI agent that speaks MCP, such as Claude Code, Codex, Cursor or Gemini CLI

## 1. Install

On a Mac or Linux, run this in a terminal:

```sh
curl -fsSL https://github.com/NirjharBhattacharjee/mockingbird/releases/latest/download/install.sh | bash
```

On Windows, run this in PowerShell:

```powershell
irm https://github.com/NirjharBhattacharjee/mockingbird/releases/latest/download/install.ps1 | iex
```

The installer sets up what mockingbird runs on: ffmpeg and a speech-to-text engine, which it gets from Homebrew on a Mac, your package manager on Linux (it tells you the command if one is missing) and winget on Windows. It then downloads the speech model and the headless Chrome that captions and motion graphics are drawn in. Each download is checked against its sha256. It's safe to run again, and it skips what you already have.

On an Apple Silicon Mac you can use Homebrew instead:

```sh
brew install nirjharbhattacharjee/mockingbird/mockingbird
mockingbird models pull
mockingbird models pull chrome
```

If your computer blocks the program, see ["Apple could not verify mockingbird"](/docs#apple-could-not-verify-mockingbird) in the user guide.

## 2. Connect your agent

```sh
mockingbird setup
```

It finds Claude Code, Cursor, Codex, Gemini CLI and VS Code, whichever you have, and asks before adding mockingbird to each. It edits their settings rather than replacing them.

Then check everything:

```sh
mockingbird doctor
```

It checks every part, says what's broken and how to fix it, and lists which agents have mockingbird.

**Other ways to connect**

- **The Claude Code plugin.** It gives your agent mockingbird's editing playbooks for hooks, pacing, captions and motion design. In Claude Code:

  ```text
  /plugin marketplace add NirjharBhattacharjee/mockingbird
  /plugin install mockingbird@mockingbird
  ```

- **Let your agent do it.** Paste this into your agent and it installs mockingbird, checks it and connects itself:

  ```text
  Set up mockingbird on this computer by following
  https://raw.githubusercontent.com/NirjharBhattacharjee/mockingbird/main/docs/AGENT_INSTALL.md
  ```

  The steps are on [Set up with an agent](/docs/agent-install).

- **By hand.** Any agent that speaks MCP can run `mockingbird mcp`. See [Tools for agents](/docs/mcp#register-it).

## 3. Your first edit

Start your agent and ask for an edit the way you'd brief an editor:

> Cut a 60-second vertical short with captions from ~/Movies/talk.mp4.

Here's what happens next.

1. Your agent transcribes the video and reads it, to find the best moment.
2. It looks at stills to see where the speaker is, and frames the shot.
3. If the edit has titles or graphics, it asks you which look you want, and shows you a look board. It waits for your yes before it renders.
4. It makes word-by-word captions and renders.

You get an MP4 next to the original, with the loudness set to what YouTube, Shorts, Reels and TikTok play at. mockingbird never overwrites a file, so your recording is untouched. A second render gets a new file name.

Watch the result before you share it. mockingbird measures what it can, such as size, length and loudness, but only you can say whether the edit is good. Tell your agent what to change and it edits again.

## Things to ask for

> Edit ~/Movies/tutorial.mov into a tighter YouTube video. Cut the long pauses and false starts, and write chapters.

> Transcribe ~/Desktop/interview.m4a.

> Make three shorts from this talk, each under 45 seconds.

> Add a title card and some quiet background music to ~/Movies/demo.mp4.

> Make the colour of this clip warmer, and match the shots so the cuts don't jump.

> Cut the pauses out of this recording, but leave the ones where I'm thinking.

To see what your agent can do, read [The engine](/docs/engine).

## If you'd rather see it

The editor is a window where you talk to your agent and see each change as pictures, with a timeline and colour tools. It releases on 1 January 2027. The engine works today without it. See [The editor](/docs/editor).

## Stuck?

- Run `mockingbird doctor`. It names what's wrong and how to fix it.
- Your agent can't find `mockingbird`: give its MCP settings the full path. `command -v mockingbird` prints it.
- A long file stops partway: your agent cut the call off. In Claude Code, raise `MCP_TOOL_TIMEOUT`.
- A name comes out wrong in a transcript: `mockingbird dictionary add "<the right spelling>"`.
- More fixes are in [Troubleshooting](/docs#troubleshooting).
- Still stuck? [Open an issue](https://github.com/NirjharBhattacharjee/mockingbird/issues/new/choose) on GitHub.

## Update or remove

mockingbird never checks for updates, because that would be a network call it doesn't make. To update, run the install command again, or `brew upgrade mockingbird`. To remove it, run `mockingbird uninstall`. It lists what it will remove and asks once.
