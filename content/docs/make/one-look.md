---
title: How to give a video one look
description: Match the colour from shot to shot and add a film look, so a whole video feels like it was shot in one go.
group: make
order: 50
nav: One look
also: filter, color grading, cinematic, dull, flat, washed out, grey, too dark, brighter, warmer
---

<!-- colour -->

Say how the video should feel, and ask for the shots to match. Your agent measures the light and colour in each shot, brings the odd ones in line, and then puts one look over everything.

## If it looks dull, flat or too dark

You don't need to know what's wrong. Say how it looks to you, and what you'd like instead.

```ask
This footage looks dull and flat. Make it brighter and give it more life, but keep my skin natural.
```

![Left: a grey day, as it is in the film. Right: brighter, with more colour](shot:docs-dull)

Your agent measures a shot before it changes it. This one was dark, and even its brightest parts were only grey. It let in more light, added a little colour, and measured again to see that nothing had turned plain white. Version 1.0.0 did this:

```call
{ "render": { "path": "~/Movies/tears-of-steel.mp4", "clips": [{ "from": 319.2, "to": 320.7, "effects": [{ "name": "color", "exposure": 0.3, "gamma": 1.1, "saturation": 1.2, "temperature": 7000 }] }] } }
```

## If the shots don't match

```ask
Make a calm 30 second piece from the sunrise over the valley near the end of Spring. Match the colour from shot to shot, give it a warm film look, and put soft music underneath that builds a little. No captions.
```

For a video you've already cut:

```ask
The shots in this video don't match. Even them out, then make the whole thing a little warmer. Keep the skin natural.
```

## What you get

![The finished piece, eight shots long](film:spring-calm)

This is its last shot, before and after:

![As it came: blue and dark](shot:spring-as-shot)

![After: warm, and close to the shots before it](shot:spring-graded)

```reply
- **Colour:** The opening was much darker and bluer than the rest, and the final valley was quite teal, so I warmed both towards the golden haze of the middle shots. The opening still has some blue in it, so it feels like dawn. A gentle warm film look with light grain and a soft glow sits over everything.
```

## How it went

Each shot got its own correction, and all eight got the same film look on top. This is the second one:

```call
{ "edit": { "project": "project.json", "ops": [{ "op": "set", "id": "c2", "effects": [{ "name": "grade", "temperature": 10, "rolloff": 1, "saturation": 0.95, "look": "warm-film", "lookMix": 0.5, "grain": 0.12, "halation": 0.15, "bloom": 0.12 }] }] } }
```

The first preview wasn't right yet, and the agent caught it in the stills:

```reply
The flow works, but two things need fixing. The last valley still looks teal beside the golden shots, and the music is louder than "soft".
```

The preview we were shown, its second, was ready after 4 minutes and 6 seconds.

## Make it yours

```ask
Half as strong, and no grain.
```

```ask
Make it look like this picture: ~/Pictures/evening.jpg
```

There are five looks to start from: clean, punchy, warm film, teal and orange, and faded. You can also use a LUT, a small file with a look in it that people share or sell.

## Good to know

- Match first, look second. A look on shots that don't match makes the difference louder.
- Judge it on the screen your viewers use. Your agent measures colour and looks at stills, but the taste is yours.
- A very dark shot can be lifted only so far before it gets noisy.

## Next

- [Put music under it](background-music.md)
- [The colour tools](../tools/color_grade.md)
