---
title: Zoom and highlight a screen recording
description: Make a screen recording easy to follow with zooms, boxes, a spotlight and short text, or cover what is private.
group: tools
order: 660
nav: screen_render
also: zoom in, highlight, arrow, mouse, click, zoom
---

A whole screen is hard to read in a small video. This moves a camera over your recording, so it's close when something happens, and marks what to look at.

## Say

```ask
Zoom in on the timeline when the cut appears, then on the video when it's ready. Add a short line of text to each.
```

```ask
Put a box around the button I press at 0:12, and darken everything else.
```

```ask
Cover the email address in the second field with a solid box for the whole video.
```

## A real run

We sped two minutes of the recording up to 15 seconds with [`screen_normalize`](screen_normalize.md), then asked for two zooms, a box and two lines of text. This is a part of it:

```call
{ "screen_render": { "path": "fast.mp4", "out": "demo.mp4", "camera": [{ "at": 1.5, "x": 960, "y": 600, "zoom": 1 }, { "at": 2.3, "x": 1130, "y": 840, "zoom": 1.7 }], "overlays": [{ "kind": "text", "from": 2.3, "to": 5.5, "x": 960, "y": 300, "text": "The cut lands on the timeline", "size": 48 }] } }
```

```result
demo.mp4 (00:15, 1920x1200, 30 fps), drawn in 34.3 s; fonts: Inter
```

![Close on the timeline as the cut arrives](shot:doc-screen-zoom)

![Then close on the finished preview](shot:doc-screen-result)

## Change how it works

- **The camera.** Say where to look and when: "start wide, move in on the chat at 5 seconds, back out at 9". It glides from one to the next.
- **The marks.** There are six: a box, a spotlight that darkens the rest, a ring for a click, text, a solid cover and a blur.
- **The colours.** "Use our purple, #8839ef, for the boxes." The text, its background and the font can change too.

<!-- options: screen_render
path: The recording.
out: Where to save the new video.
fps: Pictures a second. 30, if you don't say.
duration: Stop after this many seconds.
easing: How the camera moves from place to place. Smooth starts and stops gently.
-->

## Good to know

- Covers and boxes stay where you put them. If the page scrolls, they need a new place from that moment.
- Use the solid cover for anything private. A blur can leave enough to guess from.
- It doesn't know when you clicked. Say when and where, or let your agent find it in the stills.
- A zoom towards an edge can show the empty space beside the recording. Our first try did. Ask for stills of each zoom before you call it done.
- It takes longer than an ordinary cut: 34 seconds for these 15, on a Mac with Apple silicon.
- The sound of the recording stays as it is.

## Next

- [Turn a screen recording into a demo](../make/screen-demo.md), from start to finish
- [Find private things on screen](screen_privacy.md)
- [Every tool your agent has](index.md)
