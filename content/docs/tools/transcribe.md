---
title: Turn speech into text, with times
description: Get every word in a recording with the time it's said, so your agent can find, quote and cut what people say.
group: tools
order: 10
nav: transcribe
also: language, languages, hindi, bangla, accent, transcript, speech to text
---

Nearly every edit with talking in it starts here. Your agent can't listen, so mockingbird writes down what's said and when. It all happens on your computer.

## Say

```ask
What do they talk about in ~/Movies/fireside.mp4? Give me the best lines with their times.
```

```ask
Write out everything I say in this video. It's half Bangla, half English.
```

```ask
Find where I talk about the price, and cut a clip of just that.
```

## A real run

A minute from Sintel: two people talking by a fire. Your agent gets every line, with the time it starts. These are three of them:

| Time | What's said |
|---|---|
| 0:02 | This blade has a dark past. It has shed much innocent blood. |
| 0:24 | What brings you to the land of the Gatekeepers? |
| 0:30 | I'm searching for someone. |

```call
{ "transcribe": { "path": "~/Movies/fireside.mp4", "language": "en" } }
```

```result
~/Movies/fireside.mp4 (1 min, english with ggml-large-v3-q5_0.bin,
68 words, 66 a minute)

[00:02] This blade has a dark past. It has shed much innocent blood.
You're a fool for traveling alone so completely unprepared. You're
lucky your blood's still flowing. Thank you. So
[00:24] what brings you to the land of the Gatekeepers?
[00:30] I'm searching for someone. Someone very dear? A kindred
spirit? A dragon. A dangerous quest for a lone hunter. I've been
alone for as long as I can remember.
```

That's enough to choose moments by. To cut on a word, your agent asks for the time of each one. "Fool", for example, is said from 13.81 to 13.90 seconds.

```call
{ "transcribe": { "path": "~/Movies/fireside.mp4", "from": 10, "to": 25, "words": true, "language": "en" } }
```

```result
[00:13.44-00:13.76] You're
[00:13.76-00:13.81] a
[00:13.81-00:13.90] fool
[00:14.03-00:14.18] for
[00:14.28-00:14.69] traveling
(13 more)
```

Captions are made from the same times. That's how the word being said lights up:

![A caption made from those words](shot:docs-caption)

## Change how it works

- **The language.** mockingbird expects English, and translates anything else into it without saying so. Say "it's in Bangla", or "I switch between German and English" (`language`). It can work the language out if you ask, but it guesses wrong when two are mixed in one sentence.
- **Only a part of it.** "Just the last ten minutes" saves the wait on a long recording (`from` and `to`).
- **The words in your edit.** Ask "read me the cut as it is now", and your agent gets what's left after the cuts, clip by clip, in place of the whole recording (`project`).

<!-- options: transcribe -->

## Good to know

- This minute took 34 seconds the first time and 9 the next. On a Mac with an Apple chip, 27 minutes of English took four and a half. Other languages take longer.
- It can mishear a name or a rare word. Heard from the middle of this scene, "kindred" came back as "kinrid". Say "it's kindred, not kinrid" and it's right everywhere, captions included.
- Tell it how to spell your name once, and it remembers. See [`dictionary_add`](dictionary_add.md).
- It often leaves out "um" and repeated words, so your agent can't cut those by quoting them.
- It doesn't say who is talking.

## Next

- [Cut by quoting words](edit.md)
- [Put the words on screen](captions.md)
- [Cut the pauses out](pauses.md)
