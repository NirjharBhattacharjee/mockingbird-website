---
title: Find out what's wrong with the colour
description: Have every shot in an edit looked at and measured, to tell a camera that was set wrong from a warm lamp.
group: tools
order: 40
nav: color_read
---

Use this when something looks off and you can't say what. It looks and measures, and changes nothing.

## Say

```ask
Look at the colour in this edit and tell me which shots are off, and why. Don't change anything yet.
```

```ask
Her shirt is white. Is it white in every shot?
```

## A real run

We used three shots from Tears of Steel, as the camera recorded them.

```call
{ "color_read": { "project": "~/Movies/canal/project.json" } }
```

Your agent gets every shot on one strip, in order, and a line about each:

![The strip: three shots, numbered in the order of the cut](shot:docs-read-strip)

```result
1 c1: not graded; light {"blue":0.13,"magenta":0.17}, 0.4 stops darker than most
2 c2: not graded; flat; light {"orange":0.15,"magenta":0.14}, 1.0 stops darker than most
3 c3: not graded; flat; light {"orange":0.4}, 0.8 stops darker than most
```

We left out the rest of each line. It says the three shots are a bit dark, the last two are flat, and the third leans orange.

**Then it measures things it knows.** The tool can measure a colour but doesn't know what anything is. Your agent can see that a car is white, so it points at it:

```call
{ "color_read": {
  "project": "~/Movies/canal/project.json",
  "things": [{ "name": "car", "clip": "c2", "x": 0.17, "y": 0.855, "is": "white" }]
} }
```

```result
car, white (c2 at 0.17 0.855): camera {"blue":0.21,"magenta":0.22} luma 0.65
```

The white car reads a little blue and pink. That's how your agent learns what the camera did, and [`color_grade`](color_grade.md) can take exactly that much out.

## Change how it works

**What to measure.** Name anything whose real colour you know: paper, a white wall, your logo.

```ask
Our logo is #e4002b. Check that it's that red in every shot.
```

**Before or after.** On a video that's graded already, it can show what the camera made.

```ask
Show me these shots the way the camera filmed them.
```

## Every setting

<!-- options: color_read -->

## Good to know

- It can't tell coloured light from a camera set wrong. If you were there, say which it was.
- One thing alone can mislead: a white car reflects the sky. Your agent should measure two or three.
- It marks a reading it doubts, such as a white that's nearly burnt out.
- Three shots took 5 seconds on a Mac with Apple silicon.

## Next

- [Grade a whole video in one go](color_grade.md)
- [Every tool your agent has](index.md)
