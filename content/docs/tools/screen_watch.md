---
title: See a whole recording on one sheet
description: Put timed stills from a screen recording on one picture, with how loud each part is, so you know where to cut.
group: tools
order: 610
nav: screen_watch
---

A long screen recording is mostly waiting. This puts a still from every few seconds on one sheet, each with its time under it, so you and your agent can see where things happen.

## Say

```ask
What happens in ~/Movies/screen-recording.mp4, and when? Show me an overview.
```

```ask
Look through my recording and tell me which parts are only waiting.
```

## A real run

We recorded mockingbird's own editor while an agent cut a trailer in it: 3 minutes and 20 seconds, without sound.

```call
{ "screen_watch": { "path": "screen-recording.mp4", "out": "sheet.png", "every": 20 } }
```

![One still every 20 seconds: the timeline is full by 0:20, and the draft shows at 1:40](shot:doc-screen-sheet)

The sheet took under a second. Along with it, your agent gets the exact time of each still and a line on the sound of each part. This recording had none:

```result
{"from":0,"to":20,"status":"no_audio"}
{"from":20,"to":40,"status":"no_audio"}
(shortened: one line for each of the 10 parts)
```

With sound, each part gets its loudness instead. This is from a 75-second film scene, measured every 15 seconds:

```result
{"from":0,"to":15,"status":"measured","integratedLufs":-28.6}
{"from":15,"to":30,"status":"measured","integratedLufs":-28.1}
{"from":30,"to":45,"status":"measured","integratedLufs":-31.2}
{"from":45,"to":60,"status":"measured","integratedLufs":-33.3}
{"from":60,"to":75,"status":"measured","integratedLufs":-30.5}
```

The closer to zero, the louder. A part that says `silent` has nothing to listen to.

## Change how it works

- **How often it looks.** "Every 5 seconds" shows more. It's what you get if you don't say.
- **Which part.** "Only from 1:20 to 2:00" looks closer at one stretch.
- **How wide the sheet is.** "Two across" makes each still bigger.

<!-- options: screen_watch
from: Where to start, in seconds. The beginning, if you don't say.
to: Where to stop, in seconds. The end, if you don't say.
columns: How many stills go side by side. 4, if you don't say.
-->

## Good to know

- One sheet holds at most 48 stills. For a long recording, look less often or at one part.
- It shows moments, not what happens between them. To find the changes, use [`screen_changes`](index.md#screen_changes).
- The stills are small. To read the text on screen, ask for [`screen_frames`](index.md#screen_frames).
- A recording that's stored on its side has to be straightened with [`screen_normalize`](index.md#screen_normalize) first.

## Next

- [Every tool your agent has](index.md)
- [Things you can make](../make/index.md)
