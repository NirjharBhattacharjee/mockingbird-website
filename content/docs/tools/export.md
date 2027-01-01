---
title: Export to Premiere, Resolve or Final Cut
description: Save your edit for Final Cut Pro, DaVinci Resolve or Premiere, and see what comes along and what doesn't.
group: tools
order: 110
nav: export
also: premiere, davinci, davinci resolve, resolve, final cut, capcut, xml, fcpxml, otio
---

Use it when you want to finish the edit yourself in Final Cut Pro, DaVinci Resolve, Premiere or Avid. Your agent does the rough cut, and you get a real timeline to open, not a flat video.

## Say

```ask
Save this edit so I can open it in DaVinci Resolve.
```

```ask
I'll do the colour in Final Cut. Give me the cut without it.
```

## A real run

This is the scene from [the `edit` page](edit.md): three clips, captions, and music that's turned down under the voices.

![What's in the edit](shot:docs-edit-5)

```call
{ "export": { "project": "~/Movies/fireside/project.json" } }
```

```result
Saved ~/Movies/fireside/project.fcpxml and ~/Movies/fireside/project.otio
(1920x818, 24 fps, 3 clips).
Not carried, so redo them in the editor: the word captions (export them
with `captions`); the ducking of 1 sounds under the speech; the sounds'
volumes (OTIO has no standard gain; FCPXML keeps them).
```

You get two files, and your agent gets a list of what an editor can't take. Which one to open:

| Your editor | File |
|---|---|
| Final Cut Pro | `.fcpxml` |
| DaVinci Resolve | Either |
| Premiere, kept up to date | `.otio`. Choose File, then Import |
| An older Premiere | `.fcpxml`. Open it in DaVinci Resolve, and export an XML for Premiere from there |
| Avid | `.otio`, with OpenTimelineIO's own adapters |
| CapCut | Neither. It doesn't open projects from other editors, so [make the video here](render.md) and bring that in |

## What comes along

- **Yes**: the clips with their exact times, transitions, pictures and videos laid over them, titles, and sounds on tracks of their own.
- **No**: effects and grades, zooms and crops, word-by-word captions, music dipping under speech, and music that was never saved as a file.
- **Only in the `.otio` file**: clips at another speed, and sound that starts before its picture or runs on after it.
- **Only in the `.fcpxml` file**: how loud each sound is.

Want the captions too? Ask for them as a file of their own.

## Change how it works

"Only the Final Cut file" saves just one of the two (`format`). "Put it on my other drive" picks the folder (`out`).

<!-- options: export -->

## Good to know

- We haven't opened these files in the editors above ourselves yet. Try yours with a short edit before you count on it.
- It took under a second. The files are tiny, because they point at your recordings and don't hold them. Keep the recordings where they are.
- Titles become plain markers in the `.otio` file.
- It goes one way. What you change in the other editor doesn't come back to mockingbird.
- It never writes over an earlier export.

## Next

- [Get the captions as a file](captions.md)
- [Or make the video here](render.md)
