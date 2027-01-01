---
title: A tour of mockingbird's editor
description: Open mockingbird's editor, and see where you talk to your agent, watch the video, and change the cut and the colour by hand.
group: editor
order: 0
nav: A tour
---

The editor is a window on your edit. You talk to your agent on one side, watch the video on the other, and the timeline runs along the bottom.

<!-- editor -->

![A finished trailer: the conversation, the video beside it, and the timeline below](shot:editor)

You don't need it to use mockingbird, because your agent can edit without it. It's there for when you want to see what changed, or do something by hand.

## Open it

Type this in a [terminal](../start/install.md#1-install-it):

```sh
mockingbird workspace
```

It prints a link. Open the link in your browser, and leave the terminal open while you work. Ctrl+C in the terminal stops it.

The link is new each time. If the page says mockingbird has started again with a new link, open the one it printed last.

## On the left: your threads

A **project** is a folder with your footage and the videos you make from it. A **thread** is one conversation about a video, and it works on its own copy of the edit, so you can try two different cuts and keep the one you like. A new project starts with one thread.

Every project's threads are in one list. One that waits for an answer from you moves to the top, under **Needs you**.

[Start a project](projects.md) · [Talk to your agent](talking.md)

## In the middle: the conversation

Say what you want in the box at the bottom. The conversation shows what the agent says and each step it takes. Press a step to see more of it.

## On the right: four tabs

| Tab | What it's for |
|---|---|
| Video | Watch the preview, which is quick and half size, or the full video |
| Files | Your footage, pictures, music, fonts and finished videos |
| Side chat | [Ask something else](side-chat.md) while the agent works |
| Changes | [What was changed](versions.md), with pictures, and a way back |

Three buttons in the corner change the room you have. **Fill the window** makes the video as large as the page. **Dock** hides the timeline, and **Side panel** hides the tabs.

## Along the bottom: the timeline and the colour

- **Timeline** shows every clip, with its voice, music, titles and captions on tracks of their own. [Cut by hand](timeline.md)
- **Basic, Hex, Curves, Finish and Match** change the colour of the clip you're on. [Change the colour](colour.md)

![The finished trailer's timeline, with its clips, voices, music and title](shot:timeline)

## Good to know

- While the agent works, you can watch and look around, but you can't change the edit by hand. Nobody's change gets lost that way.
- Every change is saved for you. There's no save button for the cut, and there's always [a way back](versions.md).
- In a window narrower than 1024 pixels, the timeline sits under the video instead, and colour is a fifth tab, **Colour**.

## Where to go next

- [Start a project and add footage](projects.md)
- [Cut by hand](timeline.md)
- [Every key](keys.md)
