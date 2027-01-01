---
title: "The editor"
description: "The window where you talk to an agent and see each change in pictures."
group: editor
order: 1
---

> **The editor releases on 1 January 2027.** Until then this page describes what it's built to do. The v1 engine works today without it: your agent edits your footage with [the engine](/docs/engine), as in [Getting started](/docs/start).

The editor is mockingbird with a window. You talk to an agent, see each change it makes as pictures, and go back when you don't like it. You don't need to know anything about the tools underneath.

It opens as a desktop window or as a page in your browser. It runs on your computer and shows only your own projects.

![The editor: projects on the left, the conversation with the agent, the video, and the Review, Timeline and Colour tabs underneath](/media/editor-overview.png)

## The layout

- **The list**, on the left, holds your projects and their threads. Its Chat tab is a side chat that answers while your agent works.
- **The conversation** is where you talk to the agent.
- **The video panel** sits beside the conversation. It shows the video the thread makes.
- **The dock** runs along the bottom, with three tabs: Review, Timeline and Colour.

On a window 1024 pixels wide or more, you can drag every edge. The list folds to a thin rail, the dock opens and closes, and the editor remembers the sizes and what you left open. On a narrower window the list is a drawer, and the conversation and the video take turns.

| Key | Does |
|---|---|
| Cmd+B (Ctrl+B on Windows and Linux) | Folds the list |
| Cmd+J (Ctrl+J) | Opens the dock |
| Alt+1, Alt+2, Alt+3 | Picks Review, Timeline or Colour |

Settings is the gear at the bottom of the list. You can pick a theme (System, Latte, Frappé, Macchiato, Mocha or Classic) and a font. System follows your computer's light or dark mode.

## Projects

A project is a folder that holds one video or several, with the footage, assets and renders they use. A project's earlier versions are kept in a hidden folder inside it.

- **New project** makes a folder named after the project, in `~/Movies/mockingbird` (`~/Videos` on Windows and Linux). If the name has characters a folder can't hold, the dialog says what the folder will be called before it's made.
- **Open a folder** adds a folder you already have. A folder that already holds other projects is refused before anything is written there.
- **Archive** takes a project off the list, after asking. Archived projects brings it back.
- If a project's folder moved, the list says so, and **Find its folder** opens it where it is now.

Your footage is never copied for each thread. Every thread reads the same files in the project's `footage` and `assets` folders, and the files you import are read-only.

## Threads

A thread is a conversation with an agent about a video. It works on its own copy of the edit, so two threads never overwrite each other. You can try two different cuts of the same video and keep the one you like.

A new thread is numbered until your first message names it. It starts with the agent, model and effort you used last. When you've finished with a thread, you can settle it: it moves to Settled threads, where you can bring it back or delete it. Delete asks first, and removes the thread's folder and versions.

## Talking to the agent

Type what you want, the way you'd brief an editor:

> Cut the pauses and put a title on the first shot.

The conversation shows the agent's words and each tool it uses. A line at the end says what it's doing right now: making a preview, rendering the video, reviewing it, or working, with how long the turn has run. A message you send while the agent works stays in the box until it's done, and so does anything you've typed if you reload the page.

**Stop** ends a turn. A step it cuts off reads "Stopped".

When the agent needs to ask you something, the question shows up in the conversation: whether it may run a tool, or which look you want for the video. A yes is for that one time and never becomes a standing permission. You can also type your own answer.

You can attach files to a message, and add them to the project's library from the message box.

## Versions and going back

Every change is saved as a version. You never have to save.

In the **Review** tab, the dock lists the thread's last 30 versions, with what each one changed in plain words. Each one shows before and after as stills, so you see the change before you read about it. A change that doesn't show in a still of the source, such as a title's words, has a sentence and no pictures.

![The Review tab: the thread's versions, each with before and after stills and a sentence saying what changed](/media/editor-review.png)

- **Go back** to any version. Going back is itself saved as a new version, so nothing is lost and you can change your mind again.
- **Keep** makes this thread's edit the video's current one. The edit that was there before is saved as a version too, so you can go back to it. A thread with nothing of its own can't be kept.
- The version the video is now is marked "In the video", and the newest is "Latest".

Going back and Keep are refused while the agent works, with a sentence saying to wait. Ask again when it's done.

## The preview

The video panel shows what the thread has made: its renders and its quick drafts. After a change you made by hand, the editor makes a draft for you. If the picture is from before the last change, it says so. Before anything is rendered the player is empty, with buttons under it to render a draft or the full video.

You can change a title, a caption or an overlay right in the picture. Select it, then drag it. A text can go anywhere in the picture. The captions move up and down. An overlay that follows something in the shot can't be moved by hand, and the timeline says why.

## Timeline

A thin strip under the video expands into the full timeline. Click a clip to select it, and drag it to move it.

![The Timeline tab: the clips, texts, overlays and captions as rows, with the playhead over the video](/media/editor-timeline.png)

By hand you can:

- add footage from the library
- trim and split a clip
- reorder clips and delete them
- change a text's words, size, font and place
- change an overlay's times and place
- retype a word in the captions
- zoom the timeline

An edit you can't make, such as one that runs past the end of a clip, is refused with a sentence that says why. Every change by hand is saved as a version, like any other. They're refused while the agent works, with a sentence saying to wait, so you and your agent never change the same thing at once.

## Colour

The Colour tab grades the clip under the playhead. The clips are listed down its left side, with a dot on each one that's graded. While the video is paused, the player shows the graded frame, so what you see is what the render will make.

![The Colour tab: controls for the clip's grade, with the graded picture in the player](/media/editor-colour.png)

The controls are:

- **Basic.** What the footage was shot in (Rec.709, S-Log3, V-Log, C-Log3, LogC3 or Apple Log), exposure, contrast, temperature, tint and saturation, and five looks you can mix in.
- **Tone, Wheels, Zones and Curves.** Highlights and shadows, colour wheels, and curves for brightness and for each colour.
- **Secondary, CDL and Finish.** Work on one range of colour, the ten CDL numbers, and grain, bloom, vignette and sharpen.
- **Match.** Drop a picture or a video on the tab and press Match. The clip is graded to look like it, and you see the result at once. A slider sets how strongly. **Keep** saves it as one version, and **Discard** puts back what was there.

A wipe compares the graded frame with the clip as shot, or with the reference. Every control has a label and works from the keyboard. Shift drags finely, a double click resets a control to its default, and the arrow keys nudge it. How grading works underneath is on [Colour](/docs/colour).

## The library

Open a project's **Library** from the list. It shows the project's footage, pictures, music and fonts, and its finished videos.

- Footage and pictures show as thumbnails. Click a clip or a sound to play it.
- **Add files**, or drop files on the library, to bring more in. Files are copied in, and your originals stay where they are.
- A file that a video uses can't be removed or renamed until nothing uses it.
- A font shows drawn in itself.

## Agents

The editor starts the agents you already have on your computer. It never ships a model, a key or an account of its own, and it needs no particular agent. With none installed, it still opens, shows your versions and lets you edit by hand.

Pick the agent for a thread when you start it. The editor works with Claude Code, Gemini CLI, OpenCode and other agents that speak the Agent Client Protocol.

**Agents** is at the bottom of the list. It lists the agent programs on this computer, whether each one is installed and its version. It also shows what your agents used on your videos: a chart of the last 14 days, then totals by model, and by project and thread. Where an agent reports the limits of your plan, it shows that too.

![The Agents view: the agent programs on this computer and what they used in the last 14 days](/media/editor-agents.png)

The editor only reports these numbers. It limits nothing by them and sends them nowhere.

## Running it

As a browser page:

```sh
mockingbird workspace
```

It prints a link that carries a token. Open the link in your browser. Use `--port <n>` to pick the port. Press Ctrl+C to stop it.

As a desktop window: the desktop app opens the same page in a window and starts the engine for you.

The open conversation is in the page's address, so Back and Forward move between conversations, and reloading keeps your place.

### If the engine stops

If the engine stops, or your computer sleeps, a line across the top says mockingbird isn't running. New project, New thread and Send wait, and a message you typed stays in its box. The page reconnects by itself when the engine is back.

If the engine started again, its token is new and the old page can't use it. The line then says to open the link that `mockingbird workspace` printed.

## Privacy

- The editor listens on `127.0.0.1`, which only your own computer can reach.
- Every request needs a token. The token is taken out of the address and kept in a cookie, so it never shows in a link you might share.
- Another device can reach the editor only if you turn remote access on.
- It never checks for updates, makes no call out, and sends no usage data.
- A link in an agent's reply opens in a tab that has no hold on the editor.

What you say to an agent goes to that agent's model provider, as it does anywhere else you use it. See [Security and privacy](/docs/privacy).

## Still coming

- The Codex agent. It's listed, but can't be picked yet.
- Choosing a model and effort for agents other than Claude Code.
- Usage and plan limits for agents other than Claude Code.
- An installer for the desktop window.
- Text set in a font you import.

## More

- [Getting started](/docs/start)
- [The engine](/docs/engine)
- [User guide](/docs), for every command
