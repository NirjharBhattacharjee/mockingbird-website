---
title: Teach it how to spell a name
description: Tell your agent how a name or a word is spelled, and every later transcript and caption gets it right.
group: tools
order: 31
nav: dictionary_add
also: misspelled, misspelled name, wrong name, spelling, wrong word, names
---

Use this when it keeps writing a name the wrong way: yours, a guest's, a product's.

## Say

```ask
It's Thom with an h, not Tom. Remember that for every video.
```

## A real run

In Tears of Steel a man called Thom is told "You're a jerk, Thom." No one can hear the h, so the captions said Tom.

```call
{ "dictionary_add": { "entry": "Tom => Thom" } }
```

```result
added Thom
```

We made the same captions again:

![The caption before and after: Tom, then Thom](shot:docs-dictionary-name)

## Change how it works

There are three ways to add a word, and your agent picks one:

| Entry | When |
|---|---|
| `Catppuccin` | Spell it this way when you hear it |
| `Catppuccin (a colour theme)` | The same, with a note on what it is |
| `Tom => Thom` | When you hear the first, write the second |

## Every setting

<!-- options: dictionary_add
entry: The word, in one of the three ways above.
-->

## Good to know

- It's for every video from now on. With `Tom => Thom`, a real Tom is written Thom too.
- For a word heard wrong once, ask your agent to fix that word in this video instead.
- Your agent can add a word but not take one out. To do that, type this in a terminal:

```sh
mockingbird dictionary remove Thom
```

## Next

- [See the words it knows](dictionary_list.md)
- [Captions that light up word by word](captions.md)
