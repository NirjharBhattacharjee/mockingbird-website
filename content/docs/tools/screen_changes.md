---
title: Find when the screen changed
description: Get a list of the moments something changed in a screen recording, and how big each change was.
group: tools
order: 620
nav: screen_changes
---

When you want to cut the waiting out of a screen recording, start here. Your agent gets the times when the picture changed, and how much of it did.

## Say

```ask
Find the moments something happens in ~/Movies/screen-recording.mp4, and cut the waiting between them.
```

```ask
When does the timeline fill up in this recording? It's a small change on a dark screen.
```

## A real run

The same recording of the editor at work, 3 minutes and 20 seconds long. We asked it to look every 2 seconds and to report anything over 1%.

```call
{ "screen_changes": { "path": "screen-recording.mp4", "every": 2, "threshold": 1 } }
```

```result
{"from":10,"at":12,"score":2.31}
{"from":44,"at":46,"score":1.25}
belowThreshold: 97
(shortened, and the scores rounded)
```

Two moments passed. The bigger one, between 10 and 12 seconds, is the cut landing on the timeline:

![At 10 seconds, the timeline is empty](shot:doc-screen-before)

![At 12 seconds, the whole cut is there](shot:doc-screen-after)

It took under a second.

## Change how it works

**How small a change counts.** This is the one that matters. Left at its usual 5%, it found nothing at all in this recording: the window is dark, so even a full timeline changes the picture by only 2.3%. "Pick up smaller changes" lowers it. At 0.3% it found 16 moments, and the finished draft appearing was one of them.

**How often it looks.** "Check every second" gives closer times. It looks every 5 seconds if you don't say.

<!-- options: screen_changes
from: Where to start, in seconds. The beginning, if you don't say.
to: Where to stop, in seconds. The end, if you don't say.
-->

## Good to know

- An empty answer doesn't mean nothing happened. Your agent also gets `belowThreshold`, the number of smaller changes it left out. Here that was 39 of 39.
- It can't see clicks or the pointer, only that the picture is different.
- Something that comes and goes between two looks is missed.
- It looks at most 120 times in one go. For a long recording, do one part at a time.
- For the cuts in a film, use [`scenes`](index.md#scenes).

## Next

- [See a whole recording on one sheet](index.md#screen_watch)
- [Zoom in on what matters](index.md#screen_render)
- [Every tool your agent has](index.md)
