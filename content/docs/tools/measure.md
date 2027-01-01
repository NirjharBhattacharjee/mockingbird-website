---
title: Check a video's size and loudness
description: Read a video's size, length and loudness, to check your own before you post it or to match one you like.
group: tools
order: 40
nav: measure
also: ready to upload, check before posting
---

Use it just before you post, to be sure a video has the right shape, length and loudness. Or point it at a video you like, and ask for yours to match.

## Say

```ask
Is ~/Movies/short.mp4 ready for Shorts?
```

```ask
Make mine the same size and loudness as ~/Movies/reference.mp4.
```

## A real run

The vertical short we cut from Tears of Steel:

![The short that was measured, in the editor](shot:short)

```call
{ "measure": { "path": "~/Movies/short.mp4" } }
```

```result
size 1080x1920
length 25.0s
loudness -14.0 LUFS, true peak -1.9 dBTP
cuts: call `scenes` on the same file
```

It's upright, 25 seconds long, and as loud as the apps play it. LUFS is how loud a whole video feels, and the apps play at about -14. The true peak is the loudest instant. Below -1, it won't crackle after an app has squeezed the file.

The last line is a hint to your agent: [`scenes`](scenes.md) says how fast the video is cut.

<!-- options: measure -->

## Good to know

- It took 0.3 seconds.
- It reads numbers and doesn't look at the picture. For a caption over a face or a black frame, ask your agent to look at [stills](frames.md).
- For more about the sound, such as noise or music over a voice, there's [`audio_stats`](audio_stats.md).

## Next

- [Find every change of shot](scenes.md)
- [Check how it sounds](audio_stats.md)
