---
path: /video-editing-mcp-server
order: 30
title: What a video editing MCP server gives your agent
search: Video editing MCP server, what it does and how to choose
description: Four kinds of MCP server for video, what to ask before you install one, and five real calls that turn a slow talk into a finished cut.
nav: A video editing MCP server
share: mcp
checked: "2027-01-01"
answer: It’s a program that hands an AI agent a set of tools for video, so the agent can look at footage, cut it and check the result. MCP is the shared language they speak, so one server works with Claude Code, Codex, Cursor and many others.
---

## Five calls, from footage to a cut

An agent does this for you. Here it is without one, so you can see what really passes between them. We sent these calls by hand to mockingbird, with a minute of two people talking by a fire, from Sintel.

First, is everything there?

```call
{ "status": {} }
```

Then, where does nobody speak?

```call
{ "pauses": { "path": "talk.mp4" } }
```

```result
32 pauses, start end length (s):
0.00 1.32 1.32
2.84 3.26 0.42
5.33 7.05 1.71
(shortened: 3 of 32)

clips: [{"from":1.17,"to":2.99},{"from":3.11,"to":5.48}, ...]
```

![The same talk as sound. The red parts are silent, and were cut](shot:doc-pauses-cut)

What does it look like? This gives a still every ten seconds, as files the agent opens.

```call
{ "frames": { "path": "talk.mp4", "every": 10 } }
```

Keep two parts and join them, as a new file:

```call
{ "render": { "path": "talk.mp4", "clips": [{ "from": 2.79, "to": 5.37 }, { "from": 7.39, "to": 10.23 }], "out": "short-cut.mp4" } }
```

```result
short-cut.mp4 (00:05.41), sound -28.9 LUFS, brought to -14.6 LUFS
```

And is the result what was asked for?

```call
{ "measure": { "path": "short-cut.mp4" } }
```

```result
size 962x410
length 5.4s
loudness -14.8 LUFS, true peak -1.0 dBTP
```

Nothing in there is clever. The server finds, cuts and measures. Which two parts to keep is the agent’s choice, and yours. We used a build made after version 1.0.0, and 1.0.0 takes the same five calls.

## Four kinds

They’re all called video MCP servers, and they do different jobs.

- **Single operations on files.** Trim, join, resize, add sound, usually with ffmpeg. [Kinocut](https://github.com/KyaniteLabs/kinocut), once called mcp-video, is one: free, Apache 2.0, on your own computer, with 210 tools, of which it shows an agent 18 at first.
- **A remote control for an editor.** [davinci-resolve-mcp](https://github.com/samuelgursky/davinci-resolve-mcp) drives DaVinci Resolve while it’s open. It’s made for the paid Studio version, and its page describes a way round for the free one. Best if Resolve is already where you work.
- **A door to an online service.** [Descript](https://www.descript.com/pricing) and [OpusClip](https://www.opus.pro/pricing) both have one. There’s little to install, and the work happens on their computers, with an account there.
- **A whole edit, kept as a project.** mockingbird is this kind. It hears the words, keeps the cut in a file it can change a step at a time, draws captions and titles, and makes the video on your computer.

## What to ask before you install one

- **Where does the video go?** To a service, or nowhere?
- **How does the agent see?** An agent can’t watch a video. Look for stills, and words with their times.
- **Can it check itself?** Something should measure the finished file: its size, length and loudness.
- **What happens to your original?** It should never be written over.
- **Can you change one thing later?** With single operations, a shorter second clip can mean doing the rest again. With a project, it’s one change.
- **How much does it say?** An agent reads the list of tools as it works, and that uses up some of what it can hold. mockingbird 1.0.0 lists 27 tools in about 37,000 characters. Kinocut’s first list is smaller, at about 23,000.
- **Who made it?** A server runs on your computer with your permissions. Read its code, or know who has.

## What’s in this one

![Some of the tools at work: music, the edit and a draft, in the editor that comes next](shot:working)

- **Watch and listen:** `transcribe`, `frames`, `scenes`, `pauses`
- **Cut and make:** `edit`, `render`, `captions`, `export`
- **Draw and play:** `motion` for titles and graphics, `music`, `look`
- **Check:** `measure`, `audio_stats`, `scopes`
- **Screen recordings:** six tools, such as `screen_privacy`, which finds email addresses to cover

[Every tool has a page](/docs/tools) with its options and a real result. <!-- release -->

It doesn’t make footage from a description, and it has no AI model of its own. It talks only to the agent that started it, and stops with it.

## Connect it

[Install mockingbird](/docs/start/install), then let it find your agents. It asks before it adds itself to each:

```sh
mockingbird setup
```

Or put this in the file where your agent keeps its servers:

<!-- agent: Any other -->

## Next

- [Edit video with Claude Code](/edit-video-with-claude-code)
- [Edit video with Codex, Cursor, Gemini CLI or OpenCode](/edit-video-with-codex-cursor-gemini-opencode)
- [Open source AI video editors, compared](/open-source-ai-video-editor)
- [Connect any agent, step by step](/docs/start/connect)
