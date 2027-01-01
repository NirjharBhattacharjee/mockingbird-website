---
title: Captions that light up word by word
description: Ask for captions that follow the voice. Pick a style, choose how many words show at once, and fix a word it heard wrong.
group: tools
order: 30
nav: captions
---

Use this when people will watch with the sound off, or when you want each word to light up as it's said.

## Say

```ask
Add captions to my short, three words at a time, with a yellow pill behind the word being said.
```

```ask
Put plain white captions on this interview. No colours, no capitals.
```

## A real run

We cut 14 seconds out of Tears of Steel, where two people argue on a bridge, and asked for captions. Your agent points the tool at the edit:

```call
{ "captions": { "project": "~/Movies/bridge/project.json" } }
```

```result
1
00:00:00,000 --> 00:00:00,900
Why <00:00:00,410>don't <00:00:00,710>you

2
00:00:00,900 --> 00:00:01,630
just <00:00:01,180>admit <00:00:01,440>that

3
00:00:01,630 --> 00:00:02,780
you're <00:00:02,080>freaked <00:00:02,540>out
```

Those are the first three of 21. Each has the time it appears, the time it goes, and the moment each word is said. The finished video uses those times to light up the words:

![The same caption three times in under a second, each word lit as it's said](shot:docs-captions-words)

## Change how it works

**The style.** There are four to start from. Name one, or describe your own: the font, the colours, capitals or not.

![Classic, subtitle, creator and pill, on the same frame](shot:docs-captions-styles)

```ask
Use the creator style, but make the lit word green.
```

**How many words show at once.** Three is the usual number. Fewer feels punchy, more is easier to read in a long video.

```ask
Show up to six words at a time, and leave each line up longer.
```

**Where they sit.** They start a little below the middle. Say so if they cover something.

```ask
Move the captions up so they don't cover my hands.
```

## Every setting

<!-- options: captions
path: The video with the speech in it.
-->

## Good to know

- **Check the words.** It heard "robotic claws" as "robotic glass" in one cut of this scene and got it right in another. Say "it's claws, not glass" and your agent fixes that word wherever it's shown.
- **Names** it keeps getting wrong can go in the [dictionary](dictionary_add.md).
- **If it isn't English, say so.** Otherwise the captions come out as an English translation.
- **Fast talkers get one word at a time**, whatever number you ask for. It never shows more than about 20 letters a second, because nobody could read them.
- Commas and full stops at the end of a word are left out. Question marks stay.
- The first time took 17 seconds for a minute of film, on a Mac with Apple silicon. The words are kept after that, so changing the captions takes no time.

## Next

- [Fix a caption by hand](../editor/captions.md)
- [Every tool your agent has](index.md)
