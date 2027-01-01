---
title: Match the colours of a picture
description: Give your agent a film still, a photo or a video, and it grades your shot towards those colours.
group: tools
order: 42
nav: color_match
also: copy a look, match a photo
---

Use this when you can show the look you want but can't describe it.

## Say

```ask
Make the bridge shot look like this picture: ~/Movies/sunset.png
```

```ask
Match the second camera to the first one, so the cut doesn't show.
```

## A real run

We gave it this still, from Sintel:

![The look to copy: pale sky, brown shadows, hardly any colour](shot:docs-match-reference)

And this shot, from Tears of Steel, as the camera recorded it:

```call
{ "color_match": {
  "reference": { "path": "~/Movies/sunset.png" },
  "clip": { "path": "~/Movies/argument.mp4" }
} }
```

![The shot before, and after the match](shot:docs-match-result)

The greens calm down, the shadows turn brown and the sky goes a soft cream, as in the still. Her blue sleeves stay blue.

Your agent is also told how close it got, part by part. The shadows, for one, were much lighter than the still's and a little too green. After the match there's hardly a difference.

```result
before: shadows: 0.022 greener, 0.012 bluer, 0.114 lighter than the reference
after:  shadows: 0.008 greener, 0.008 bluer, 0.024 lighter than the reference
```

Nothing has changed in your video yet. Your agent looks at the result, then puts it on the shot.

## Change how it works

**How much of it you want.** Half is often enough.

```ask
That's the right direction, but only go halfway.
```

**What to ignore in the picture.** A green field in your reference isn't a wish for green skin. Your agent can tell the tool to care less about what's in the picture.

```ask
Copy the mood of that still, but ignore the red wall in it.
```

<!-- options: color_match -->

## Good to know

- **Look at the face.** The same still on a close-up of his face burnt his skin to white, although it measured as a close match. Trust the picture, and ask for less.
- Pick a reference with the same kind of light as your shot. A sunset won't sit well on an office.
- A video works better than one still, because its shots agree on the look and not on what's in them.
- It takes about 10 seconds a shot. Trying another strength after that takes two or three.
- It's for footage, not for slides, screens or graphics.

## Next

- [Grade the whole video first](color_grade.md)
- [Every tool your agent has](index.md)
