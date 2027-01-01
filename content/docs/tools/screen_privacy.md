---
title: Find private info in a screen recording
description: Look through a screen recording for email addresses, file paths and names, then cover them before you share it.
group: tools
order: 640
nav: screen_privacy
also: email address, password, hide text, redact
---

Before you share a screen recording, have your agent read it for email addresses, file paths and any names you give it. It gets back the time and the place of each one, which is what it needs to cover them.

## Say

```ask
Check ~/Movies/booking.mp4 for email addresses and cover them with a solid box.
```

```ask
Is my client's name visible anywhere in this recording? They're called Mira Solberg.
```

## A real run

We filled in a booking form with a made-up person, then had it looked at once a second.

![The recording, with an email address in plain view](shot:doc-screen-email)

```call
{ "screen_privacy": { "path": "booking.mp4", "every": 1 } }
```

```result
{"requested":8,"types":["email"],"rect":{"x":393,"y":387,"w":261,"h":20}}
{"requested":9,"types":["email"],"rect":{"x":393,"y":387,"w":261,"h":20}}
(shortened: the same place again at 10, 11, 12 and 13)
```

It found the address in every second from 8 on, in the same place. Then [`screen_render`](screen_render.md) put a box over it:

![The same moment, covered](shot:doc-screen-masked)

Checked again, the covered video had nothing left to find.

> [!WARNING]
> Start the cover earlier than the first find. The address was being typed from 4.3 seconds, but it only looked like an address at 8. We covered it from 4.2.

## Change how it works

- **Names.** It only knows to look for a name if you say it. "Also look for Mira" finds every line with that name in it, including the start of an address that's still being typed.
- **How often it looks.** "Check every second" is slower and misses less. It looks every 5 seconds if you don't say.

<!-- options: screen_privacy
from: Where to start, in seconds. The beginning, if you don't say.
to: Where to stop, in seconds. The end, if you don't say.
names: Names or words to look for as well, such as a client's.
-->

## Good to know

- **It can miss things.** It reads pictures, and reading goes wrong. When we set the same form in a typewriter font, it found the address in one second out of six. Watch the video yourself before you share it.
- It also finds things that aren't private. In another recording it took the time code `00:00:00:00 / 00:00:40:00` for a file path.
- It doesn't look for passwords, phone numbers, addresses or faces.
- Use a solid box, not a blur. A blur can leave enough to guess from.
- It needs a small free program called tesseract. `mockingbird setup` offers to install it. The other tools work without it.
- 14 looks at a 14-second recording took 8 seconds. One go has at most 48.

## Next

- [Cover, zoom and point at things](screen_render.md)
- [What stays on your computer](../help/privacy.md)
