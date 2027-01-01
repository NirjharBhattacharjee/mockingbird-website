import type { RemixNode } from 'remix/component'

import { RELEASE } from '../../release.ts'
import { Film } from '../../ui/film.tsx'
import { Section } from '../../ui/section.tsx'
import { clock } from '../public/lib/clock.ts'
import { Replay } from '../public/replay.tsx'

interface Answer {
  /** When it came, in seconds after the request. */
  at: number
  /** What the terminal says was done before it, and mockingbird's tools in there by name. */
  did?: string
  tools?: string
  words: RemixNode
}
interface Turn {
  asked: string
  answers: Answer[]
  /** What Claude Code calls waiting, and what it says at the end. */
  doing: string
  done: string
}

// A whole conversation with Claude Code and mockingbird 1.0.0 on 2 January 2027,
// word for word. The second turn leaves out two lines about what it ran.
const TURNS: Turn[] = [
  {
    asked: 'Cut a 30-second vertical short with captions from campfire.mp4. Start on a line that makes people want to hear the rest.',
    doing: 'Gitifying…',
    done: 'Baked for 4m 15s',
    answers: [
      {
        at: 37,
        did: 'Read 1 file, called mockingbird 5 times, ran 2 shell commands',
        tools: 'guide, transcribe, frames, scenes, pauses',
        words: (
          <p>
            I'm cutting a Sintel dialogue short that opens on "This blade has a dark past." Next I'm finding the shot changes and who's where, so the
            vertical crop keeps faces in frame.
          </p>
        ),
      },
      {
        at: 101,
        did: 'Read 2 files, called mockingbird 8 times, ran 3 shell commands',
        tools: 'scenes, transcribe, audio_stats',
        words: <p>Building the cut now: picking the crop position for each shot, and covering a stretch of black screen under one of the lines.</p>,
      },
      {
        at: 206,
        did: 'Read 3 files, listed 1 directory, called mockingbird 4 times, ran 5 shell commands',
        tools: 'render, measure, transcribe, guide',
        words: <p>The render is done. One quarter-second of black is left at 26.3 s, so I'm fixing that and re-rendering.</p>,
      },
      {
        at: 255,
        did: 'Read 1 file, called mockingbird 2 times, ran 2 shell commands',
        tools: 'render, measure',
        words: (
          <>
            <p>
              I cut the short: <code>/Users/Shared/Movies/campfire-short-2.mp4</code>. It's 30.1 s, 1080x1920, with word-by-word captions highlighted in
              yellow, at -14.4 LUFS.
            </p>
            <p>
              <strong>Opening line:</strong> "This blade has a dark past." It's spoken almost from the first frame and raises a question right away.
            </p>
            <p>
              <strong>The arc:</strong> the blade, the warning to the traveller, "What brings you to the land of the Gatekeepers?", the search for
              someone dear, the dragon. It ends on "I've been alone for as long as I can remember."
            </p>
            <p>
              <strong>Changes to the footage</strong>
            </p>
            <ul>
              <li>I cut the opening title and snow scene and the long pauses, and reframed each shot for vertical.</li>
              <li>The source goes to black under "A dangerous quest for a lone hunter", so I held a close-up of the girl over that line.</li>
            </ul>
            <p>
              <strong>Check before posting</strong>
            </p>
            <ul>
              <li>
                <strong>Listen once.</strong> I can't hear it. Automatic word timing was unreliable on this audio, so I timed the captions by hand from
                the pauses and transcripts, and some highlights may run slightly early or late.
              </li>
              <li>
                <strong>Close-ups:</strong> the vertical crop is very tight on the girl's face, and the captions sit over her mouth in places. The old
                man's wide shots are also quite dark on a phone.
              </li>
              <li>
                <strong>Credit:</strong> this is <em>Sintel</em>. If you post it, include "© Blender Foundation | sintel.org" (Creative Commons
                Attribution).
              </li>
            </ul>
            <p>
              I kept the film's original colour and added no music or titles. <code>campfire-short-1.mp4</code> is the earlier render with a brief black
              flash, so you can delete it.
            </p>
          </>
        ),
      },
    ],
  },
  {
    asked: 'Move the captions lower so they don’t cover her mouth.',
    doing: 'Doing…',
    done: 'Cooked for 1m 1s',
    answers: [
      { at: 9, words: <p>Checking where her mouth actually falls in those close-ups before I move anything.</p> },
      { at: 20, words: <p>Her mouth reaches about 85% of the way down in the close-ups, so I'm moving the captions to 88% to clear it.</p> },
      {
        at: 61,
        words: (
          <>
            <p>
              I moved the captions lower, and her mouth is now clear in the close-ups I checked. The new file is{' '}
              <code>/Users/Shared/Movies/campfire-short-3.mp4</code>. Only the caption height changed.
            </p>
            <p>
              <strong>One catch:</strong> the captions now sit at 88% of the way down, in the area where Shorts, Reels and TikTok put the title, username
              and buttons. They may partly cover your captions, so preview it in the app before publishing. It had to go that low because her mouth reaches
              about 85% in the tightest close-up.
            </p>
            <p>
              If the app covers them, I can keep the captions higher for the rest of the video and move them above her face, over her forehead, only during
              the close-ups. That would take an extra compositing pass.
            </p>
          </>
        ),
      },
    ],
  },
]

/** What's in the folder, and when each file came: the turn, and the seconds into it. */
const FILES: { name: string; note: string; came?: [turn: number, at: number] }[] = [
  { name: 'campfire.mp4', note: 'Your film. It’s never changed.' },
  { name: 'campfire-short-1.mp4', note: 'Had a flash of black, so it made another.', came: [0, 186] },
  { name: 'campfire-short-2.mp4', note: 'Captions over her mouth.', came: [0, 245] },
  { name: 'campfire-short-3.mp4', note: 'The one you see here.', came: [1, 50] },
]

// What someone has today, before the editor: a terminal. All of it is on the
// page; public/replay.tsx plays it back, each answer when it came.
export function Today() {
  return () => (
    <Section
      id="today"
      title={RELEASE.editor ? 'It works without the window too' : 'What you can use today'}
      lede={
        RELEASE.editor
          ? 'You can also type to your agent in its own terminal. The video lands beside your own, and nothing else is different.'
          : `Version ${RELEASE.version} has no window of its own yet. You type to your agent in a terminal, and the finished video lands beside your own. This is a real one, from start to finish.`
      }
    >
      <div class="today" data-replay="">
        <div class="today-left">
          <figure class="term px-corners">
            <div class="term-top">
              <span>Claude Code</span>
              <button type="button" data-replay-button="">
                Play it again
              </button>
            </div>
            <div class="term-screen" data-replay-screen="" tabIndex={0} role="region" aria-label="What was typed, and what came back">
              {TURNS.map(({ asked, answers, doing, done }) => (
                <div class="term-turn" data-turn="" data-took={answers.at(-1)!.at}>
                  <p class="term-you" data-asked="">
                    <span class="sr-only">You type: </span>
                    <span data-typed="">{asked}</span>
                  </p>
                  {answers.map(({ at, did, tools, words }) => (
                    <div class="term-answer" data-at={at}>
                      {did && (
                        <p class="term-did">
                          {did}
                          <span>{tools}</span>
                        </p>
                      )}
                      <div class="term-says">{words}</div>
                    </div>
                  ))}
                  <p class="term-done" data-done="">
                    {done}
                  </p>
                  <p class="term-doing" data-doing={doing} aria-hidden="true" />
                </div>
              ))}
            </div>
          </figure>
          <div class="today-files">
            <p>In the folder</p>
            <ul>
              {FILES.map(({ name, note, came }) => (
                <li data-came={came?.join(' ')}>
                  <code>{name}</code> <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Film name="campfire-short" sizes="320px" caption="The short, after that change" />
        <Replay />
      </div>
      <p class="today-after">
        The first short took {clock(TURNS[0].answers.at(-1)!.at)} minutes, and the change another {clock(TURNS[1].answers.at(-1)!.at)}. The replay is
        about sixteen times as fast.
      </p>
    </Section>
  )
}
