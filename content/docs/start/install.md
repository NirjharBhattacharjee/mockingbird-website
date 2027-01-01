---
title: Install mockingbird
description: Install the free mockingbird video editor on a Mac, Linux or Windows, check that it works, and update or remove it later.
group: start
order: 10
nav: Install
also: download, upgrade, homebrew, latest version, set up
---

You paste one command, then tell mockingbird which agents may use it. It usually takes a few minutes, most of it downloading.

## What you need

- **An agent** on this computer, such as Claude Code, Codex, Cursor or Gemini CLI. mockingbird has no AI of its own. If you don't have one, [get Claude Code first](claude-code.md).
- **A computer**: a Mac with an Apple chip (M1 or newer), Linux, or Windows on an ordinary PC (not ARM).
- **About 3 GB** of free space.

On Linux, install git, curl, unzip and ffmpeg with your package manager first. [System requirements](requirements.md) has the details for each computer.

## 1. Install it

You do this in a terminal, a window where you type commands. Paste the line and press Enter.

- **On a Mac:** press Cmd+Space, type `Terminal` and press Enter.
- **On Windows:** open the Start menu, type `PowerShell` and press Enter.

On a Mac or Linux, paste this:

```sh
curl -fsSL https://github.com/NirjharBhattacharjee/mockingbird/releases/latest/download/install.sh | bash
```

On Windows, paste this:

```powershell
irm https://github.com/NirjharBhattacharjee/mockingbird/releases/latest/download/install.ps1 | iex
```

You'll see a clock, then a green tick for each part as it's done. This is most of what it prints on a Mac:

```text
==> Installing mockingbird
    This takes a few minutes, most of it downloading 1.1 GB of models.
    ✓ tools: Bun, whisper-cpp, ffmpeg
    ✓ code: v1.0.0
    ✓ dependencies
    ✓ models
    ✓ Chrome

All set. mockingbird v1.0.0 is installed.
```

If it stops with `error:` instead, [look for the message here](../help/troubleshooting.md#installing).

**If your Mac has no Homebrew**, it offers to get that first. [Homebrew](https://brew.sh) is a free program that installs other programs. Press Enter for yes, then type your Mac's password. Nothing shows while you type it, not even dots, and that's normal. This can add 5 to 15 minutes.

It gets three things: ffmpeg, which cuts video, a speech model that turns talk into text (1.1 GB on a Mac with an Apple chip, 0.2 GB elsewhere), and a Chrome without a window, which draws captions and graphics (about 150 MB). It's safe to run again, and it skips what you already have.

If you use Homebrew on a Mac with an Apple chip, you can install it with that instead:

```sh
brew install nirjharbhattacharjee/mockingbird/mockingbird
mockingbird models pull
mockingbird models pull chrome
```

## 2. Connect your agent

Open a new terminal window, so that it knows the new command. On Ubuntu and Debian, log out and in again first. Then type:

```sh
mockingbird setup
```

It finds Claude Code, Cursor, Codex, Gemini CLI and, on a Mac, VS Code. It says which of them you have, and asks if it may add itself. Type `y` and press Enter. Then close your agent and open it again, because most agents only look for new tools when they start.

For OpenCode, any other agent, or the lines to add by hand, see [Connect your agent](connect.md).

## 3. Check it

```sh
mockingbird doctor
```

It checks every part. Anything missing has a line under it that says how to fix it. At the end it lists your agents, and whether each one has mockingbird.

## Let your agent do it

If your agent can run commands, as Claude Code and Codex can, paste this to it:

```ask
Set up mockingbird on this computer by following
https://raw.githubusercontent.com/NirjharBhattacharjee/mockingbird/main/docs/AGENT_INSTALL.md
```

## Update it

Run the install command again. If you used Homebrew, run `brew upgrade mockingbird`.

mockingbird never checks for updates, because that would mean using the network without asking you. New versions are listed [on GitHub](https://github.com/NirjharBhattacharjee/mockingbird/releases).

## Remove it

```sh
mockingbird uninstall
```

It lists what it will delete, and asks first. Your recordings, your edits and your finished videos stay, and so do ffmpeg and the other programs it used. If you installed it with Homebrew, run `brew uninstall mockingbird` afterwards.

On Windows, and on many Linux computers, version 1.0.0's `uninstall` [stops before it starts](../help/troubleshooting.md#executable-not-found-in-path). There you delete a few folders by hand.

## Where to go next

- [Make your first edit](first-edit.md)
- [Something isn't working](../help/troubleshooting.md)
