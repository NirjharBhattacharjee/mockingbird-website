---
title: How to add music with no licence to buy
description: Get background music made for your video on your own computer, with nothing to license, and set it well under your voice.
group: make
order: 70
nav: Background music
also: music, song, royalty free, music copyright, copyright, soundtrack
---

Ask your agent for music and say how it should feel. It writes the piece as code and mockingbird plays it into a file, so there are no samples in it and nothing to license. It's made to the length of your video.

## Ask for it

```ask
Put calm music under ~/Movies/talk.mp4, quiet enough that it never fights my voice.
```

```ask
Make 30 seconds of lo-fi for my intro. Start small and build until 22 seconds, then let it go.
```

## What you get

Two pieces, 30 seconds each:

![Calm and even, or one that grows](shot:doc-music-two)

![Ambient: slow pads, no drums](sound:make-music-ambient)

![Lo-fi: it starts small and builds](sound:make-music-lofi)

The second came from this:

```call
{ "music": { "script": "lofi.js", "duration": 30, "energy": [[0, 0.2], [12, 0.5], [22, 0.9], [30, 0.3]], "out": "lofi.wav" } }
```

```result
lofi.wav (00:30, 48 kHz stereo, -14.0 LUFS), made in 4.9 s
```

The build you asked for is in there: how busy the music is, second by second.

## Under a voice

This is where music goes wrong most often: it's too loud. So we put a calm piece under half a minute of talk, set it to dip whenever someone speaks, and measured how far it sits under the voice. That's counted in dB, and a bigger number means quieter music:

| How loud the music is set | How far under the voice, between sentences |
|---|---|
| 15% | 11.4 dB |
| 5% | 14.6 dB |
| No music | 15.3 dB |

![At 15%: you clearly hear it between the sentences](sound:make-music-under-15)

![At 5%: barely there](sound:make-music-under-5)

The last row is the sound the recording already has between its sentences. At 5% the music almost disappears into it, and at 15% you clearly hear it. Numbers like these tell your agent which way to go. Your ears decide.

```ask
The music is still too loud when I talk. Bring it down by half.
```

## Make it yours

There are five kinds to start from:

| Kind | Sounds like | Good for |
|---|---|---|
| Lo-fi | soft drums, warm piano | casual talk, coding videos |
| Ambient | slow and wide, no drums | calm explanations |
| Corporate | bright chords, claps | launches, product demos |
| Cinematic | strings, big drums | trailers, reveals |
| Electronic | steady beat, deep bass | fast cuts |

Or ask for something else. For our [Charge title](moving-title.md), the agent wrote a score from nothing, with a hit on every cut.

## Good to know

- Your agent can measure music but can't hear it. Listen before you keep it.
- Music under an explanation takes attention away from the words. It works best in the intro, between parts and at the end.
- Like it, but not quite? Ask for "another version" of the same piece.
- You can use your own file instead: "put ~/Music/theme.mp3 under the intro".

## Next

- [Cut the pauses out of a talk](cut-pauses.md)
- [The sound tools](../tools/music.md)
