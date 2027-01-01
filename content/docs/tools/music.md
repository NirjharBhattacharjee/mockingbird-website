---
title: Make royalty-free background music
description: Ask for a mood and get a track written as code for your video. Listen to a real one, see its code, and learn what to ask for.
group: tools
order: 240
nav: music
---

Use it when a video needs music and you don't want to search for a track or pay for one. Your agent writes the piece as code, and mockingbird plays it into a sound file. It uses no recordings, so there's nothing to license.

## Say

```ask
Make quiet music for an evening scene. Start with just the melody, and bring in a soft beat later.
```

```ask
I need something upbeat under a product demo, 90 seconds, that builds up to the reveal at 1:10.
```

```ask
Same track, but slower and less busy while I'm talking.
```

## A real run

This one was written for this page, 19 seconds long:

```call
{ "music": { "script": "~/Movies/fireside/evening.js", "duration": 19, "out": "~/Movies/fireside/evening.wav", "tempo": 76, "key": "D major", "energy": [[0, 0.2], [6, 0.4], [9, 0.7]] } }
```

```result
~/Movies/fireside/evening.wav (00:19, 48 kHz stereo, -14.0 LUFS),
made in 19.6 s
```

![A plucked tune over soft chords. A bass joins after 6 seconds, then a light beat](sound:music-evening)

Your agent wrote the piece as code. This part has the chords, and the bass that waits its turn:

<details class="fold call">
<summary>A part of the code</summary>

```js
// D, B minor, G, A: one chord a bar, and a tune that answers itself
const chords = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 55, 59, 66], [45, 57, 61, 64]];

chord.forEach((midi, i) => {
  tone(midi, at + i * 0.03, beat * 4.4, 0.1, { type: "sine", rise: 0.35, pan: (i - 1.5) * 0.3 });
  tone(midi + 12, at + i * 0.05, beat * 3, 0.035, { pan: (1.5 - i) * 0.3 });
});

if (much > 0.35) for (const on of [0, 2.5]) tone(chord[0] - 12, at + on * beat, beat * 1.6, 0.3, { type: "sine", rise: 0.02 });
```

</details>

You never have to read it. It's why you can ask for one small change, and get the same piece with just that changed.

## Change how it works

- **How busy it is, and when.** "Calm under the talking, then build up at the end" (`energy`).
- **Speed and mood.** "A bit slower" changes the `tempo`. "Sadder" usually means a minor key.
- **Another take.** "Give me a different version" changes the `seed`, for pieces that leave something to chance.

Your agent doesn't have to start from nothing. mockingbird's plugin has five ready-made styles: lo-fi, ambient, upbeat corporate, cinematic and minimal electronic.

<!-- options: music -->

## Good to know

- Your agent can't hear what it made. It can measure it, but whether it's any good is for you to say.
- It makes instruments from simple waves and noise. Expect soft synths, plucks and drums, not a real piano or a singer.
- Another video was being made while this one waited its turn. Alone, a 24-second version took 2.4 seconds.
- Music makes it harder to follow someone who's explaining something. Keep it low under talk, or leave it for the parts without any.

## Next

- [Put it under the video](edit.md)
- [Check that it isn't too loud](audio_stats.md)
- [Make the video](render.md)
