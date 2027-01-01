---
title: Editing guides your agent can read
description: Built-in notes on shorts, talks, demos, captions, colour and music that your agent can read before it starts.
group: tools
order: 710
nav: guide
---

mockingbird comes with notes on how to make each kind of video. Your agent usually opens the right one by itself. If an edit feels generic, tell it to read them first.

## Say

```ask
Read mockingbird's guide on product demos, then tell me how you'd cut this recording.
```

```ask
Check the finished short against the reviewer guide before you show it to me.
```

## A real run

An agent making a product demo can read just the part about framing. Among other things, it says to let a result stay on screen for about two seconds, and to move the picture to direct attention, not to keep every shot moving.

```call
{ "guide": { "topic": "product-demo", "section": "Frame" } }
```

```result
## 4. Frame the action and control the pace

- Cut waiting first. For a short passage of routine work, split
  the clip and set `speed` on each part.
- Let the result settle. Start with about two seconds and adjust
  for what must be read.
- Use motion to direct attention, not to make every shot move.
  Avoid zooms that turn interface text into blurred pixels.
(shortened)
```

In the [trailer we cut from Sintel](../start/first-edit.md#a-real-one), the agent opened the notes on music and captions in its first 15 seconds.

## What there is to read

| For | Topics |
|---|---|
| A kind of video | `viral-short`, `long-form`, `product-demo`, `talking-tutorial`, `faceless-tutorial`, `cocktail` |
| Before you start | `brief`, `look`, `style-match` |
| One job | `hooks`, `retention-editing`, `captions`, `color-grade`, `motion-graphics`, `music` |
| At the end | `reviewer` |

`cocktail` is about mixing several of these styles in one video. `hooks` is about the first seconds, and `retention-editing` about keeping people watching.

<!-- options: guide -->

## Good to know

- They're advice. What you ask for comes first.
- They come with mockingbird, so reading them needs no internet.
- If you use mockingbird's plugin in Claude Code, its skills are the same notes.

## Next

- [Things you can make](../make/index.md)
- [Every tool your agent has](index.md)
