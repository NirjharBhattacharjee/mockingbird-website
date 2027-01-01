---
title: Use a LUT, or save your grade as one
description: Bring in a LUT you bought or made, put it on your shots, and save your own grade for another app.
group: tools
order: 43
nav: color_lut
also: lut, luts, cube
---

A LUT is a small file that holds a look. Use this when you have one you like, or want to take a grade to another app.

## Say

```ask
Use ~/Movies/city-sunset.cube on all the outdoor shots, at half strength.
```

```ask
Save the grade on the first shot as a file I can use in DaVinci Resolve.
```

## A real run

We saved a grade as `city-sunset.cube`, then brought it back in the way you'd bring in any other:

```call
{ "color_lut": { "op": "import", "path": "~/Movies/city-sunset.cube" } }
```

```result
{
  "kind": "lut",
  "name": "city-sunset",
  "format": "cube",
  "use": "{name: \"grade\", lut: \"city-sunset\"}, with lutMix to take some back"
}
```

We left out where it's kept. From now on any video can use it by name. Here it is on a shot from Tears of Steel:

![A shot as the camera recorded it, and with the LUT on it](shot:docs-lut-result)

## Change how it works

**How strong it is.** Most LUTs are made to be seen, and look better turned down.

```ask
Turn that look down to 40%.
```

**Where the grade is made.** You can grade in an app you know. Your agent makes a picture that holds every colour, you grade that picture in Photoshop, Lightroom or on your phone, and your agent turns it into a LUT.

```ask
Make me a colour picture I can grade in Lightroom, then use it on this video.
```

Save it as a PNG at the same size, or the colours won't line up.

## Every setting

<!-- options: color_lut -->

## Good to know

- It reads `.cube` and `.3dl` files, graded colour pictures, and CDL files, the short list of numbers colourists send each other.
- A LUT does the same thing to every shot, right or wrong. Get the shots [looking alike](color_grade.md) first.
- Bringing in a file with a name you already have replaces the old one.
- Grain, glow and dark corners aren't colour, so they aren't saved in the file.
- A CDL holds very little. Most grades don't fit in one, and the tool says so instead of leaving parts out.

## Next

- [Copy the look of a picture you like](color_match.md)
- [Every tool your agent has](index.md)
