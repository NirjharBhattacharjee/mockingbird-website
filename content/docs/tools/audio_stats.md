---
title: Check if the music is too loud
description: Measure loudness, background noise and music under speech, and hear the difference between a bad mix and a good one.
group: tools
order: 230
nav: audio_stats
also: loud, loudness, lufs, too quiet, noise, background noise, volume, hiss
---

Your agent can't hear, so it measures. Use this when a voice is hard to follow, when a recording sounds thin or noisy, or to find the beat of a song to cut on.

## Say

```ask
Is the music too loud under the talking?
```

```ask
This was recorded next to a fridge. How bad is the noise, and can you clean it up?
```

```ask
Find the beat in ~/Movies/song.mp3 and cut on it.
```

## A real run

The same lines with the same music, mixed twice. The first is too loud:

![Music at 0.9, all the way through. The voices fight it](sound:mix-too-loud)

```call
{ "audio_stats": { "path": "~/Movies/fireside/mix.m4a" } }
```

```result
loudness: -14.1 LUFS integrated, range 3.4 LU, true peak -1.9 dBTP
noise floor: -21.8 dBFS (the quietest tenth; under -60 is clean)
speech: 66% of it, at -16.0 dBFS
between phrases: -17.5 dBFS, 1.5 dB under the voice (music under
speech: aim for 18 to 24; ducking lowers it further under words)
(shortened)
```

In the gaps between the sentences, the music is only 1.5 dB quieter than the voice, so the two are almost equally loud. Your agent turns the music down to 0.15 and lets it dip while someone speaks:

![Music at 0.15, turned down under the voices. Every word is clear](sound:mix-right)

Now it measures 10.3 dB under the voice. 18 is a good aim, but this scene has sounds of its own between the lines. With no music at all it measures 13.6.

It finds a beat too. The piece on [the `music` page](music.md) has 76 beats a minute, and the first comes at 0.77 seconds. Your agent can put every cut on one.

```result
beat: 76.0 BPM, one every 0.790 s from 0:00.77 (steadiness 0.87)
```

## What the numbers mean

LUFS, dBTP, dBFS and dB are all ways to measure loudness. Below zero, closer to zero is louder.

| | In plain words | Good to aim for |
|---|---|---|
| Loudness | How loud the whole thing feels | About -14 LUFS for the web |
| True peak | The loudest instant. Over 0 it crackles | Below -1 |
| Noise floor | How loud the quiet parts are | Under -60 is a clean recording |
| Between phrases | How far the music sits under the voice | 18 to 24 dB |

## Change how it works

It measures the whole file unless you ask for a part: "only check the intro" (`from` and `to`).

<!-- options: audio_stats -->

## Good to know

- It took 1 to 2 seconds for a minute of video.
- It only measures. Your agent fixes what it finds, by changing the music's volume or adding an [effect](effects.md) such as `denoise`.
- To find the beat, give it the song itself. Talking over the song hides the beat.
- In a song, the noise floor says little. Music that never stops has no quiet part to measure.

## Next

- [Make background music](music.md)
- [Effects for picture and sound](effects.md)
- [Check a finished video](measure.md)
