---
title: Blur or follow a moving face
description: Keep a blur on a moving face, or make a title follow someone. See a real shot with the blur staying in place.
group: tools
order: 80
nav: track
also: blur face, blur a face, hide a face, follow
---

Use it to hide a face or a number plate that moves, or to make a title stick to someone as they walk. You say what to follow, and mockingbird finds it again in every moment of the shot.

## Say

```ask
Blur the man's face for the whole bridge scene.
```

```ask
Put my name next to me and keep it there while I walk.
```

## A real run

Fifteen seconds of Tears of Steel. Your agent takes a still, sees where his face is, and draws a box round it. The numbers are parts of the picture, so 0.32 is about a third of the way across:

```call
{ "track": { "path": "~/Movies/bridge.mp4", "from": 5.1, "to": 20, "box": { "x": 0.32, "y": 0.05, "w": 0.09, "h": 0.24 } } }
```

```result
{"points":[{"at":0,"x":0.3188,"y":0.0522},
{"at":0.2,"x":0.325,"y":0.0448},
{"at":0.4,"x":0.3406,"y":0.0522},
(73 more)],"worst":0.68}
```

That's where his face is, five times a second. Your agent gives those points to a blur, and the blur goes where he goes:

![Four moments of the same shot. He turns, leans and steps, and stays blurred](shot:docs-track)

## Change how it works

- **What to follow, and from when.** "Start when she comes through the door" (`from` and `to`). Your agent draws the box from a still (`box`).
- **A person's outline.** "Put the title behind me" needs the shape of a person in place of a box (`matte`). That takes one more download, and your agent tells you how to get it.

<!-- options: track
path: The video to look in.
-->

## Good to know

- This took 7 seconds for 15 seconds of video. The most it follows in one go is two minutes.
- `worst` says how sure it was at its least sure moment. Under about 0.5 it probably lost what it was following. A small dog turning round fast came back as 0.25, and the box had wandered off.
- Keep it to one shot. After a cut, whatever it was following is somewhere else.
- When a blur hides someone who mustn't be seen, watch the finished video all the way through. Stills can miss a moment where the face slips out.

## Next

- [Effects for picture and sound](effects.md)
- [See what's in a video](frames.md)
- [Build and change the cut](edit.md)
