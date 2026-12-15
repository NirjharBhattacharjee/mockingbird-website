// One real run of the engine's tools, as an agent made it: a 13-second
// talking clip in, a captioned vertical short out. Every number and output
// line here is copied from what the tools returned on an Apple Silicon Mac,
// cut for length, nothing else changed. The video is public/media/engine-short.mp4.

interface Step {
  tool: string
  took: string
  does: string
  out?: string[]
  img?: { src: string; alt: string; width: number; height: number }
}

const STEPS: Step[] = [
  {
    tool: 'measure',
    took: '87 ms',
    does: 'Checks what came in.',
    out: ['size 1280x720', 'length 13.1s', 'loudness -20.8 LUFS, true peak -6.8 dBTP'],
  },
  {
    tool: 'transcribe',
    took: '5.1 s',
    does: 'Every word with its time, by Whisper large-v3 on the Mac.',
    out: [
      '28 words, 129 a minute',
      '[00:00.04-00:02.00] Here’s how Mockingbird edits a video.',
      '[00:03.72-00:04.36] Um,',
      '[00:04.44-00:04.72] so',
      '[00:05.76-00:09.52] You hand your agent a recording, and …',
      '[00:11.16-00:13.04] Everything runs on your own computer.',
    ],
  },
  {
    tool: 'pauses',
    took: '153 ms',
    does: 'Finds the dead air, since the agent can’t listen, and suggests clips that keep 0.15 s into each pause so no word is clipped.',
    out: [
      '3 pauses, start end length (s):',
      '1.89 3.71 1.82',
      '4.66 5.78 1.12',
      '9.48 11.20 1.72',
      '',
      'clips: [{"from":0,"to":2.04},{"from":3.56,"to":4.81},{"from":5.63,"to":9.63},{"from":11.05,"to":13.08}]',
    ],
  },
  {
    tool: 'frames',
    took: '209 ms',
    does: 'A still every 4 seconds, so the agent can see the shot and pick what to keep in frame.',
    img: {
      src: '/media/engine-frames.jpg',
      alt: 'Four stills from the clip, a sun rising over dark hills',
      width: 1280,
      height: 180,
    },
  },
  {
    tool: 'the agent',
    took: 'decides',
    does: 'Takes three of the four suggested clips. The one it drops, 3.56–4.81, is “Um, so”.',
    out: ['clips: 0–2.04, 5.63–9.63 (zoom 1.15), 11.05–13.08'],
  },
  {
    tool: 'captions',
    took: '6.3 s',
    does: 'Word-by-word captions, timed to the cut, not the source.',
    out: ['00:00:00,040 --> 00:00:01,340', 'Here’s <00:00:00,370>how <00:00:00,560>Mockingbird'],
  },
  {
    tool: 'render',
    took: '4.1 s',
    does: 'Cuts, crops to 9:16 around the focus, draws the captions and sets the loudness.',
    out: ['talk-short.mp4 (00:08.04), sound -20.4 LUFS, brought to -14.0 LUFS, captions drawn on the picture'],
  },
  {
    tool: 'measure',
    took: '77 ms',
    does: 'Checks what came out.',
    out: ['size 1080x1920', 'length 8.0s', 'loudness -14.0 LUFS, true peak -2.0 dBTP'],
  },
]

const RESULT: [string, string, string][] = [
  ['Size', '1280×720', '1080×1920'],
  ['Length', '13.1 s', '8.0 s'],
  ['Loudness', '-20.8 LUFS', '-14.0 LUFS'],
  ['Captions', 'none', 'word by word'],
]

export function EngineRun() {
  return () => (
    <div>
      <p class="text-[13px] font-bold tracking-wide text-overlay uppercase">What happens when you ask</p>
      <p class="mt-3 border-l-[3px] border-sky bg-crust/60 px-4 py-2.5 text-[15px] text-text">
        Make a vertical short with captions from talk.mp4. Lose the ums and the long pauses.
      </p>

      <ol class="mt-5 space-y-4">
        {STEPS.map((step, i) => (
          <li class="grid grid-cols-[auto_1fr] gap-x-3">
            <span aria-hidden="true" class="pt-0.5 text-[13px] text-overlay tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div class="min-w-0">
              <p class="text-[14px]">
                <span class={step.tool === 'the agent' ? 'font-bold text-mauve' : 'font-bold text-sky'}>{step.tool}</span>
                <span class="text-overlay"> · {step.took}</span>
              </p>
              <p class="text-[14px] text-soft">{step.does}</p>
              {step.out && (
                <pre class="mt-2 border border-surface0 bg-crust px-3 py-2 text-[12px] whitespace-pre-wrap break-words leading-relaxed text-soft">
                  {step.out.join('\n')}
                </pre>
              )}
              {step.img && (
                <img
                  {...step.img}
                  loading="lazy"
                  decoding="async"
                  class="mt-2 block h-auto w-full border border-surface0 bg-crust"
                />
              )}
            </div>
          </li>
        ))}
      </ol>

      <div class="mt-7 grid items-start gap-6 sm:grid-cols-[minmax(0,15rem)_1fr]">
        <video
          src="/media/engine-short.mp4"
          poster="/media/engine-short.jpg"
          width="540"
          height="960"
          controls
          playsinline
          preload="none"
          class="block h-auto w-full max-w-[15rem] border border-surface0 bg-crust"
          aria-label="The finished short: 8 seconds, vertical, with word-by-word captions"
        />
        <div>
          <table class="w-full text-left text-[14px]">
            <thead>
              <tr class="border-b border-surface0 text-overlay">
                <th class="py-2 pr-4 font-normal">
                  <span class="sr-only">Measure</span>
                </th>
                <th class="py-2 pr-4 font-normal">In</th>
                <th class="py-2 font-normal">Out</th>
              </tr>
            </thead>
            <tbody>
              {RESULT.map(([what, before, after]) => (
                <tr class="border-b border-surface0 last:border-0">
                  <td class="py-2 pr-4 text-soft">{what}</td>
                  <td class="py-2 pr-4 text-overlay">{before}</td>
                  <td class="py-2 text-green">{after}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p class="mt-4 text-[14px] text-soft">
            Seven tool calls, about 16 seconds of work on the Mac. The short lands next to the original, which is never
            overwritten. This is a real run, with the output cut for length. The player here shows a half-size copy.
          </p>
        </div>
      </div>
    </div>
  )
}
