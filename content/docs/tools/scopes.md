---
title: Check brightness, colour and skin
description: Measure how bright, flat or colourful a shot is, and whether skin looks like skin, before and after a grade.
group: tools
order: 45
nav: scopes
---

Use this to check a grade. Your eyes get used to a picture, and your agent only sees stills. It's named after the scopes that colourists use, which draw how bright and how colourful a picture is.

## Say

```ask
Check the brightness and the skin in this shot, and tell me in plain words what's wrong.
```

```ask
Is anything burnt out or crushed to black in the finished video?
```

## A real run

We measured one shot from Tears of Steel as the camera recorded it, then again through its grade.

```call
{ "scopes": { "path": "~/Movies/celia.mp4", "targets": true, "images": true } }
```

| | As recorded | Graded | What it means |
|---|---|---|---|
| Brightness | 0.38 | 0.45 | The average, from 0 (black) to 1 (white) |
| From dark to bright | 0.19 to 0.56 | 0.12 to 0.73 | How much of that range the picture uses |
| Strength of colour | 0.10 | 0.11 | Finished films are usually between 0.07 and 0.22 |
| Skin | 7.3° too red | 0.2° | How far it is from the line that skin of every colour sits close to |

Before, nothing was really dark or really bright, and her skin was too red. After, the picture uses more of the range and the skin sits on the line.

```result
luma: mean 0.38, 5th to 95th percentile 0.19 to 0.56
crushed blacks 0.0%, clipped whites 0.0% of pixels (aim: each under 1%)
saturation: mean 0.10 (aim: 0.07 to 0.22 in finished films)
skin: its hue 7.3° toward red of the skin-tone line (aim: from 5° toward red to 9° toward yellow)
```

And the same through the grade:

```result
luma: mean 0.45, 5th to 95th percentile 0.12 to 0.73
crushed blacks 0.1%, clipped whites 0.0% of pixels
saturation: mean 0.11
skin: its hue 0.2° toward red of the skin-tone line
```

It can draw that too. This is the waveform. Left to right is the shot from left to right, and higher is brighter:

![The waveform before the grade, squeezed into the middle, and after it, spread out](shot:docs-scopes-waveform)

## Change how it works

**What's normal.** It can print what finished films usually read beside each number.

```ask
How does this compare with a normal talking video?
```

**Another shot to compare with.** It says what's different in words.

```ask
Compare shot 2 with shot 1, and tell me what to change so they match.
```

<!-- options: scopes -->

## Good to know

- Numbers find mistakes, not beauty. A dark, quiet scene can miss every aim and be right.
- It looks at one frame a second, and 60 at most, so a short flash can slip past.
- It can't always tell log, the flat picture some cameras film, from a shot that's only flat. Then it says to ask you.
- Three seconds took under a second to measure on a Mac with Apple silicon.

## Next

- [Every tool your agent has](index.md)
- [Change the colour by hand](../editor/colour.md)
