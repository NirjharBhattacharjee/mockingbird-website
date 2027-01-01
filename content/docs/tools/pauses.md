---
title: Cut the pauses out
description: Find every silent gap in a recording and get a cut that leaves them out, with a real before and after to listen to.
group: tools
order: 60
nav: pauses
---

Use it when a talk, a lesson or a vlog drags. mockingbird listens for the gaps between sentences, and your agent makes a cut without them.

## Say

```ask
Cut the long pauses out of ~/Movies/fireside.mp4.
```

```ask
Tighten this for a short. No dead air at all.
```

```ask
Take out the gaps, but leave the one before "A dragon". It's there on purpose.
```

## A real run

This is a minute from Sintel, with only the voices: two people talking by a fire, slowly.

```call
{ "pauses": { "path": "~/Movies/fireside.mp4" } }
```

```result
33 pauses, start end length (s):
0.00 2.94 2.94
5.22 6.97 1.75
6.97 7.24 0.27
7.24 7.54 0.31
10.08 11.11 1.04
(28 more)

clips: [{"from":2.79,"to":5.37},{"from":7.39,"to":10.23},
{"from":12.93,"to":19.05}, (17 more)]
```

First come the pauses, each with its start, its end and its length in seconds. Then come the stretches to keep. Your agent puts those on the timeline with [`edit`](index.md#edit), and 1 minute 2 seconds become 36 seconds:

![Before: one clip, and a lot of silence](shot:docs-pauses-before)

![After: 20 clips, and talk from end to end](shot:docs-pauses-after)

Listen to the same half minute, before and after:

![Before: long gaps between the sentences](sound:pauses-before)

![After: the same sentences, one right after the other](sound:pauses-after)

## Change how it works

- **How long a pause has to be.** It cuts gaps of 0.4 seconds or more. "Only cut pauses longer than a second and a half" keeps the natural ones (`minPause`). On this recording that gives 11 clips in place of 20.
- **How much air to leave.** It keeps 0.15 seconds on each side of a cut. "Leave a bit more air between sentences" raises that (`margin`).
- **What counts as quiet.** "There's a fan running the whole time" tells your agent to raise the level below which sound is a pause (`noise`).

<!-- options: pauses -->

## Good to know

- It took under a second on this minute of video.
- It finds silence, not "um" or a sentence said twice. Ask for those by their words: "cut the part where I start over".
- Sound that isn't speech counts as sound. Music under the voice hides the pauses, so cut them before you add any.
- Set the quiet level too high and it cuts quiet words away. At -25 dB it dropped "Thank you" from this recording.
- A cut in the middle of a shot makes the picture jump. "Hide the jumps with small zooms" is a common way round it.
- Your recording isn't changed. Every cut can be taken back.

## Next

- [Build and change the cut](index.md#edit)
- [Get the words, with their times](index.md#transcribe)
- [Put music under it](index.md#music)
