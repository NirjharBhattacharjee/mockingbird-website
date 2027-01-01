---
title: Turn a screen recording into a demo
description: Cut the waiting out of a screen recording, zoom in on what matters, hide what is private, and get a short product demo.
group: make
order: 60
nav: A product demo
also: screen recording, product demo, tutorial, speed up, timelapse
---

Give your agent the recording and say what the viewer should understand. It finds the moments when something happens, speeds through the rest, zooms in, and covers anything private.

## Ask for it

```ask
Turn ~/Movies/screen-recording.mp4 into a 15 second demo. Show that the cut lands on the timeline by itself and that the draft is ready to watch. Speed up the waiting, zoom in on both, and add a short line of text to each.
```

Say who it's for, if you can. "For people who have never edited a video" makes for different text than "for developers".

## What you get

We started with two minutes of an agent at work in mockingbird's editor. These are two moments from the 15 seconds that came out:

![Close on the timeline as the cut arrives](shot:doc-screen-zoom)

![Then close on the finished draft](shot:doc-screen-result)

## How it goes

**1. Find the moments.** Your agent asks when the screen changed. Here, the timeline filled up between 10 and 12 seconds.

```call
{ "screen_changes": { "path": "screen-recording.mp4", "every": 2, "threshold": 1 } }
```

**2. Look for anything private.** Email addresses, file paths and the names you give it.

```ask
Check the recording for email addresses and my name before you use it.
```

**3. Speed it up.** Two minutes become 15 seconds.

```call
{ "screen_normalize": { "path": "screen-recording.mp4", "out": "fast.mp4", "from": 0, "to": 120, "speed": 8 } }
```

**4. Zoom and point.** The camera glides to the timeline at 2.3 seconds and to the draft at 11.3.

```result
demo.mp4 (00:15, 1920x1200, 30 fps), drawn in 34.3 s; fonts: Inter
```

All the steps together took the computer about 50 seconds.

## Make it yours

```ask
Play the last part at normal speed, so people can read the result.
```

```ask
Put a box around the button I press, and use our purple, #8839ef.
```

## Good to know

- Record in a large window with big text. A zoom can't add detail that isn't there.
- Our first zoom went past the bottom of the screen and showed an empty strip. Ask for a still of each zoom, and look before you share it.
- The check for private things can miss some. Watch the whole video yourself.
- If you sped something up, say so in the demo.
- Your recording isn't changed. Each step makes a new file.

## Next

- [Zooms, boxes and covers](../tools/screen_render.md)
- [Find private things on screen](../tools/screen_privacy.md)
