---
title: Video and sound effects
description: "What you can do to a clip: blur, warm up, steady, slow down, play backwards, clean up the sound, and where to put it."
group: tools
order: 90
nav: effects
also: blur, denoise, shaky, stabilize, slow motion, green screen, chroma key, vignette, reverse, remove background
---

This is the list your agent picks from when you ask for a clip to look or sound different. An effect can go on one clip, on part of the picture, or on everything for a few seconds.

## Say

```ask
Blur everything behind her.
```

```ask
This clip is shaky and a bit cold. Steady it and warm it up.
```

```ask
There's a hum under my voice. Get rid of it.
```

## A real run

Your agent reads the list, picks an effect and sets how strong it is. For the warmer clip below it raised the light a little and made its colour warmer.

```call
{ "edit": { "project": "~/Movies/valley/project.json", "ops": [
  { "op": "set", "id": "c1", "effects": [
    { "name": "color", "temperature": 4600, "exposure": 0.35 }
  ] }
] } }
```

Here are three of them on the same shot from Spring:

![As shot, and blurred outside a soft oval round her. Below: warmer and brighter, and with darker corners](shot:docs-effects)

## What there is

For the picture:

| Ask for | Effect |
|---|---|
| Brighter, warmer, more or less colour | `color` |
| A look you have as a file, called a LUT | `lut` |
| Darker corners | `vignette` |
| A blur, or a little more sharpness | `blur`, `sharpen` |
| A green screen taken out | `chromakey` |
| A shaky shot made steady | `stabilize` |
| The edges cut off | `crop` |
| A frozen picture while the sound goes on | `freeze` |
| Smooth slow motion | `interpolate` |
| The clip played backwards, sound too | `reverse` |

For film looks and grading a whole video, there's [`color_grade`](color_grade.md).

For the sound:

| Ask for | Effect |
|---|---|
| Louder or quieter | `gain` |
| Less hiss, hum or fan noise | `denoise` |
| Less low rumble | `highpass` |
| Loud and quiet words closer together | `compress` |
| Softer "s" sounds | `deess` |

## Only part of the picture

Nearly every picture effect can be kept to one area: a box, an oval, a shape of your own, or the person in the shot. Say "only the sky" or "everything but me". Together with [`track`](track.md) the area can follow something that moves.

To find the outline of a person, mockingbird needs one more free download of 26 MB. Your agent tells you when.

## Good to know

- Effects are added in order, so a blur after a grade blurs the graded picture.
- Steadying a shot crops it by 5%, to hide the moving edges.
- `interpolate` is slow, and `reverse` is for short clips. With 16 GB of memory, a clip at 1080p can be about 50 seconds.
- An effect can be changed or taken off at any time. Your recording stays as it was.

## Next

- [Grade every clip in one go](color_grade.md)
- [Follow something in a shot](track.md)
- [Build and change the cut](edit.md)
