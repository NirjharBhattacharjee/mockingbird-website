---
title: How to get Claude Code
description: Install Claude Code on a Mac, Linux or Windows, sign in and open it, so you have an agent that can edit your videos.
group: start
order: 7
nav: Get an agent
also: claude, get claude, anthropic, sign in, log in, subscription, claude pro
---

mockingbird has no AI of its own. It gives editing tools to an agent, an AI that can do things on your computer, and the agent does the thinking.

If you already use Claude Code, Codex, Cursor or another agent, you have what you need: [install mockingbird](install.md). If you don't, get Claude Code. It's the one that made the videos on this site, and it takes a few minutes.

## What it costs

Claude Code is made by another company, Anthropic, and it isn't free. You need one of these from them:

- **A paid Claude plan**, such as Pro or Max. The free plan doesn't include Claude Code.
- **A Claude Console account**, where you put in money first and pay for what you use.

[Anthropic's page has the prices](https://claude.com/pricing). None of it comes to us.

## 1. Install it

You do this in a terminal, a window where you type commands:

- **On a Mac:** press Cmd+Space, type `Terminal` and press Enter.
- **On Windows:** open the Start menu, type `PowerShell` and press Enter.

On a Mac or Linux, paste this and press Enter:

```sh
curl -fsSL https://claude.ai/install.sh | bash
```

On Windows, paste this and press Enter:

```powershell
irm https://claude.ai/install.ps1 | iex
```

## 2. Open it and sign in

Open a new terminal window. Go to the folder your videos are in, and start Claude Code:

```sh
cd ~/Movies
claude
```

On Windows and Linux, that folder is usually `~/Videos`.

The first time, it asks you a few things:

1. **Which colours you like.** Press Enter to keep the one it picked.
2. **How you pay.** Pick "Claude account with subscription" if you have a plan, or "Anthropic Console account" if you put in money there.
3. **Your browser opens** so you can sign in. When the terminal says you're logged in, press Enter.

## 3. Say you trust the folder

It asks this the first time you open it in a folder:

```text
Trust this folder?

  /Users/you/Movies

❯ No, exit
  Yes, I trust this folder
```

Press the down arrow, then Enter. It starts on "No", so if you only press Enter, it closes again.

Now there's a line to type on, and that's all there is to it. You type what you want, and it answers. To close it, type `/exit`.

## Good to know

- "command not found" means the window was open before the install. Open a new one.
- There's also a Claude app with Claude Code inside and no terminal. `mockingbird setup` can't find that one yet, so get the one on this page.
- [Anthropic's own guide](https://code.claude.com/docs/en/quickstart) has more, and is always up to date.

## Where to go next

- [Install mockingbird](install.md)
