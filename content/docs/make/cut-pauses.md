---
title: How to cut the pauses out of a talk
description: Take the silences, false starts and "um"s out of a talk or tutorial without losing a word, and keep it sounding natural.
group: make
order: 40
nav: Cut the pauses
also: silence, silences, dead air, ums, uhs, filler words, jump cuts, remove silence, make it shorter, tighten
---

Ask your agent to cut the pauses, and say how tight you want it. mockingbird listens for the silences, and your agent cuts them out and leaves a little air around every sentence, so it still sounds like a person talking.

## Ask for it

```ask
Cut the long pauses out of ~/Movies/talk.mp4. Keep it natural, don't rush me.
```

```ask
Make this tutorial tighter. Take out the pauses, the "um"s, and anything I said twice. Keep the last try.
```

## What you get

We tried it on a slow talk by a fire, from Sintel. It went from 1 minute and 2 seconds to 36 seconds:

![Green is sound. The red parts are silent, and were cut](shot:doc-pauses-cut)

Hear the first four sentences, before and after. Both are set to about the same loudness:

![Before: long gaps between the sentences](sound:make-pauses-before)

![After: the same sentences, closer together](sound:make-pauses-after)

First your agent asks where the silences are. There were 33.

```call
{ "pauses": { "path": "talk.mp4" } }
```

```result
33 pauses, start end length (s):
0.00 2.94 2.94
5.22 6.97 1.75
6.97 7.24 0.27
(shortened: 3 of 33)

clips: [{"from":2.79,"to":5.37},{"from":7.39,"to":10.23}, ...]
```

Then it keeps the 20 stretches in between and joins them. Finding the pauses took a fifth of a second, and making a preview 7 seconds. We had it write down the words before and after: 68 both times.

## The "um"s

These take more care, because an "um" isn't silent. Speech to text often leaves it out as well. So your agent looks for a gap between two words that isn't quiet, and that's usually one. Ask for it by name, and listen to the result.

For a sentence you started twice, say which to keep:

```ask
I started the part about pricing three times. Keep the last one.
```

## Make it yours

- **How long a pause has to be.** "Only cut pauses over a second" keeps your thinking. "Cut everything over a third of a second" is right for a short.
- **How much air to leave.** "Leave a bit more air between sentences."
- **A noisy room.** "There's a fan running" tells your agent to count louder sounds as silence.

## Good to know

- Cutting a pause makes the head jump. Ask for a slight zoom on every other clip, and each cut looks meant.
- A pause before a big line is worth keeping. Say which.
- Your recording isn't changed. If a cut is too tight, ask for that pause back.

## Next

- [Put captions on it](captions.md)
- [Put quiet music under it](background-music.md)
