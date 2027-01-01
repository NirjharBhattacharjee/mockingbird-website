---
title: Make the video
description: "Turn an edit into an MP4: a quick draft to check, then the full-quality video, with what each one took on a real edit."
group: tools
order: 100
nav: render
also: 4k, resolution, mp4, save video, save, aspect ratio, 1080p, quality, square, blurry
---

Nothing is a video until it's rendered. Your agent makes a quick draft first, checks it, and makes the full-quality one when you're happy.

## Say

```ask
Show me a draft.
```

```ask
Looks great. Make the full-quality version.
```

```ask
Let me hear just the sound. I want to check the music.
```

## A real run

This is the 23-second scene built on [the `edit` page](edit.md): three clips, captions and music.

```call
{ "render": { "project": "~/Movies/fireside/project.json", "draft": true } }
```

```result
~/Movies/fireside/project-draft-1.mp4 (00:22.79), sound -14.0 LUFS,
brought to -15.0 LUFS, 0 of 3 segments reused, captions drawn on the
picture; ducked under the speech at threshold 0.04, ratio 8, attack
100 ms, release 500 ms; 24 frames a second (shortened)
```

It says where the file is, how long it is and how loud it came out. Then the real one:

```call
{ "render": { "project": "~/Movies/fireside/project.json" } }
```

![A moment of the finished video](shot:docs-caption)

The draft is half as wide and half as high, so it's softer up close. The cut, the captions and the sound are the same:

![The same spot in the draft, left, and in the finished video, right](shot:docs-draft-final)

| | Size | File | Time to make |
|---|---|---|---|
| Draft | 960x408 | 5.6 MB | 9 seconds |
| Full quality | 1920x818 | 16.3 MB | 27 seconds |
| Full quality again, with nothing changed | 1920x818 | 16.3 MB | 8 seconds |
| Only the sound | | 0.6 MB | 3 seconds |

The third row is quicker because mockingbird keeps the parts it has already drawn. Change one clip, and it only draws that part again.

## Change how it works

- **Draft or full.** "Show me a draft" is enough while you're still changing things (`draft`).
- **Only the sound.** "Just the sound" is the quickest way to check music and voices (`soundOnly`).
- **How loud.** Videos come out near -14 LUFS, the level YouTube, Shorts, Reels and TikTok play at. "Make it -23 for TV" changes that. It's kept with the edit.

Everything else, such as captions, crops, music and effects, belongs to [the edit](edit.md). The options below also let your agent make a video from one recording in a single go, without a project.

<!-- options: render
soundOnly: The sound by itself, to check the mix without waiting for the picture.
sound: The old name for `soundOnly`.
draft: A quick preview at half the size, to check the cut first.
project: The edit to make a video of, a project file from `edit`. With it, only `out`, `draft`, `soundOnly` and `captions` can be given as well.
captions: Captions as SRT text, with times in the finished video. A project makes its own.
clips: The stretches of one recording to keep, in order, when there's no project.
split: Two parts of one recording, one above the other in a vertical video, such as a screen and a webcam.
adjust: Effects on everything under the text, for a few seconds.
audio: Music and sound effects to mix under the speech.
ducking: How far and how fast music is turned down under speech.
out: Where to save the MP4. Beside the recording or the project if you don't say.
captionStyle: How the captions and titles look. One of four styles, or your own font, colours and outline.
-->

## Good to know

- It asks you first. A full-quality video with titles or graphics needs your own yes, once for each video. Drafts never ask.
- It never writes over a file. The next one is called `project-render-2.mp4`.
- Two videos at once would slow your computer down, so a second one may wait for the first.
- Sound with sudden loud moments can end up a little under -14. This scene came out at -15.

## Next

- [Check a finished video](measure.md)
- [Take the edit to Final Cut, Resolve or Premiere](export.md)
- [Build and change the cut](edit.md)
