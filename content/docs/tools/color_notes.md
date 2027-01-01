---
title: Have your taste in colour remembered
description: Tell your agent something about colour once, and it's there for every later video. You say yes to each note first.
group: tools
order: 44
nav: color_notes
---

Use this for what stays true from one video to the next, so you don't say it every time.

## Say

```ask
Remember that my phone goes blue indoors.
```

```ask
I love the grade on that last shot. Remember it.
```

```ask
What do you know about how I like my colours?
```

## A real run

We asked for the first of those.

```call
{ "color_notes": { "said": "My phone goes blue indoors." } }
```

mockingbird asks you first, with the exact words:

> Remember this about colour, for every video? "My phone goes blue indoors."

We said yes, and the note was kept, with the day on it.

```result
Kept, for every video: 1 2027-01-01 the user said: "My phone goes blue indoors."
```

From then on, when your agent looks at or grades a whole video, that note comes first. It's a reminder, not an order: if the picture says otherwise, your agent should ask you.

## Forget one

```ask
Forget the note about my phone. I have a new one.
```

It's gone at once, and you aren't asked again.

```result
Forgotten: 1 2027-01-01 the user said: "My phone goes blue indoors."
```

<!-- options: color_notes -->

## Good to know

- Notes are kept on your computer. Your agent reads them, so they go wherever your agent sends what it reads.
- If you say no, nothing is kept.
- Some apps can't ask you a question. Then the note is kept but marked as unconfirmed, and your agent should tell you its words.
- There's room for 12 facts, of up to 160 characters each.
- A grade you liked is kept as its film and finish. What was done for that one camera or light isn't.

## Next

- [Grade a whole video in one go](color_grade.md)
- [What stays on your computer](../help/privacy.md)
