---
title: Agree on a look before the edit
description: See the colours, type and graphics for your video on one board, and say yes or change them before anything is made.
group: tools
order: 61
nav: look
---

Use this when a video will have several graphics that should belong together. You see them on a board first, when changing your mind is still cheap.

One title on its own doesn't need it.

## Say

```ask
Before you edit, show me a look for this video. It's about a walk up a mountain, and it should feel like an old printed map.
```

```ask
Give me three moods to choose from, one line each, then draw the one I pick.
```

## A real run

For the first of those, the agent wrote a style: cream paper, dark green ink, and an orange second ink that doesn't land quite straight. Then it wrote a short page that uses it, with the video's own words.

```call
{ "look": {
  "file": "~/Movies/walk/trail.ts",
  "page": "~/Movies/walk/board.html",
  "duration": 6
} }
```

```result
Look board: ~/Movies/walk/trail-board-1.mp4 (00:06, 1920x1080, 30 fps), drawn in 6.4 s; fonts: Archivo Black, Space Grotesk
Stills: ~/Movies/walk/trail-board-1-sheet.jpg
```

You get a short clip and a sheet of 12 stills from it:

![The sheet: the mountain is drawn, then the title, then the path climbs it](shot:docs-look-sheet)

This is how the last one looks at full size:

![The finished board, with the title, the path and three labels](shot:docs-look-board)

If you like it, say so, and every graphic in the edit is drawn the same way.

## Change how it works

**The mood.** A scene says more than a list of colours.

```ask
Less like a museum, more like a field notebook that got rained on.
```

**What's on the board.** Ask for the real names and numbers from your video, so you can judge what you'll get.

```ask
Show it over my footage, with the real chapter names.
```

## Every setting

<!-- options: look
file: The style your agent wrote for this video.
-->

## Good to know

- Any change is fine. "Warmer" changes the colour and leaves the rest.
- Your agent can't say yes for you. Before the full-quality video, mockingbird asks you whether to use the titles and graphics you've seen.
- The look is a file beside your video, so you can use it again in the next one.

## Next

- [Titles and graphics that move](motion.md)
- [Every tool your agent has](index.md)
