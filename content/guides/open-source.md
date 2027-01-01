---
path: /open-source-ai-video-editor
order: 40
title: What is an open source AI video editor?
search: Open source AI video editors, compared from their own pages
description: What the words promise and what they don’t, nine free editors and tools side by side with their sources, and when to pick another one.
nav: Open source AI video editors
share: opensource
checked: "2027-01-01"
answer: It’s an editor whose code anyone can read, change and share, with AI doing some of the work. Open source doesn’t tell you that your video stays on your computer, or that the AI is free. Those are two more questions, and this page answers them for nine of them.
---

![Half a minute cut from Spring, graded and set to new music by an agent in mockingbird](film:spring-calm)

We make one of these, mockingbird, so read us with that in mind. Everything about the others comes from their own pages, read on 1 January 2027. We haven’t tested them against each other, so nothing here says which makes better videos.

## Three things “AI” can mean

- **It hears the words.** A speech model turns the sound into text, for captions or for cutting by what’s said. This can run on an ordinary computer.
- **It makes the choices.** You say what you want, and a language model picks the parts and the order. That model usually runs at a company, and costs something.
- **It makes the pictures.** You describe a shot and it’s generated. Most of the editors below are for footage you already have.

## Nine to choose from

### Editors you work with your hands

| Name | Licence | What’s in it |
|---|---|---|
| [Kdenlive](https://kdenlive.org) | GPL 3.0 | A full timeline. [It turns speech into text](https://docs.kdenlive.org/en/effects_and_filters/speech_to_text.html) on your computer, and can cut by it. |
| [Shotcut](https://www.shotcut.org/features/) | GPL 3.0 | A full timeline for Windows, Mac and Linux, with speech to text. |
| [OpenCut](https://github.com/OpenCut-app/OpenCut) | MIT | Being written again from the start, with a server for agents planned. Its page sends you to the older version for now. |

### Editors an agent works in

| Name | Licence | What’s in it |
|---|---|---|
| [OpenChatCut](https://github.com/0xsline/OpenChatCut) | AGPL 3.0 | A timeline with many tracks and a chat, in your browser. Exports to other editors too. There’s also a paid desktop edition. |
| [OpenEdit](https://www.veed.io/tools/openedit), from VEED | Apache 2.0. The part that makes the video is closed, and Chrome can do that job instead | Edits footage and can generate it too. Makes the video on your computer, and sends the sound to VEED to get the words. Only for newer Macs, for now. |
| [mockingbird](/) | MIT | You ask, and your own agent edits. Gets the words and makes the video on your computer. |

### Tools without a window

| Name | Licence | What’s in it |
|---|---|---|
| [auto-editor](https://github.com/WyattBlue/auto-editor) | Public domain | Cuts the silences with one command, and can hand the cut to Premiere, Resolve, Final Cut Pro, Shotcut or Kdenlive. |
| [video-use](https://github.com/browser-use/video-use) | MIT | Instructions and scripts for a coding agent. Gets the words from ElevenLabs, with a key. |
| [Kinocut](https://github.com/KyaniteLabs/kinocut) | Apache 2.0 | 210 single operations that an agent can call, on your computer. |

## What mockingbird does

You write what you want in your own words, to Claude Code, Codex, Gemini CLI, OpenCode or another agent. It reads the words in your footage, looks at stills, makes a cut, draws captions and titles, adds music made from code, sets the loudness and checks the result.

![A finished trailer on the timeline, in the editor that comes next](shot:timeline)

There’s no watermark, no account and no paid version. <!-- release -->

## What it doesn’t do

- **It doesn’t think for itself.** You bring an agent, and that may need a plan or a key.
- **It doesn’t make footage.** It edits what you filmed.
- **It isn’t quick for one small thing.** Trimming a clip by hand takes less time than asking.
- **It has no version for phones or Windows on ARM.**
- **It takes space.** About 3 GB, most of it for hearing speech and drawing graphics.

## Pick something else if

- **You like to drag clips yourself.** Kdenlive and Shotcut are made for that, and they’ve been at it for years.
- **You need the silences gone, and nothing more.** auto-editor does it with no agent at all.
- **You want to hand the project to somebody who uses Premiere or Final Cut Pro.** auto-editor and OpenChatCut both list files for that. mockingbird [saves them too](/docs/tools/export), without the colour and the captions, but we haven’t opened them there yet.
- **You don’t mind closed source.** [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) has a free version with colour, sound and effects in one program. Cutting by the words is in [the paid one](https://www.blackmagicdesign.com/products/davinciresolve/studio), for $295.
- **You work on it with other people, in a browser.** [Descript](https://www.descript.com/pricing) is made for that. It’s a paid service with a small free plan, and your files are kept on its servers.

## How to check any of them in five minutes

1. **Open the file called LICENSE.** “Free to use” and “source available” aren’t the same as open source. Some forbid making money with it.
2. **Look for a second licence.** One part, often the one that makes the video, can have its own.
3. **Search its page for “API key”.** That shows which steps happen somewhere else.
4. **Look at when it last changed,** and whether somebody answers when people report a problem.
5. **Turn off the internet and try it.** [What stays on your computer](/local-ai-video-editor) has more on that.

Something wrong or out of date here? [Tell us](https://github.com/NirjharBhattacharjee/mockingbird/issues/new/choose), with a link to the page that says so.

## Next

- [Which parts of a local editor really are local](/local-ai-video-editor)
- [Edit video with Claude Code](/edit-video-with-claude-code)
- [Install mockingbird](/docs/start/install)
