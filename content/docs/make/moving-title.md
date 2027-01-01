---
title: How to make a title that moves
description: Ask for an animated title or opening in your own words, timed to your cuts, and see a real one made for a film.
group: make
order: 80
nav: A moving title
also: title, titles, text on screen, intro, lower third, animation, text
---

Say the words, the mood and what should move. Your agent writes the title as a small web page, and mockingbird draws it over your video frame by frame. There's no template, so it can look like anything.

## Ask for it

```ask
Make a 12 second opening title for Charge. Use the robot's close-ups, put the word CHARGE on screen in big moving type that hits with the cuts, and add a small readout that counts the power up from 0 to 100%. Dark, warm, a bit industrial.
```

Something smaller works the same way:

```ask
Put my name and "Product designer" in the lower left for the first 5 seconds. Simple white type that slides in and out.
```

## What you get

![The finished title, drawn over shots from the film](film:charge-title)

```reply
- **The word:** each letter of CHARGE slams down full height on its own cut. It lands white-hot, throws sparks and cools to an ember outline.
- **The readout:** it's a small battery and percentage in the same green dots as the robot's own display. It starts at 0, matches the 2% on its chest, jumps with each letter, sticks at 99% in the blackout, and reaches 100% on the final hit.
```

You can [press parts of the code and see what they do on the front page](/#motion). [All of it](#all-of-its-code) is further down.

## How it went

The timing is written down in the title's own page. This line says when each letter lands, in seconds, and each of those is a cut in the video:

```js
const LAND = [2, 3, 4, 5, 5.5, 6]; // each letter lands on a cut
```

So when you ask for a change in the timing, your agent changes a number and draws it again. The preview we were shown was ready after 9 minutes and 7 seconds. It was the third, because the agent had found things to fix in the first two:

```reply
Two small blemishes are left: a hard edge in the glow under the head, and one frame where the type touches the readout. I'll fix both and redraw.
```

## Make it yours

```ask
Slow the fast part down, and hold the finished word a second longer.
```

```ask
Same title, but in our font, ~/Fonts/Brand.ttf, and in blue.
```

## Good to know

- Name a mood and a material, such as "warm, industrial, like hot metal". It helps more than "cool" or "modern".
- Fast flashes are hard on the eyes, and can be dangerous for some people. Ask your agent to keep them soft.
- You're asked to say yes to the titles before the full video is made.
- Play it once with the sound on. Your agent checks stills, not movement.

## All of its code

[The page the agent wrote for the title](/media/code/charge-title.txt), word for word: 248 lines. `m.draw` in it draws the title as it looks at one moment, in seconds. mockingbird calls it for every frame of the video, and films what it draws.

## Next

- [Music made for your video](background-music.md)
- [The motion and look tools](../tools/motion.md)
