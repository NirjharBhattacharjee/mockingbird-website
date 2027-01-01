---
path: /edit-video-with-claude-code
order: 10
title: How to edit video with Claude Code
search: How to edit video with Claude Code, with a real edit
description: What Claude Code can do with your footage, three ways to set it up, and one real edit shown step by step, with its mistakes.
nav: Edit video with Claude Code
share: claude
checked: "2027-01-02"
answer: Claude Code can’t play a video, but it can run programs that open one. With ffmpeg alone it trims, joins and converts. Give it stills, the time of every word and a way to check its own work, and it can cut a whole piece from your footage.
---

![A 40 second trailer, cut by Claude Code from a 15 minute film](film:sintel-trailer)

## What it can see and hear

Claude Code reads text and looks at pictures. It doesn’t watch or listen. So something has to turn your video into things it can work with:

- **Words, with a time for each.** That’s how it finds the good line, and cuts between words instead of through them.
- **Stills.** That’s how it knows who is on screen, what the light is like and where a caption would cover a face.
- **Measurements.** Loudness, silences and changes of shot, as numbers.

![The 318 stills it looked at before the first cut of the trailer above](shot:wall)

This also tells you what it can’t judge. It doesn’t hear that the music is wrong for the scene, or feel that a pause was the best part. Watch every draft yourself, with the sound on.

## Three ways to do it

### With ffmpeg, for one small job

If ffmpeg is on your computer, you need nothing else. Say what you want and ask for a new file:

```ask
Use ffmpeg to cut 0:30 to 0:45 out of talk.mp4. Save it as a new file, and don’t change the original.
```

It will run something like this:

```sh
ffmpeg -ss 30 -to 45 -i talk.mp4 -c:v libx264 -crf 18 -c:a aac clip.mp4
```

If it uses `-c copy` instead, that takes a moment, because the picture isn’t made again. But a copy can only start cleanly at certain frames, so use the slower one when the first frame matters.

This is right for trimming, joining, shrinking and changing formats. It gets hard when the edit depends on what’s in the picture or what somebody says.

### With tools made for footage

These give it the words, the stills and the checks. All three are open source:

- [video-use](https://github.com/browser-use/video-use) is a set of instructions and scripts for your agent. It sends the sound to ElevenLabs to get the words, so it needs a key from them.
- [Kinocut](https://github.com/KyaniteLabs/kinocut) is an MCP server over ffmpeg, with a long list of single operations.
- [mockingbird](/), which made this site, is an MCP server too. It gets the words on your own computer, and keeps the edit as a project you can go back to.

### With code, for titles and graphics

[Remotion](https://github.com/remotion-dev/remotion) and [HyperFrames](https://github.com/heygen-com/hyperframes) turn code into video. They’re good when most of the picture is text, charts or animation. Remotion asks some companies to buy a licence, so read its terms first.

## Set it up with mockingbird

[Install mockingbird](/docs/start/install) with one line in a terminal. It needs about 3 GB, most of it for hearing speech.

<!-- agent: Claude Code -->

Then start Claude Code in the folder with your footage, and ask it whether mockingbird is ready.

<!-- release -->

## A short, made in the terminal

Version 1.0.0 has no window of its own. You type to Claude Code, and the video lands beside yours. We gave it one scene and asked for this:

```ask
Cut a 30-second vertical short with captions from campfire.mp4. Start on a line that makes people want to hear the rest.
```

![A 30 second short, cut by Claude Code in a terminal](film:campfire-short)

It took 4 minutes and 15 seconds. It read what’s said, picked a line that leaves a question open, and found where the shots change, so that faces stay in the frame. Then it measured its own video, found a quarter of a second of black, took that out and made it again.

“Move the captions lower so they don’t cover her mouth” was the only thing we had to add. That took a minute. [Read the whole conversation](/#today).

## A trailer, step by step

This is the one at the top of the page. We made it in the editor that comes with the next release. The times count from when we pressed send.

```ask
Cut a 40 second trailer from Sintel for YouTube. Open on the old man and the girl talking by the fire, build through the city and the chase, and finish on the dragon. Keep their own voices, add word-by-word captions, and put a big title at the end.
```

**14 seconds.** It looks through the film, a still every ten seconds, then closer at the parts it might use.

```call
{ "frames": { "path": "footage/Sintel.2010.1080p.mkv", "every": 10, "from": 0, "to": 390, "sheet": true } }
```

**1 minute 21.** It finds a problem in the material.

```reply
The film's subtitles and the heard word times disagree by up to two seconds. I'll find where each line is actually spoken, and look closely at the shots I might use.
```

**5 minutes 55.** It catches the speech model getting words wrong.

```reply
Automatic captions dropped some words ("I'm", "remember", and "Scales!" entirely) and misheard "kindred". I'm setting the words by hand from the film's own subtitles, timed to the voices.
```

**7 minutes 4.** The first draft is made, and it looks at stills of its own work.

```reply
The cut reads well. Three things to fix: the chase music is too quiet to build, one sky shot is nearly empty, and the sound stops dead on the last frame.
```

**7 minutes 52.** It measures the second draft. The peak is over zero, so it turns the loud part down.

```call
{ "measure": { "path": "videos/Sintel/project-draft-2.mp4" } }
```

```result
size 960x540
length 40.0s
loudness -14.1 LUFS, true peak 0.8 dBTP
```

**8 minutes 35.** The fourth draft is ready for us to watch. We said yes, and the full-size video took another minute.

## How to ask

- **Say what it’s for and how long.** “A 40 second trailer for YouTube” settles the shape, the pace and the size.
- **Say where to start and where to end.** The middle is easier to leave to it.
- **Say what must stay.** Their own voices, the long pause, the joke about the dog.
- **Ask for a small draft first.** Then say what’s wrong, the way you’d tell a person.
- **Read the captions.** Above all the names.

## What it costs, and what it sends

Claude Code needs a plan or a key from Anthropic. The tools on this page don’t change that. Stills are usually what uses it up: a 1280 by 720 picture is about 1,200 tokens by [Anthropic’s own formula](https://platform.claude.com/docs/en/build-with-claude/vision). One sheet with 40 small stills on it costs as much as one picture, so ask for sheets while it’s still looking around.

The words and stills it’s given go to Anthropic, as anything you paste into it does. The video file itself doesn’t have to. [What stays on your computer](/docs/help/privacy) has the rest.

## When to use something else

- You want to drag clips yourself and never type: use an editor with a timeline, such as [Kdenlive](https://kdenlive.org), [Shotcut](https://www.shotcut.org) or [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve).
- You only want the silences out of a recording: [auto-editor](https://github.com/WyattBlue/auto-editor) does that with one command and no agent.
- The footage may not leave the building, not even as stills: you need [an agent with a model that runs on your own computer](/local-ai-video-editor).

## Next

- [Your first edit with mockingbird](/docs/start/first-edit)
- [Make a vertical short from a long video](/docs/make/vertical-short)
- [Cut the pauses out of a talk](/docs/make/cut-pauses)
