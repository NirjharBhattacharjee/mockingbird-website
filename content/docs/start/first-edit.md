---
title: Edit your first video with an agent
description: What to say to your agent to edit a video, what it does, how long it takes, and what to do when you don't like the result.
group: start
order: 20
nav: First edit
also: get started, getting started, tutorial for beginners, how it works, example, permission, do you want to proceed, don't ask again
---

You ask for an edit the way you'd ask a person who edits for you. Your agent decides the cut, and mockingbird does the work on your computer.

You need [an agent](claude-code.md) and [mockingbird](install.md) for this.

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

## Say yes to its questions

Claude Code asks before it uses a tool for the first time. It looks like this:

```text
Do you want to proceed?
❯ 1. Yes
  2. Yes, and don't ask again for mockingbird — Scenes commands in /Users/you/Movies
  3. No
```

Press 2, and it won't ask about that tool again in this folder. Each tool asks once, so your first edit has a handful of these and the next one hardly any.

It may also want to run a command of its own, and it shows you which. If you're not sure what one does, press 3 and ask it to explain. Other agents ask in their own way.

## Watch it work

This is a real edit, in Claude Code with version 1.0.0. In the folder was one scene from Sintel, a film by the Blender Foundation.

```ask
Cut a 30-second vertical short with captions from campfire.mp4. Start on a line that makes people want to hear the rest.
```

Your agent says what it's doing as it goes:

```reply
I'm cutting a Sintel dialogue short that opens on "This blade has a dark past." Next I'm finding the shot changes and who's where, so the vertical crop keeps faces in frame.
```

Most edits go the same way:

1. It turns the speech into text, with a time for every word.
2. It takes stills from the video to see who is on screen and where.
3. It builds the cut, then adds captions, titles and music if you asked for them.
4. It makes the video, often a small, quick preview first, and checks it.
5. It tells you what it did, and what you should look at.

If there are titles or graphics, you're asked to say yes to them before the full video is made.

This one was done after 4 minutes and 15 seconds. Near the end it found a flash of black in its own video, took it out and made the video again. Then it told us what it couldn't judge:

```reply
**Listen once.** I can't hear it. Automatic word timing was unreliable on this audio, so I timed the captions by hand from the pauses and transcripts, and some highlights may run slightly early or late.
```

## Say what to change

Watch the video, then say what's wrong. We wrote this:

```ask
Move the captions lower so they don't cover her mouth.
```

A minute later there was a new video beside the first:

![The short, with the captions where we wanted them](film:campfire-short)

You can go on like that for as long as you like.

- **Something's too loud or too long:** "The music is too loud under the talking, and the title stays up too long."
- **The whole idea is off:** "Keep this one, and make a second version that's faster and has no music."
- **One change was a mistake:** "Put that pause back."

> [!TIP]
> Watch with the sound on. Your agent can look at stills and measure sound, but it can't hear the music or feel the pace. That part is yours.

## How long it takes

The videos on this site took 4 to 9 minutes each, from the request to something to watch, on a Mac with an Apple chip. A long talk adds to that: 27 minutes of it took four and a half minutes to turn into text.

## What you get

You get an MP4 that's ready to post. Your agent says where it is, usually beside your recording. It comes out about as loud as YouTube, Shorts, Reels and TikTok play things, so a quiet phone recording doesn't sound weak beside other videos.

Your recording is never changed, and no video is ever written over another.

## Where to go next

- [Things you can make](../make/index.md)
- [See each change in the editor](../editor/index.md)
- [Every tool your agent has](../tools/index.md)
