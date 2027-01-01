---
path: /edit-video-with-codex-cursor-gemini-opencode
order: 20
title: Edit video with Codex, Cursor, Gemini CLI or OpenCode
search: Edit video with Codex, Cursor, Gemini CLI or OpenCode
description: How to give a coding agent tools for real footage, what differs between the four, and the time limit that stops long videos.
nav: Edit video with Codex or Cursor
share: agents
checked: "2027-01-01"
answer: All four can edit real footage once you give them tools for it, and you ask in the same words in each. What differs is how you connect them, and how long each lets one tool run. Codex stops a tool after a minute unless you change that, which is too short for a long video.
---

![A 25 second vertical short, cut from a wide film with one request](film:tears-short)

## What they all need

None of these agents can play a video. Each one can read text, look at pictures and run tools. So it needs tools that turn footage into words with times, stills and measurements, and that make the cut when it has decided.

We made the short above with Claude Code. mockingbird’s tools are the same whichever agent holds them, but the agent makes the choices, so expect a different cut from each. We haven’t timed the same edit in all of them, so there’s no ranking here.

Pick a model that can look at pictures. Without that, it edits from the words alone, and can’t see that somebody has walked out of the frame.

## The limit that matters

Turning an hour of speech into text takes minutes, not seconds, and so does making a long video. Every agent has a limit for how long one tool may run. These are the limits their own documentation gives:

| Agent | Stops a tool after | Where you change it |
|---|---|---|
| [Codex](https://developers.openai.com/codex/mcp) | 60 seconds | `tool_timeout_sec` |
| [Gemini CLI](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md) | 10 minutes | `timeout`, in milliseconds |
| [OpenCode](https://opencode.ai/docs/mcp-servers/) | 12 hours | `mcp.timeout` |
| Cursor | We found no number | |

If an edit works on a short clip and fails on a long one, look here first.

## Connect yours

[Install mockingbird](/docs/start/install) first. <!-- release -->

### Codex

<!-- agent: Codex -->

Check that the last line is there, even if `mockingbird setup` did the rest.

### Gemini CLI

<!-- agent: Gemini CLI -->

### OpenCode

<!-- agent: OpenCode -->

### Cursor

<!-- agent: Cursor -->

Another agent? [Connect your agent](/docs/start/connect) has VS Code, and the lines for anything else that speaks MCP.

## See if it worked

Restart the agent, because most only look for new tools when they start. Then ask it:

```ask
Is mockingbird ready? Check its status.
```

If it is, try something small, on a short video:

```ask
Cut the long pauses out of talk.mp4, and show me what you took out.
```

Then something with a shape to it. This is the whole request behind the short at the top:

```ask
Make a 25 second vertical short from the opening scene on the bridge, where they argue about his robot hand. Keep whoever is talking in frame, add punchy word-by-word captions, and end on the best line.
```

## If something gets in the way

- **It asks you before every tool.** Codex and Gemini CLI can each be told to trust one server: `default_tools_approval_mode` in Codex, `trust` in Gemini CLI. Do that only for a server you’ve read about.
- **It writes ffmpeg commands instead of using the tools.** Say “use mockingbird” in your request. Plain ffmpeg is fine for a trim. It doesn’t know what anyone said.
- **On Windows it can’t start the server.** Some agents can’t run that kind of command directly. [Here’s the line that works](/docs/start/connect#on-windows-by-hand).

## What goes where

mockingbird edits on your own computer. The agent is a separate thing: the words and stills it asks for go to whoever runs its model, and it may need a plan or a key. For Gemini CLI, Google asks for a paid API key, unless you already have Gemini Code Assist Standard or Enterprise, which it no longer sells to new customers.

OpenCode can also use a model that runs on your own computer. Then [the words and stills stay there too](/local-ai-video-editor).

## Next

- [Edit video with Claude Code, with every step of a real edit](/edit-video-with-claude-code)
- [What a video editing MCP server gives an agent](/video-editing-mcp-server)
- [Things you can make, with the words to ask for each](/docs/make)
