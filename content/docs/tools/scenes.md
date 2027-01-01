---
title: Find every change of shot
description: Get the time of every cut in a video, to pick shots from a long film or to copy the pace of a video you like.
group: tools
order: 30
nav: scenes
---

Use it to split a long film or an old edit into its shots, or to measure how fast a video you like is cut.

## Say

```ask
Find all the shots in ~/Movies/bridge.mp4 and keep the ones with people in them.
```

```ask
How fast is this video cut? I want mine to have the same pace.
```

## A real run

A minute of Tears of Steel:

```call
{ "scenes": { "path": "~/Movies/bridge.mp4" } }
```

```result
~/Movies/bridge.mp4: 12 cuts from 00:00.00 to 01:00.00,
12.0 a minute, 4.6 s a shot
[00:05.00] 19.0
[00:20.25] 23.1
[00:22.08] 14.3
[00:25.62] 14.3
[00:29.79] 20.6
(7 more)
```

Each line is a cut: when it happens, and how big the change is, from 0 to 100. The first line gives you the pace. Here's a still from each of the first 12 shots:

![One still from each shot](shot:docs-scenes)

The argument on the bridge is one shot of 15 seconds. Then the film speeds up. For comparison, the 25-second short we cut from the same film has 24 cuts a minute, twice as many.

## Change how it works

- **How different two pictures must be.** It reports a change of 10 or more. "You missed a cut" lowers that, and "those aren't cuts, that's just the camera moving" raises it (`threshold`).
- **Which part.** "Only the first five minutes" (`from` and `to`).

<!-- options: scenes
threshold: How different two pictures must be to count as a cut. Lower finds more.
-->

## Good to know

- This minute took 9 seconds.
- A jump cut, where the same person stays in the same place, changes so little that it's often missed.
- It lists up to 100 cuts at a time. Your agent asks again for the rest.

## Next

- [See what's in a video](index.md#frames)
- [Check a finished video](index.md#measure)
- [Build and change the cut](index.md#edit)
