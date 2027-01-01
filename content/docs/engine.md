---
title: "The engine"
description: "What your agent can do with mockingbird, in plain words."
group: tools
order: 1
---

The engine is the part of mockingbird that edits video. It's a set of tools that your AI agent can use, and it runs on your computer.

You don't use the engine directly. You talk to your agent, and your agent uses the engine.

## Who does what

**Your agent decides.** It reads the transcript, picks the moments, chooses the pacing and says what the captions and titles should look like. It makes those choices with its own model.

**The engine does the work.** It transcribes the speech, pulls stills, measures the sound and the picture, cuts, frames, captions, animates and renders. It makes no editing choices of its own.

The engine works with Claude Code, Codex, Cursor, Gemini CLI, VS Code and any other agent that speaks MCP, the standard way for an agent to use tools. Every agent gets the same tools.

## The tools

Your agent picks which to use. Every option is on [Tools for agents](/docs/mcp).

### Look and listen

An agent can't watch or hear a video. These tools tell it what's in one.

| Tool | What it does |
|---|---|
| `transcribe` | Turns speech into text with timestamps, down to each word, with names spelled your way |
| `frames` | Pulls stills from a video, so the agent can see what's on screen |
| `scenes` | Finds where the shot changes, like a cut to b-roll or a new slide |
| `audio_stats` | Measures the sound |
| `pauses` | Finds the pauses in the sound, to cut |
| `measure` | Measures a finished video's size, length and loudness |
| `scopes` | Measures the picture, the way a colourist reads scopes: brightness, clipping, saturation and skin tone |
| `screen_frames`, `screen_changes`, `screen_watch`, `screen_privacy` | Look at a screen recording: exact frames, what changed and when, a contact sheet with loudness, and email addresses and file paths on screen |

### Edit

| Tool | What it does |
|---|---|
| `edit` | Keeps an edit in a project file that the agent changes step by step: trim, split, move, speed, transitions, text, overlays and effects. Cutting by words works here too |
| `captions` | Makes word-by-word captions, timed to the finished cut |
| `render` | Makes the video. See below |
| `effects` | Lists the colour and sound effects a clip can take, with their ranges |
| `track` | Follows a face or a logo through a video, so a blur or a grade stays on it |
| `sync` | Lines up several recordings of one take by their sound, for a multi-camera edit |
| `export` | Writes the edit out for Final Cut, DaVinci Resolve or Premiere, to finish it there |
| `screen_normalize`, `screen_render` | Rebuild a screen recording's frames at a steady rate before cutting it, and render a camera that zooms to what matters, with spotlights, blur and click markers |

### Make

| Tool | What it does |
|---|---|
| `motion` | Renders animated titles, graphics and 3D pages, which the agent writes as code |
| `look` | Shows a look the agent designed for this video, as a board of stills, so you can say yes before it edits |
| `music` | Writes background music as code, with no samples to license |

### Colour

| Tool | What it does |
|---|---|
| `color_match` | Matches a clip to the look of a reference picture or video |
| `color_lut` | Lists, imports and exports LUTs and other colour files |

The `grade` effect, which the agent sets with `edit`, holds a clip's whole grade. `scopes` measures the result. The details are on [Colour](/docs/colour).

### Playbooks

| Tool | What it does |
|---|---|
| `guide` | Hands the agent a playbook for one job: a short, a long-form video, a product demo, motion graphics, colour or a final review |

### Housekeeping

| Tool | What it does |
|---|---|
| `status` | Shows whether mockingbird is ready, and which model it's using |
| `dictionary_list`, `dictionary_add` | Lists and adds the names and words it should spell your way |

## What a render does

`render` is the tool that makes the video. It:

- **Cuts on word boundaries**, so a cut never lands in the middle of a word.
- **Frames the shot.** For a vertical video it crops around the speaker. For a screen recording with a webcam, it puts the screen on top and the face below.
- **Adds captions**, word by word, with the spoken word lit.
- **Adds the rest**: titles, b-roll, music that drops while someone speaks, and sound effects.
- **Sets the loudness to -14 LUFS**, the level YouTube, Shorts, Reels and TikTok play at. A quiet phone recording doesn't sound weak next to everything else.

It can also make a quick draft first, so the agent can check a cut before the full render. The video is written next to your source, and mockingbird never overwrites a file.

## What runs on your computer

Everything the engine does runs on your computer:

- **Transcription.** Whisper, a speech model, runs on your machine. Silero finds where the speech is, so Whisper hears speech and not silence.
- **Cutting, framing and mixing.** ffmpeg.
- **Captions, titles, graphics and music.** A headless Chrome draws them. The pages an agent writes can't reach the network.

## What's downloaded, once

When you install, mockingbird downloads:

- The speech model: Whisper `large-v3` on an Apple Silicon Mac (1.1 GB), and the smaller `small` elsewhere (0.2 GB).
- A headless Chrome and its fonts, about 150 MB.

You ask for each download, by running the installer, `mockingbird setup` or `mockingbird models pull`, and each file is checked against its sha256. Those are the only times mockingbird uses the network. It never checks for updates, never sends usage data and has no account.

Where your text goes is up to your agent. A transcript that your agent reads goes to your agent's model provider, the same as if you'd pasted it into a chat. With an agent that runs a local model, nothing leaves your computer. See [Security and privacy](/docs/privacy).

## More

- [Getting started](/docs/start): install and make your first edit
- [Tools for agents](/docs/mcp): every tool and option
- [The editor](/docs/editor): a window for working with your agent
- [Models](/docs/models): every model it runs, and why
- [Philosophy](/docs/philosophy): why it's free, local and open
