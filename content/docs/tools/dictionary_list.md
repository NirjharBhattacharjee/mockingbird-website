---
title: See the names it can spell
description: List the names and words mockingbird spells your way in transcripts and captions.
group: tools
order: 32
nav: dictionary_list
---

Use this to check what you've taught it.

```ask
Which names do you know how to spell?
```

We had taught it two by then. It answers with both: "Catppuccin", with a note that it's a colour theme, and "Tom", which it writes as "Thom".

```call
{ "dictionary_list": {} }
```

```result
Catppuccin (a colour theme)
Tom => Thom
```

## Good to know

- The list starts empty, and this tool has no settings.
- To take a name off it, [type a line in a terminal](dictionary_add.md#good-to-know).

## Next

- [Teach it another name](dictionary_add.md)
- [Captions that light up word by word](captions.md)
