---
title: Fix a problem with mockingbird
description: mockingbird won't install, your agent can't find it, a long video stops, captions are in the wrong language? Find the message and the fix.
group: help
order: 10
nav: Troubleshooting
also: error, not working, crash, stuck, timeout, timed out, antivirus, permission denied, blocked, bug, not responding
---

If something is broken, type this in a [terminal](../start/install.md#1-install-it). It checks every part, and says how to fix what's wrong:

```sh
mockingbird doctor
```

A `✓` is fine. A `✗` has to be fixed before you can edit. A `!` means one thing won't work, and the rest will. Under each problem there's a line that starts with `fix:`.

If you have a message on your screen, look for it below. If it all works but you don't like the video, [say what to change](../start/first-edit.md#say-what-to-change).

## Installing

### "command not found: mockingbird"

Open a new terminal window. One that was open during the install doesn't know about the new command yet. On Ubuntu and Debian a new window isn't enough: log out and in again, or type `~/.local/bin/mockingbird` in its place.

### "mockingbird needs git ffmpeg"

On Linux, these come from your package manager. The message has the command to copy, and names only what's missing. Then run the install again.

### "mockingbird needs about 3 GB free"

The message says how much you have. Free up some space and run the install again. It skips what it already has.

### "Homebrew needs an administrator account"

On a Mac, only an administrator can install Homebrew. Ask whoever set up the computer to [install it](https://brew.sh), then run the install again from your own account.

### "error: ... failed"

The lines under it say why. Most often the connection dropped, and running the install again is enough. If they mention a lockfile, your Bun is too old. Run `bun upgrade`, then the install again.

### "Cannot find module ... onnxruntime_binding.node"

Your Mac has an Intel chip, and version 1.0.0 can't run on those: one of the parts it's built with has no version for them. There's no way round it yet. [The report](https://github.com/NirjharBhattacharjee/mockingbird/issues/1476) will say when that changes.

To take it off again, delete these three by hand, because `mockingbird uninstall` stops the same way: `~/mockingbird` (the program), `~/.mockingbird` (its models) and `~/.local/bin/mockingbird`.

### "... has local changes, so it wasn't updated"

Something in mockingbird's own folder was edited, so the update stopped to keep those edits. If they aren't yours, move the folder somewhere else and run the install again.

### "Executable not found in $PATH"

`mockingbird uninstall` in version 1.0.0 needs a program that Windows and many Linux computers don't have. Delete these by hand, in your home folder:

- `mockingbird`, the program
- `.mockingbird`, the models and the names you've taught it
- on Linux, `.local/bin/mockingbird`, the command

Your projects and finished videos are elsewhere, so they stay.

### "Couldn't replace ... mockingbird.exe"

On Windows, an agent still has mockingbird open. Close the agent and run the install again.

### "Apple could not verify mockingbird"

You see this only if you downloaded the program in a browser. The install command and Homebrew don't show it. mockingbird isn't signed with an Apple certificate, which costs money every year.

Check the file against `checksums.txt` from the same release, then open **System Settings**, **Privacy & Security**, and choose **Open Anyway**.

### "Windows protected your PC"

This is the same thing on Windows. Check the file against `checksums.txt`, then choose **More info** and **Run anyway**. The PowerShell install command doesn't show it.

## Your agent

### My agent can't find mockingbird

Restart the agent first, because most agents only look for new tools when they start. Then run `mockingbird setup` again.

If that doesn't help, give the agent's settings the full path to mockingbird. This prints it on a Mac or Linux:

```sh
command -v mockingbird
```

On Windows, [the settings are written differently](../start/connect.md#on-windows-by-hand).

### "... isn't plain JSON, so it was left alone"

`mockingbird setup` couldn't read that agent's settings file, often because someone wrote notes in it. Nothing was changed. The message ends with the text to add yourself.

### A long video stops partway

Your agent gave up waiting. Most agents have a limit on how long one tool may run:

- **Codex:** add `tool_timeout_sec`. [Here's where](../start/connect.md#codex).
- **Gemini CLI:** add `timeout`. [Here's where](../start/connect.md#gemini-cli).
- **Claude Code:** it gives up on a tool that hasn't said anything for 30 minutes. In the terminal, type `export CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT=0`, which takes that limit off, and start Claude Code from there.
- **Cursor's command line:** it stops after a minute and can't be changed. Use Cursor's editor for long videos.

## Hearing the words

### "Whisper model not found"

Whisper is the speech model. Download it again. This also fixes `Silero VAD model not found`:

```sh
mockingbird models pull
```

Use the same command if `mockingbird doctor` says a model is damaged or incomplete.

### "whisper-server not ready"

The program that runs the speech model didn't start in time. Close other heavy programs and try again. If it keeps happening, `mockingbird doctor` says whether it can start at all, and what to install if it can't.

### "whisper-server ... won't start: ggml_metal_library_init"

You can see this once on a new Mac. The first start gets the graphics chip ready, which takes longer than `mockingbird doctor` waits. There's nothing to install. Start it yourself once, then check again:

```sh
whisper-server --help
mockingbird doctor
```

### "no speech found"

There were no words in that part of the sound. Check that the file has sound, and that you chose the right one if your camera and your microphone made separate files.

### The words come out in English, but nobody spoke English

mockingbird expects English unless you've set it up for another language, and it translates what it hears. Tell your agent which language it is:

```ask
This video is in German. Write the words down again, in German.
```

To change what it expects, on a Mac or Linux, set `MOCKINGBIRD_LANGUAGE` in the terminal you start your agent from. `de` is German, `hi` is Hindi, and `auto` works it out for each video, which is slower:

```sh
export MOCKINGBIRD_LANGUAGE=de
```

Codex doesn't pass that on. Put it in `~/.codex/config.toml` instead:

```toml
[mcp_servers.mockingbird.env]
MOCKINGBIRD_LANGUAGE = "de"
```

### A name comes out wrong

Teach it the spelling once, for every later video:

```sh
mockingbird dictionary add "Catppuccin"
mockingbird dictionary add "Catpuchin => Catppuccin"
```

The second one says what it hears, then what to write. You can also just tell your agent.

Captions are put right one word at a time. If it hears a name as two words, check them in the captions, and ask your agent to fix what's wrong.

### The first transcription is slow to start

On a Mac, the first one pauses for about 15 seconds while macOS gets the graphics chip ready. After that it starts right away.

## Captions, graphics and music

### "An HTML page renders in a headless Chrome that isn't downloaded yet"

mockingbird draws graphics, and makes music, in a Chrome without a window. Get it with this:

```sh
mockingbird models pull chrome
```

Without it, captions are plain subtitles too. On Linux on ARM mockingbird doesn't download one yet, but you can [use your own](../start/requirements.md#linux-on-arm).

### "... is built without ..."

Your ffmpeg is missing a part. Install the full one from your package manager. On a Mac, that's `brew install ffmpeg`.

### "... already exists; give another `out`"

mockingbird never writes over a file you have. Ask your agent to save under another name.

## The editor

<!-- editor -->

### "mockingbird isn't running"

The editor works only while the terminal that opened it is open. Run `mockingbird workspace` again, then open the link it prints.

### "mockingbird has started again, with a new link"

The link is new each time it starts. Go back to the terminal and open the one it printed last.

### "... isn't installed on this computer"

The editor uses an agent you already have. Install the one it names, then press **Agents** at the bottom of the list to see whether it was found.

### "Projects and versions need Apple's command line tools"

On a Mac, run this in a terminal. A window of Apple's opens and installs them:

```sh
xcode-select --install
```

## Still stuck

[Tell us on GitHub](https://github.com/NirjharBhattacharjee/mockingbird/issues/new/choose). Say what you asked for and what happened, and paste what `mockingbird doctor` prints. Have a look through it first, in case it names something you'd rather keep to yourself.
