---
title: Steady an uneven recording
description: Turn a screen recording with a jumpy frame rate into a steady one that cuts cleanly, and speed it up if you like.
group: tools
order: 650
nav: screen_normalize
---

Screen recorders often save a new picture only when something moves. That keeps the file small, and makes it awkward to cut. This makes a steady copy. It can trim and speed it up in the same go.

## Say

```ask
My screen recording is jumpy to edit. Make a steady copy of ~/Movies/screen-recording.mp4.
```

```ask
Take the first two minutes of this recording and play them 8 times as fast.
```

## A real run

```call
{ "screen_normalize": { "path": "screen-recording.mp4", "out": "steady.mp4" } }
```

```result
{"out":"steady.mp4","from":0,"to":199.64,"fps":30,"speed":1,"duration":199.64}
(shortened)
```

![Ten seconds of each file, one line a picture: 9 as recorded, 300 made steady](shot:doc-screen-steady)

The recording had 167 pictures in 3 minutes and 20 seconds. The steady copy has 5,989, and plays just the same: a picture that stayed on screen is repeated for as long as it was there.

It took 35 seconds. The second request was quicker:

```call
{ "screen_normalize": { "path": "screen-recording.mp4", "out": "fast.mp4", "from": 0, "to": 120, "speed": 8 } }
```

Two minutes of waiting became 15 seconds of video, in 4 seconds.

## Change how it works

- **Speed.** "8 times as fast" for waiting, "half speed" for something quick. Sound goes along with it.
- **The part you want.** "From 0:30 to 1:10".
- **Frame rate.** It's 30 pictures a second. Say "60 frames a second" if the rest of your video is.

<!-- options: screen_normalize
fps: Pictures a second in the new video.
speed: How many times as fast to play. 2 is double speed, 0.5 is half.
-->

## Good to know

- Your recording isn't changed. You get a new MP4.
- It doesn't make movement smoother. It can't add pictures that were never recorded.
- Do this first, then mark or cover things in the steady copy. Places and times are measured on the file you give, so they have to come from the same one.
- It also straightens a recording that's stored on its side.

## Next

- [Zoom in and point at things](index.md#screen_render)
- [Find when the screen changed](index.md#screen_changes)
