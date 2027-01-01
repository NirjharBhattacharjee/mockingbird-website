---
path: /local-ai-video-editor
order: 50
title: Can AI edit video without uploading it?
search: Local AI video editor, and what really stays with you
description: Which steps of an AI edit run on your own computer and which go out, shown one by one, with a test where we blocked the internet.
nav: A local AI video editor
share: local
checked: "2027-01-01"
answer: Yes. Hearing the words, cutting, drawing captions and making the video can all happen on your own computer. The part that usually doesn’t is the AI that decides what to cut. Unless its model runs on your computer too, it reads your words and sees your stills somewhere else.
---

## Step by step, what goes where

This is an edit with mockingbird and an agent in the cloud, such as Claude Code:

| Step | Where it happens | What leaves your computer |
|---|---|---|
| Getting the words and their times | Your computer | Nothing of your video |
| Finding silences, shots and faces | Your computer | Nothing of your video |
| Taking stills to look at | Your computer | Nothing yet |
| Deciding what to keep | Where the agent’s model runs | The words, stills and measurements it asked for, and what you wrote |
| Cutting, captions, titles and music | Your computer | Nothing of your video |
| Making the finished video | Your computer | Nothing of your video |

So the video file stays, and so does its sound. But words and stills can say as much as the video does. If nobody else may know what’s in it, the fourth row is the one that matters.

![Stills like these, each with its time, are what an agent sees of your video](shot:docs-frames)

## We blocked the internet and tried

We stopped mockingbird from reaching anything outside the computer, and checked that the block worked. Then we gave it a minute of talk from Sintel and sent its tools by hand, with no agent.

- It got the words.
- It found 32 pauses.
- It kept two parts, joined them and set the loudness, with captions as a subtitle track.
- It measured the finished file.

```result
size 962x410
length 10.3s
loudness -15.0 LUFS, true peak -0.9 dBTP
```

The speech model was on the computer already. You need the internet once, to download that and the other parts: about 3 GB. We used a build made after version 1.0.0.

## What version 1.0.0 tells others

None of your video, but not nothing. On a Mac or Linux, a part made by Microsoft reports your computer’s model, system and memory, among other things. And if mockingbird crashes, the program it runs on sends its makers a report.

The next release turns both off, except that on Windows the crash report can still happen. You can turn them off today with two lines, and [the privacy page has them](/docs/help/privacy#what-version-100-sends).

## Keep the deciding at home too

For that, the agent’s model has to run on your computer. OpenCode can use one through [Ollama](https://opencode.ai/docs/providers/), and mockingbird [connects to OpenCode](/docs/start/connect#opencode) like to any other agent.

Pick a model that can use tools, and one that can look at pictures if you can. It needs a computer with a lot of memory. We haven’t made a whole edit this way yet, so we can’t tell you how good the result is.

Check the agent as well as the model. Some send reports about how they’re used, or ask a model online for small things such as a title.

## “Local” can mean less than you think

These are all open about it, if you read far enough. This is what their own pages said on 1 January 2027:

- [OpenEdit](https://www.veed.io/tools/openedit) makes the video on your computer, and sends the sound to VEED to get the words.
- [video-use](https://github.com/browser-use/video-use) cuts on your computer, and sends the sound to ElevenLabs to get the words.
- [AI-Youtube-Shorts-Generator](https://github.com/Anil-matcha/AI-Youtube-Shorts-Generator) has a local mode, which still asks OpenAI or Gemini to pick the best parts.
- [Kdenlive](https://docs.kdenlive.org/en/effects_and_filters/speech_to_text.html) turns speech into text on your computer. You choose the cuts, so nothing has to go out.
- [auto-editor](https://github.com/WyattBlue/auto-editor) cuts by loudness on your computer, with no language model at all.

## Ask this of any editor

- **Where does the sound go to become text?** This is the step that most often goes out.
- **Which model decides, and where does it run?**
- **Does it work with the Wi-Fi off?** After the downloads, try it. A cloud agent will stop, but the editing tools shouldn’t.
- **What does it send about you?** Look for “telemetry” on its privacy page.
- **What does it keep?** mockingbird keeps transcripts and pieces of drafts in a folder on your computer, and they aren’t encrypted.

![An email address on a made-up form, covered before the recording goes anywhere](shot:doc-screen-masked)

## When the cloud is the better choice

Your computer is old, you want to work on one project with other people, or the video will be public tomorrow anyway. Then a service can be less trouble, and that’s a fine reason to use one.

## Next

- [Open source AI video editors, compared](/open-source-ai-video-editor)
- [Everything mockingbird reads, keeps and sends](/docs/help/privacy)
- [Edit video with Codex, Cursor, Gemini CLI or OpenCode](/edit-video-with-codex-cursor-gemini-opencode)
