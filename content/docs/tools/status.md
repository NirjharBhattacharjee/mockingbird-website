---
title: Check that mockingbird is ready
description: See at a glance whether everything mockingbird needs is installed, and what to do about anything that is missing.
group: tools
order: 720
nav: status
---

Ask this right after you install, or when something doesn't work. It changes nothing.

## Say

```ask
Is mockingbird ready? If something is missing, tell me how to fix it.
```

## A real run

```call
{ "status": {} }
```

```result
{"transcriptionModel":"ggml-large-v3-q5_0.bin","vadModel":true,
 "ffmpeg":true,"ffmpegMissing":[],"ffmpegTooOld":null,
 "whisperServer":true,"chrome":true,"chromeMissing":[],
 "dictionaryWords":0}
(shortened)
```

Everything here is in place. This is what each part is for:

| If this is missing | You can't |
|---|---|
| `transcriptionModel` or `whisperServer` | turn speech into text, or make captions from it |
| `ffmpeg` | read, cut or make a video |
| `chrome` | draw titles and graphics, make music, or zoom in a screen recording |

`dictionaryWords` is how many names you've taught it to spell.

## Good to know

- It answers in a fraction of a second.
- It doesn't check tesseract, which only [`screen_privacy`](index.md#screen_privacy) needs.

It has no settings.

## Next

- [When something goes wrong](../help/troubleshooting.md)
- [Your first edit](../start/first-edit.md)
