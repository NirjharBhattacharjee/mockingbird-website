---
title: Titles and graphics that move
description: Describe a title, a counter or a chart, and your agent writes it as a small page of code and draws it over your video.
group: tools
order: 60
nav: motion
---

Use this for anything that should move on screen: a title, a name, a counter, a map, a chart.

There are no templates to pick from. Your agent writes a small web page for your video, and mockingbird draws it one frame at a time.

## Say

```ask
Put the title SPRING in the clouds. Big, calm letters that rise one after another, and a thin gold line under them.
```

```ask
Count up from 0 to 12,000 while I say the number, in the corner, in our brand green.
```

## A real run

For the first of those, the page is 27 lines. This is the part that makes the letters move:

```css
h1 span {
  display: inline-block;
  animation: rise 1.1s calc(0.3s + var(--n) * 0.12s)
    cubic-bezier(0.2, 0.9, 0.2, 1) both;
}
@keyframes rise {
  from { transform: translateY(110%); }
}
```

Each letter waits a little longer than the one before it, then rises into place. Your agent gives the page and the shot to the tool:

```call
{ "motion": { "script": "~/Movies/spring/title.html", "path": "~/Movies/spring/ridge.mp4" } }
```

```result
~/Movies/spring/ridge-motion-1.mp4 (00:05, 2048x858, 30 fps), drawn in 13.8 s; fonts: Playfair Display
```

![Three frames: the letters rising, the line starting, and the finished title](shot:docs-motion-title)

You never need to read the code. It matters because anything in it can be changed by asking.

## Change how it works

**The timing and the feel.** Say what should happen when.

```ask
Hold the title back until the camera stops, and make the letters land harder.
```

**The size.** Without a video under it, your agent gives a size and a length, and gets the graphic on its own.

```ask
Make a 6 second animated opener, vertical, for all my shorts.
```

**The fonts and pictures.** It can use your own logo, pictures and font files.

```ask
Use the font in our brand folder, and our logo at the end.
```

## Every setting

<!-- options: motion
script: The page your agent wrote.
path: The video to draw over.
-->

## Good to know

- It never changes your video. It saves a new one beside it.
- In an edit, the page can go on the timeline by itself, so the title can still be changed after.
- Those 5 seconds took 14 to draw on a busy Mac with Apple silicon. Heavy 3D takes longer.
- The page can't reach the internet while it's drawn, so pictures and fonts have to be files on your computer.
- If a word runs off the edge, or a font is missing, the answer says so.

## Next

- [Things you can make](../make/index.md)
- [Every tool your agent has](index.md)
