---
title: See what's in a video
description: Your agent takes stills from your footage to see who is on screen and where, and puts them on one sheet with their times.
group: tools
order: 20
nav: frames
---

Your agent can't watch a video, but it can look at pictures. It takes stills to find the good shots, to see where a face is before cropping, and to check its own work.

## Say

```ask
Look through ~/Movies/valley.mp4 and tell me what's in it.
```

```ask
Which shot has both of them facing the camera?
```

```ask
Look at the cut at 18 seconds, frame by frame. Something flashes.
```

## A real run

Forty-five seconds of Spring, one still every three seconds, all on one sheet:

```call
{ "frames": { "path": "~/Movies/valley.mp4", "every": 3, "sheet": true } }
```

![What your agent gets: 15 stills, with the time under each](shot:docs-frames)

From this one picture your agent knows that the dog arrives by 15 seconds, the girl's face is clearest from 24 to 27, and the wide shot of the valley comes near the end.

It can also look very closely. Here's the cut at 18 seconds, with a still every twelfth of a second:

```call
{ "frames": { "path": "~/Movies/valley.mp4", "from": 17.9, "to": 18.6, "every": 0.0834, "sheet": true } }
```

![The first eight stills: the shot changes between 18.15 and 18.23 seconds](shot:docs-frames-cut)

## Change how it works

- **How often.** One a minute unless your agent asks for more. "Look more closely" gets you stills closer together (`every`).
- **Which part.** "Only the last scene" saves time on a long recording (`from` and `to`).
- **One sheet or single pictures.** A sheet shows movement and order at a glance (`sheet`). Single stills are full size, for small text or a face.

<!-- options: frames -->

## Good to know

- The sheet of 15 took 5 seconds.
- A sheet holds up to 40 stills, and one request gives up to 200.
- Something quick can fall between two stills. If your agent missed a moment, tell it the time.
- The stills go to your agent. If it runs in the cloud, they go there too. See [what stays on your computer](../help/privacy.md).

## Next

- [Find every change of shot](index.md#scenes)
- [Follow something through a shot](index.md#track)
- [Build and change the cut](index.md#edit)
