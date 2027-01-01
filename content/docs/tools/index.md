---
title: Every tool, and what to say to use it
description: "The video editing tools mockingbird gives Claude Code, Codex, Cursor and other MCP agents: what each one does and how an edit uses them."
group: tools
order: 0
nav: All the tools
---

mockingbird gives your agent a set of tools. You don't call them yourself: you say what you want, and your agent picks.

It helps to know [what they can do](#every-tool), because then you know what to ask for.

## Who does what

**Your agent decides.** It reads the words, picks the moments, sets the pace and chooses how things look.

**mockingbird does the work.** It listens, measures, cuts, draws and makes the video. It makes none of the creative choices.

## How an edit goes

1. **Watch and listen.** An agent can't watch a video, so `transcribe` gives it the words with their times, and `frames` gives it stills.
2. **Cut.** `edit` changes the cut a step at a time. It keeps it in a project file, `project.json`, a small list of what plays when. Your footage isn't touched.
3. **Dress it.** `captions`, `motion`, `music` and the colour tools add the rest.
4. **Check.** `measure`, `audio_stats` and `scopes` measure what the agent can't see or hear.
5. **Make it.** `render` turns the edit into a video: a quick preview, then the full MP4. The tool calls the preview a draft.

## Every tool

Under each is something you could say that makes your agent use it. Press the words to copy them, and put in your own file.

<!-- tools -->

## What one looks like at work

Say you ask for the pauses to go. Your agent uses a tool:

```call
{ "pauses": { "path": "talk.mp4", "minPause": 0.5, "margin": 0.2 } }
```

mockingbird listens to the file and answers with every pause it found, and the stretches to keep. Your agent reads that, decides, and makes the cut. You see all of it in the editor, and none of it is yours to write.

These are the settings that tool has, straight from the app:

<!-- options: pauses
path: The video or sound file to listen to.
from: Where to start listening, in seconds.
to: Where to stop, in seconds.
noise: How quiet counts as a pause, in dB. Raise it when there's a fan or traffic behind the voice.
shortest: The shortest pause to tell your agent about, in seconds.
minPause: The shortest pause to cut, in seconds.
margin: How much of each pause to leave in, in seconds, so the cut doesn't feel rushed.
-->

## What to know

- Every tool runs on your computer. None of them sends your footage anywhere.
- What a tool tells your agent, such as the words in your video, goes wherever your agent sends it. See [what stays on your computer](../help/privacy.md).
- A tool never writes over a video you already have.
- If you're a developer, [MCP.md](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/docs/MCP.md) in mockingbird's repository goes deeper. Your agent gets every option from the tools themselves.

## Where to go next

- [Things you can make](../make/index.md)
- [Connect your agent](../start/connect.md)
