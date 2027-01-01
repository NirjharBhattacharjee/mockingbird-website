---
title: What you need
description: The computer, the disk space and the other programs that mockingbird needs, and what each one is for.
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
| Mac with an Intel chip | Yes |
| Linux on a PC (x64) | Yes, from about Ubuntu 22.04 or Debian 12 on. Not Alpine. |
| Linux on ARM | Yes, with [one thing missing](#linux-on-arm) |
| Windows on a PC (x64) | Yes |
| Windows on ARM | Not yet |

On a Mac with an Apple chip, mockingbird uses a bigger speech model that gets more words right. Everywhere else it uses a smaller one, because the big one would be slow there. You can [pick another](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/docs/MODELS.md).

## About 3 GB of space

| What | Size |
|---|---|
| The speech model | 1.1 GB on a Mac with an Apple chip, 0.2 GB elsewhere |
| A Chrome without a window, and its fonts | About 150 MB |
| The other tools, and mockingbird itself | About 1 GB |

Your videos need space of their own.

## An agent

mockingbird doesn't think for itself. You need an agent that can use tools over MCP, such as Claude Code, Codex, Cursor, Gemini CLI, OpenCode or VS Code. mockingbird is free, but your agent may ask for a plan or a key.

## Other programs

**On a Mac:** [Homebrew](https://brew.sh). If you don't have it, the install command offers to get it. That needs an administrator's password, and takes 5 to 15 minutes on a new Mac. Homebrew then gets the rest.

**On Windows:** winget, which comes with Windows 11. It gets Git and ffmpeg. If it's missing, install **App Installer** from the Microsoft Store.

**On Linux:** git, curl, unzip and ffmpeg, which you install first. On Ubuntu and Debian, that's:

```sh
sudo apt install git curl unzip ffmpeg
```

ffmpeg does the cutting. Version 8.0 or newer is best: an older one runs, but some videos can come out wrong. The one from your package manager may be older, and `ffmpeg -version` says which you have.

## Linux on ARM

There's no Chrome to download for it. Without one, captions are plain subtitles, and motion graphics and music can't be made.

If you have a Chrome or Chromium, tell mockingbird where it is:

```sh
export MOCKINGBIRD_CHROME=/usr/bin/chromium
```

An agent you start from the desktop doesn't see that line. Put it in `~/.profile`, and log in again.

## The internet

You need it to install, and your agent probably needs it to think. The editing itself works without it. See [what stays on your computer](../help/privacy.md).

## Where to go next

- [Install mockingbird](install.md)
