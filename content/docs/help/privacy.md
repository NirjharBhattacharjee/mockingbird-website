---
title: "Privacy: what stays on your computer"
description: What mockingbird reads, what it keeps, when it uses the network, and what your agent may send to its own provider.
group: help
order: 20
nav: Privacy
also: telemetry, analytics, upload, cloud, data, private, security, permissions
---

mockingbird never sends your footage, its sound or its words anywhere, and there's no account to make.

Two things are worth knowing. Your agent may send what it's given to the company behind it. And up to version 1.0.0, two parts mockingbird is built with [tell their makers something about your computer](#what-version-100-sends).

## What your agent sends

mockingbird gives your agent words, stills and measurements, because that's how it decides an edit. If your agent runs in the cloud, as Claude Code does, it can send those to the company behind it, the same as if you'd pasted them into a chat.

If that matters for a video, use an agent with a model that runs on your computer. Then the words and stills stay there too.

## When mockingbird uses the network

For downloads you ask for: the installer, `mockingbird setup` (which asks first) and `mockingbird models pull`. It never checks for updates.

Titles, graphics and music are code your agent writes. They run with the network blocked.

## What version 1.0.0 sends

mockingbird has no tracking of its own, but two parts made by others do. This is true of version 1.0.0 and every version before it. The next release turns both off, except that on Windows the second can still happen.

- **On a Mac or Linux, the part that finds speech and people tells Microsoft** an id for your computer, its model, system, processor, memory and kind of connection, and how often its models ran and for how long. ([The details](https://github.com/NirjharBhattacharjee/mockingbird/issues/1027))
- **If mockingbird crashes, Bun, the program it runs on, sends its makers a crash report**: Bun's version, your system and where in the program it crashed. ([The details](https://github.com/NirjharBhattacharjee/mockingbird/issues/1028))

We found no footage, sound, words or file names of yours in either.

To turn both off now, on a Mac or Linux, run these in a terminal and start your agent from that same terminal:

```sh
export ORT_DISABLE_TELEMETRY=1
export DO_NOT_TRACK=1
```

To keep it that way, put the two lines in `~/.zshrc` on a Mac or `~/.bashrc` on most Linux computers. Other programs read `DO_NOT_TRACK` too, as a request not to track you.

Codex doesn't pass those lines on to mockingbird. If you use Codex, add this at the end of `~/.codex/config.toml`:

```toml
[mcp_servers.mockingbird.env]
ORT_DISABLE_TELEMETRY = "1"
DO_NOT_TRACK = "1"
```

## What it reads and keeps

- **Your footage** is read where it is, and never changed or moved.
- **Your projects** are ordinary folders. They stay if you remove mockingbird.
- **Working files**, such as pieces of previews and the words of a video, are kept in the `cache` folder in `~/.mockingbird`, so the next edit is faster. They can include parts of your footage and what was said in it. In version 1.0.0 they have no size limit. From the next release most of them do, and what you haven't used for longest goes first. You can delete the `cache` folder at any time when nothing is being made.
- **Names you taught it, and what you said about colour**, are kept until you remove them.
- **Conversations in the editor** are kept on your computer until you delete the thread.

> [!WARNING]
> These files aren't encrypted, so anyone who can use your account on this computer can read them.

## The editor

<!-- editor -->

The editor is a page that your own computer serves to itself. Other devices can't reach it, and it opens only with the link that `mockingbird workspace` prints.

## Permissions

mockingbird needs none to edit. A Mac may ask once whether your terminal can open Desktop, Documents or Downloads. Recording a voiceover with `mockingbird record` needs the microphone, and it records only while that command runs.

## The long version

[Security and privacy](https://github.com/NirjharBhattacharjee/mockingbird/blob/staging/docs/SECURITY_PRIVACY.md) in mockingbird's own docs lists every file it keeps, and what it can't protect you from.

If you find a hole, [report it privately](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/SECURITY.md).
