---
title: Cut, move and change clips by asking
description: "How your agent builds an edit one step at a time: start, cut, move, add captions and music, and see the timeline after each."
group: tools
order: 50
nav: edit
also: crop, mute, speed, transition, fade, split, trim, cut, music volume, picture in picture, logo, overlay
---

This is the tool behind every edit. Your agent uses it to put clips on the timeline, take words out, move things round, and add captions, titles and music. You ask for one change after another, and only that change is made.

## Say

```ask
Make a short scene from ~/Movies/fireside.mp4: the blade, the fool, then the dragon.
```

```ask
Cut everything from "so anyway" to "where was I".
```

```ask
Swap the first two clips, and slow the last one to half speed.
```

## A real edit, step by step

Five requests, one after another. The pictures are the editor's timeline after each one.

<!-- editor -->

### 1. Start

```ask
Make a short scene from ~/Movies/fireside.mp4. Use the line about the blade, the "fool" line, and the part where she's looking for a dragon.
```

Your agent has [the words with their times](transcribe.md), so it knows where each line starts and ends. It adds three clips:

```call
{ "edit": { "project": "~/Movies/fireside/project.json", "ops": [
  { "op": "add", "type": "clip", "path": "~/Movies/fireside.mp4", "from": 2.8, "to": 10.2 },
  { "op": "add", "type": "clip", "path": "~/Movies/fireside.mp4", "from": 12.9, "to": 21.5 },
  { "op": "add", "type": "clip", "path": "~/Movies/fireside.mp4", "from": 30.9, "to": 40.1 }
] } }
```

```result
project.json: size of the first clip's source, 0:25.20
c1  0:00.00-0:07.40  fireside.mp4 2.8-10.2
c2  0:07.40-0:16.00  fireside.mp4 12.9-21.5
c3  0:16.00-0:25.20  fireside.mp4 30.9-40.1
```

Each line is a clip: its name, where it plays in the finished video, and which part of the recording it's from.

![Three clips, 25 seconds](shot:docs-edit-1)

### 2. Cut

```ask
Take out the "Thank you".
```

Your agent cuts by quoting. It doesn't have to work out the time:

```call
{ "edit": { "project": "~/Movies/fireside/project.json", "ops": [
  { "op": "cut_words", "text": "Thank you" }
] } }
```

```result
cut "Thank you." (2 words, 2.40 s)
project.json: size of the first clip's source, 0:22.80
c1  0:00.00-0:07.40  fireside.mp4 2.8-10.2
c2  0:07.40-0:13.60  fireside.mp4 12.9-19.1
c3  0:13.60-0:22.80  fireside.mp4 30.9-40.1
```

The words went, with the silence before them, and the rest moved up to close the gap.

![The second clip ends sooner, and the video is 22.8 seconds](shot:docs-edit-2)

### 3. Move

```ask
Open on her searching for someone, then go back to the blade.
```

```call
{ "edit": { "project": "~/Movies/fireside/project.json", "ops": [
  { "op": "move", "id": "c3", "index": 0 }
] } }
```

![The last clip is now the first](shot:docs-edit-3)

### 4. Add captions

```ask
Add captions, three words at a time.
```

```call
{ "edit": { "project": "~/Movies/fireside/project.json", "ops": [
  { "op": "set", "captions": { "perCue": 3 } }
] } }
```

The captions are made from the cut itself, so they stay right when you change it later.

![The captions track says On](shot:docs-edit-4)

### 5. Put music under it

```ask
Put quiet music under it, and turn it down while they talk.
```

Your agent makes the piece with [`music`](music.md), then lays it under the whole video. `volume` is how loud it is, and `duck` turns it down under the voices:

```call
{ "edit": { "project": "~/Movies/fireside/project.json", "ops": [
  { "op": "add", "type": "audio", "path": "~/Movies/fireside/evening.wav", "volume": 0.15, "duck": true }
] } }
```

```result
project.json: size of the first clip's source, 0:22.80, captions on (3 a cue)
c3  0:00.00-0:09.20  fireside.mp4 30.9-40.1
c1  0:09.20-0:16.60  fireside.mp4 2.8-10.2
c2  0:16.60-0:22.80  fireside.mp4 12.9-19.1
a1  0:00.00  audio evening.wav volume 0.15 duck
```

![Three clips, their voices, music and captions](shot:docs-edit-5)

Now [`render`](render.md) can make the video.

## What else you can ask for

| Say | What your agent does |
|---|---|
| "Make it vertical for Reels" | Sets the size to 1080x1920 and crops each clip round what matters |
| "Slowly zoom in on her face" | Moves the framing over the length of the clip |
| "Dissolve between these two" | Adds a transition. There are fades, wipes, slides and more |
| "Let me hear him before I see him" | Starts a clip's sound ahead of its picture |
| "Show the product while I talk about it" | Lays a picture or a second video over the voice |
| "Put the title 'Part two' at the top" | Adds text, in a font you pick |
| "Make this clip warmer" | Puts an [effect](effects.md) on it |
| "Both speakers should be equally loud" | Evens out the recordings |
| "It's Gatekeepers, with a capital G" | Fixes a word that was heard wrong, everywhere |
| "Try another version with a faster start" | Copies the edit and changes the copy |

The edit itself is a small file, `project.json`. It says what goes where, and never holds your footage.

<!-- options: edit -->

## Good to know

- Your recording is never changed. A cut only says which part to play.
- Several changes in one request are made together. If one can't be done, none of them are.
- A title or a sound that belongs to a clip moves with it, and goes when the clip goes.
- Each step here took under a second, except the cut by words. It took 11, because it had to hear the recording first.
- If you move a recording to another folder, tell your agent where it went, and it points the edit there.
- In the editor you can trim, split, move and delete clips by hand as well. You and your agent work on the same timeline.

## Next

- [Make the video](render.md)
- [Cut the pauses out](pauses.md)
- [See each change in the editor](../editor/index.md)
