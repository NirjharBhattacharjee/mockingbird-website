---
title: What stays on your computer
description: What mockingbird reads, what it keeps, when it uses the network, and what your agent may send to its own provider.
group: help
order: 20
nav: Privacy
---

mockingbird never sends your footage anywhere. There's no account, and it sends nothing about what you do with it.

One thing does depend on you: the agent you use.

## What your agent sends

mockingbird gives your agent words, stills and measurements, because that's how it decides an edit. If your agent runs in the cloud, as Claude Code does, it can send those to the company behind it, the same as if you'd pasted them into a chat.

If that matters for a video, use an agent with a model that runs on your computer. Then nothing leaves it.

## When mockingbird uses the network

Only for downloads you ask for: the installer, `mockingbird setup` (which asks first) and `mockingbird models pull`. It never checks for updates.

Titles, graphics and music are code your agent writes. They run with the network blocked.

## What it reads and keeps

- **Your footage** is read where it is, and never changed or moved.
- **Your projects** are ordinary folders. They stay if you remove mockingbird.
- **Working files**, such as drafts' pieces and the words of a video, are kept in `~/.mockingbird` so the next edit is faster. Most have a size limit, and what you haven't used for longest goes first. They can include parts of your footage and your transcripts, and you can delete the `cache` folder in there at any time.
- **Names you taught it, and what you said about colour**, are kept until you remove them.
- **Conversations in the editor** are kept on your computer until you delete the thread.

> [!WARNING]
> These files aren't encrypted, so anyone who can use your account on this computer can read them.

## The editor

The editor is a page that your own computer serves to itself. Other devices can't reach it, and it opens only with the link that `mockingbird workspace` prints.

## Permissions

mockingbird needs none to edit. A Mac may ask once whether your terminal can open Desktop, Documents or Downloads. Recording a voiceover with `mockingbird record` needs the microphone, and it records only while that command runs.

## The long version

[Security and privacy](https://github.com/NirjharBhattacharjee/mockingbird/blob/staging/docs/SECURITY_PRIVACY.md) in mockingbird's own docs lists every file it keeps, and what it can't protect you from.

If you find a hole, [report it privately](https://github.com/NirjharBhattacharjee/mockingbird/blob/main/SECURITY.md).
