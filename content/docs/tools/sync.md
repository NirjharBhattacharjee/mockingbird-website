---
title: Sync two cameras, or separate sound
description: "Two cameras, or a camera and a separate microphone: line them up by their sound, without a clap."
group: tools
order: 70
nav: sync
also: multicam, two cameras, external mic, microphone, out of sync, audio out of sync
---

Use it when you filmed one thing with two cameras, or recorded the sound on something else. mockingbird compares what both of them heard and says how far apart they started.

## Say

```ask
I filmed this with my camera and my phone. Line them up and cut between them.
```

```ask
I recorded the sound separately, in ~/Movies/mic.wav. Line it up with the camera.
```

## A real run

We had one scene from Tears of Steel, so we made a second recording from it. It starts 11.5 seconds later, is cropped closer, and has thinner, quieter sound in mono, as a phone's would be.

```call
{ "sync": { "paths": ["~/Movies/camera.mp4", "~/Movies/phone.mp4"] } }
```

```result
~/Movies/camera.mp4: the reference
~/Movies/phone.mp4: offset +11.500 s (score 0.88)
```

It found the 11.5 seconds exactly. Your agent now knows that 5 seconds into the phone's video is 16.5 seconds into the camera's:

![The same moment in both: the camera on the left, the phone on the right](shot:docs-sync)

From there you can ask for cuts by what happens: "go to the phone whenever she talks".

## Change how it works

It compares the first two minutes of each recording. If one was started much later than the other, say so: "the phone started about five minutes in". Your agent then compares more (`window`).

<!-- options: sync -->

## Good to know

- It took 3 seconds.
- It gives the match a score. This one got 0.88. Under about 0.3 the sound didn't match, and the answer is a guess. Your agent is told so as well.
- Keep both recordings running for a while. It only finds a gap of up to half the shorter recording. With a second recording of just 20 seconds, the same 11.5 seconds came back wrong, and its score was 0.27.
- Both have to hear the same thing. A screen recording without sound can't be lined up this way.

## Next

- [Cut between them](edit.md)
- [Check how it sounds](audio_stats.md)
- [See what's in a video](frames.md)
