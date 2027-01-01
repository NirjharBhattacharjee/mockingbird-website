---
title: Something isn't working
description: What to do when mockingbird won't start, your agent can't find it, a long video stops partway, or a name is spelled wrong.
group: help
order: 10
nav: Troubleshooting
---

Start here. It checks every part, and says how to fix what's broken:

```sh
mockingbird doctor
```

## My agent can't find mockingbird

Restart the agent first, because most agents only look for new tools when they start. Then run `mockingbird setup` again.

If that doesn't help, give the agent's settings the full path to mockingbird. This prints it on a Mac or Linux:

```sh
command -v mockingbird
```

## It says a command isn't found

Open a new terminal window. One that was open during the install doesn't know about the new command yet.

## It can't find the speech model

If you see `Whisper model not found`, download it again:

```sh
mockingbird models pull
```

## A long video stops partway

Your agent gave up waiting. Most agents have a limit on how long one tool may run:

- **Codex and Gemini CLI:** run `mockingbird setup`, which raises it to a day.
- **Claude Code:** raise `MCP_TOOL_TIMEOUT`, which is in milliseconds.
- **Cursor's command line:** it stops after a minute and can't be changed. Use Cursor's editor for long videos.

## A name comes out wrong

Teach it the spelling once, and every later video gets it right:

```sh
mockingbird dictionary add "Catppuccin"
mockingbird dictionary add "cat puck => Catppuccin"
```

The second one says what it hears, then what to write. You can also just tell your agent.

## The first transcription is slow to start

On a Mac, the first one pauses for about 15 seconds while macOS gets the graphics chip ready. After that it starts right away.

## "Apple could not verify mockingbird"

You see this only if you downloaded the program in a browser. The install command and Homebrew don't show it. mockingbird isn't signed with an Apple certificate, which costs money every year.

Check the file against `checksums.txt` from the same release, then open **System Settings**, **Privacy & Security**, and choose **Open Anyway**.

## "Windows protected your PC"

This is the same thing on Windows. Check the file against `checksums.txt`, then choose **More info** and **Run anyway**. The PowerShell install command doesn't show it.

## Still stuck

[Tell us on GitHub](https://github.com/NirjharBhattacharjee/mockingbird/issues/new/choose). Say what you asked for and what happened, and paste what `mockingbird doctor` prints. Have a look through it first, in case it names something you'd rather keep to yourself.
