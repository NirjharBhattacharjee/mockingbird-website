---
title: Edit your first video with an agent
description: What to say to your agent to edit a video, what it does, how long it takes, and what to do when you don't like the result.
group: start
order: 20
nav: First edit
also: get started, getting started, tutorial for beginners, how it works, example
---

You ask for an edit the way you'd ask a person who edits for you. Your agent decides the cut, and mockingbird does the work on your computer.

[Install mockingbird](install.md) first, if you haven't.

## Say what you want

Open your agent. For Claude Code, type `claude` in a terminal and press Enter. Then tell it which file, what you want to get, and how it should feel.

```ask
Cut a 60-second vertical short with captions from ~/Movies/talk.mp4.
```

`~/Movies/talk.mp4` is a file called `talk.mp4` in the Movies folder of your home folder. On a Mac you can drag a video into the terminal instead, and its place is typed for you.

If you leave something out, your agent chooses. These things are worth saying:

- **How long it should be**, and where it will be posted.
- **Where to start and end**, if you know.
- **What to keep**, such as the pauses where you're thinking.
- **The mood**, if it has titles, graphics or music.

## What happens

1. Your agent turns the speech into text, with a time for every word.
2. It takes stills from the video to see who is on screen and where.
3. It builds the cut, then adds captions, titles and music if you asked for them.
4. It makes a preview at half size, which is quick, and checks it. Most agents call this a draft.
5. It tells you what it did, and asks what to change.

If the video has titles or graphics, you're asked to say yes to them before the full video is made.

## How long it takes

The four videos on this site took 4 to 9 minutes each, from the request to a preview, on a Mac with an Apple chip. A long talk adds to that: 27 minutes of it took four and a half minutes to turn into text.

## What you get

You get an MP4 that's ready to post. Your agent says where it is, usually beside your recording. It comes out about as loud as YouTube, Shorts, Reels and TikTok play things, so a quiet phone recording doesn't sound weak beside other videos.

Your recording is never changed, and no video is ever written over another.

## When it isn't what you wanted

Watch the preview, then say what's wrong:

```ask
The music is too loud under the talking, and the title stays up too long. Start on the second sentence.
```

If the whole idea is off, ask for another one. The first stays, so you can compare:

```ask
Keep this one, and make a second version that's faster and has no music.
```

To take back one change, say which: "put that pause back".

> [!TIP]
> Watch with the sound on. Your agent can look at stills and measure sound, but it can't hear the music or feel the pace. That part is yours.

## A real one

This is the whole request behind a trailer we cut from Sintel, a film by the Blender Foundation:

```ask
Cut a 40 second trailer from Sintel for YouTube. Open on the old man and the girl talking by the fire, build through the city and the chase, and finish on the dragon. Keep their own voices, add word-by-word captions, and put a big title at the end.
```

It looked through the film, made a preview, and ended with this:

```reply
The trailer is cut, and a draft is ready to watch in your Sintel video. It runs exactly 40 seconds.

**Captions:** each word appears as it's spoken and lights up amber. They sit in the black bar under the picture, so they never cover a face.

The draft is half size, so it looks softer than the finished video will. Shall I make the full-quality version for YouTube, or is there something you'd like changed first?
```

```ask
Looks great. Make the full-quality version.
```

![The finished trailer, 21 clips long](film:sintel-trailer)

## Where to go next

- [Things you can make](../make/index.md)
- [See each change in the editor](../editor/index.md)
- [Every tool your agent has](../tools/index.md)
