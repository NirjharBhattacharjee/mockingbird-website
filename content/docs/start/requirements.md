---
title: System requirements
description: Which Macs, Linux and Windows computers mockingbird runs on, the disk space and programs it needs, and what it costs.
group: start
order: 5
nav: What you need
also: requirements, system requirements, gpu, graphics card, disk space, storage, ram, memory, offline, mac intel, linux, windows, internet
---

mockingbird runs on your own computer, so the computer matters a little. You don't need a graphics card, an account or a server.

## A computer

| Computer | Does it work? |
|---|---|
| Mac with an Apple chip (M1 or newer) | Yes |
| Mac with an Intel chip | No. Version 1.0.0 [stops when it starts](../help/troubleshooting.md#cannot-find-module--onnxruntime_bindingnode). |
| Linux on a PC (x64) | Yes, from Ubuntu 24.04 or Debian 13 on. Older ones come with [an ffmpeg that's too old](#other-programs). Not Alpine. |
| Linux on ARM | Yes, with [one thing missing](#linux-on-arm) |
| Windows on a PC (x64) | Yes |
| Windows on ARM | Not yet |

To see which chip your Mac has, open the Apple menu and choose **About This Mac**.

On a Mac with an Apple chip, mockingbird uses a bigger speech model that gets more words right. Everywhere else it uses a smaller one, because the big one would be slow there. You can [pick another](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/docs/MODELS.md).

## About 3 GB of space

| What | Size |
|---|---|
| The speech model | 1.1 GB on a Mac with an Apple chip, 0.2 GB elsewhere |
| A Chrome without a window, and its fonts | About 150 MB |
| The other tools, and mockingbird itself | About 1 GB |

Your videos need space of their own. mockingbird also keeps working files, so that the next edit goes faster. They can grow to several gigabytes, and you can [delete them at any time](../help/privacy.md#what-it-reads-and-keeps).

## An agent

An agent is an AI that can do things on your computer as well as chat. mockingbird has no AI of its own, so you need one. It works with Claude Code, Codex, Cursor, Gemini CLI, OpenCode, VS Code, and any other agent that can use tools over MCP, the usual way to give an agent new abilities.

If you don't have one, [get Claude Code](claude-code.md). It's the one that made the videos on this site. Its maker, Anthropic, asks for a paid plan or account. A chat on a website or a phone can't do this, because it can't reach the files on your computer.

## What it costs

mockingbird costs nothing, and has no paid version. Your agent is made by another company, which may ask for a plan or charge for what you use. A long edit uses more of it than a short question does.

## Other programs

**On a Mac:** [Homebrew](https://brew.sh). If you don't have it, the install command offers to get it. That needs an administrator's password, and takes 5 to 15 minutes on a new Mac. Homebrew then gets the rest.

**On Windows:** winget, which comes with Windows 11. It gets Git and ffmpeg. If it's missing, install **App Installer** from the Microsoft Store.

**On Linux:** git, curl, unzip and ffmpeg, which you install first. On Ubuntu and Debian, that's:

```sh
sudo apt install git curl unzip ffmpeg
```

ffmpeg does the cutting. You need version 6 or newer, because an older one can't measure sound the way mockingbird does, and every video with sound fails. Ubuntu 22.04 and Debian 12 have an older one. Version 8 is best: with 6 and 7, some videos can come out wrong. `ffmpeg -version` says which you have.

## Linux on ARM

mockingbird doesn't download a Chrome for it yet. Without one, captions are plain subtitles, and motion graphics and music can't be made.

If you have a Chrome or Chromium, tell mockingbird where it is:

```sh
export MOCKINGBIRD_CHROME=/usr/bin/chromium
```

An agent you start from the desktop doesn't see that line. Put it in `~/.profile`, and log in again.

## The internet

You need it to install, and your agent probably needs it to think. The editing itself works without it. See [what stays on your computer](../help/privacy.md).

## Where to go next

- [Get an agent](claude-code.md), if you don't have one
- [Install mockingbird](install.md)
