---
title: Colour grade a whole video
description: Ask for a natural, warm, moody or crisp grade. Every shot gets its own, and they end up looking like one film.
group: tools
order: 41
nav: color_grade
also: grade, color correction, fix the colour, black and white, skin
---

Grading is setting the light and colour of every shot. Use this when your footage looks flat, or when shots from the same day don't look like they belong together.

It isn't a filter. It reads the light, the dark and the faces in each shot, and gives each one its own grade.

## Say

```ask
Grade this video so it looks natural, and make the shots match.
```

```ask
Show me a few looks for this before you pick one.
```

```ask
The kitchen shots look too blue. That's my camera, not the light.
```

## A real run

These are three shots from Tears of Steel as the camera recorded them, before the film's own colourist worked on them. Each is one frame, held for three seconds.

```call
{ "color_grade": { "project": "~/Movies/canal/project.json" } }
```

It answers with a sheet, each shot before and after:

![The sheet: each shot as it was filmed on the left, and graded on the right](shot:docs-grade-sheet)

The haze is gone, the faces have light on them, and the three shots sit together. It also says what it did to each shot, and what it isn't sure of. This is part of what it said about the second one:

```result
"film": "natural",
"tone": "0.17 0.38 0.55 > 0.10 0.47 0.74",
"doubts": [
  "It came 1.0 stops darker than most clips: a night, a light in the
   picture, something dark filling it, or a camera set too dark.
   The grade brought it up 1.0."
]
```

The three numbers are how bright the dark, middle and light parts are, before and after. A doubt is a question only someone who was there can answer. Your agent looks at the picture, and asks you if it can't tell.

## Change how it works

**The film.** There are four, and `natural` is the one you get if you don't say.

![The same shot as natural, warm, moody and crisp](shot:docs-grade-films)

```ask
Make it moody, like a quiet drama.
```

**How strong it is.** Any amount from none to all of it.

```ask
I like it, but it's too much. Half of that.
```

**What the light was.** An orange picture can be a lamp, or a camera set wrong, and the picture alone can't tell. You can.

```ask
Keep the orange in the bar scene. It was lit by lamps.
```

## Every setting

<!-- options: color_grade -->

## Good to know

- The three shots took 3 seconds on a Mac with Apple silicon.
- It writes ordinary settings, so you can change any of them by hand in the editor.
- It leaves screens, slides and drawings alone, and any shot you graded yourself.
- If your camera films in log, a flat grey picture made for grading, tell your agent which camera it was. It can't tell from the file.
- A picture that already looks good should hardly change. If you like the before better, say so.

## Next

- [Every tool your agent has](index.md)
- [Change the colour by hand](../editor/colour.md)
