---
title: How to put captions on a video
description: Add word-by-word captions or plain subtitles to any video by asking for them, and fix a word that was heard wrong.
group: make
order: 30
nav: Captions
also: subtitles, srt, closed captions, captions, transcript on screen, burn in subtitles
---

Give your agent the video and ask for captions. It turns the speech into text on your own computer, times every word, and draws them on the picture, with each word lit up as it's said.

## Ask for it

```ask
Add captions to ~/Movies/talk.mp4. Three words at a time, in bold capitals, with the word being said in yellow.
```

For a long video, plain subtitles are easier to read:

```ask
Put calm white subtitles at the bottom of this video, a line at a time.
```

## What you get

We asked for the first kind on 17 seconds of Sintel:

![Each word turns yellow as it's said](shot:doc-captions-lit)

Your agent sets them on the edit:

```call
{ "edit": { "project": "project.json", "ops": [{ "op": "set", "captions": { "perCue": 3, "lit": true, "style": "creator" } }] } }
```

Then it can read all 16 of them, with the time of every word:

```result
9
00:00:11,926 --> 00:00:12,876
alone <00:00:12,206>so <00:00:12,526>completely

10
00:00:12,876 --> 00:00:14,534
*unprepared*
(shortened: 2 of 16)
```

Making the captions took 7 seconds, and the full video 12.

## Make it yours

- **How many words.** "Two at a time" is punchier. "Up to six" is calmer.
- **Where.** "Higher, clear of the buttons", or "under the picture, in the black bar".
- **The style.** There are four to start from: `classic`, `subtitle`, `creator` and `pill`. Or describe your own: the font, the colours, the outline.

```ask
It wrote "Kinrid". It's "kindred". Fix it everywhere, and keep the timing.
```

## In another language

mockingbird expects English unless you've set it up for another language. Given German, it wrote captions in English without a word of warning. So say what's spoken:

```ask
Add captions to ~/Movies/talk.mp4. I'm speaking German, and the captions should be in German too.
```

## Good to know

- Read them through once, above all the names. In this same scene it heard "kindred" right one time and "Kinrid" another.
- When someone talks fast, fewer words show at once, sometimes one. That keeps them readable.
- Commas and full stops at the ends of words are left off the picture.
- For YouTube, ask for the captions as an SRT file, and for a video without any on the picture. You upload both, and viewers turn the captions on and off.

## Next

- [Make a vertical short](vertical-short.md)
- [Teach it a name](../tools/dictionary_add.md), so it's right the next time
