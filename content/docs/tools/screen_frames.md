---
title: Save a full-size still from a recording
description: Take full-size pictures from a screen recording at the times you name, sharp enough to read the text in them.
group: tools
order: 630
nav: screen_frames
---

Use this when you need to read what's on screen, or want a clean picture of it for a guide, a slide or a thumbnail. You name the times, and you get full-size pictures.

## Say

```ask
Save a full-size picture of my recording at 1:30.
```

```ask
What does the message on screen say at 48 seconds?
```

## A real run

We asked for three moments of a recording: 13, 48 and 90 seconds.

```call
{ "screen_frames": { "path": "screen-recording.mp4", "outDir": "stills", "times": [13, 48, 90] } }
```

```result
{"requested":13,"selected":12,"file":"stills/frame-0001.png"}
{"requested":48,"selected":46.88,"file":"stills/frame-0002.png"}
{"requested":90,"selected":88.96,"file":"stills/frame-0003.png"}
(shortened)
```

For 13 seconds we got the picture from 12. That's right: this recording only saved a picture every 1.2 seconds or so, and the one from 12 was still on screen at 13. You get what a viewer would have seen.

![What was on screen at 1:30, at its full 1920 by 1200](shot:doc-screen-exact)

Three pictures took 0.6 seconds.

## Change how it works

- **The times.** Name as many as you need, up to 48: "at 5, 20 and 31 seconds".
- **The folder.** "Put them in ~/Movies/stills". It has to be a new one, so nothing you have is replaced.

<!-- options: screen_frames -->

## Good to know

- The pictures are PNG files, the same size as the recording.
- It reads the recording from the beginning each time. For a still every few seconds of a long video, [`frames`](frames.md) is faster.
- A time past the end of the video is an error, not the last picture.

## Next

- [Find when the screen changed](screen_changes.md), when you don't know the times
- [Look for private things on screen](screen_privacy.md) before you share a picture
