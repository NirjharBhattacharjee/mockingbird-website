import type { RemixNode } from 'remix/component'

import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

const QUESTIONS: [string, RemixNode][] = [
  ['Is it really free?', 'Yes, all of it. There’s no paid version, no limit and no account, and the code is open under the MIT licence. You only need an agent, and you can use the one you already have.'],
  ['Do I need to know how to code?', 'No. You write what you want in your own words. Installing it is one line in a terminal.'],
  ['Which computers does it run on?', 'Macs, Windows x64 and Linux. A Mac with Apple silicon uses a larger speech model, because it can run it quickly.'],
  ['Does my footage get uploaded?', <>No. Your agent sees the words and the stills it asks for, and the video files never leave your computer. <a href={links.privacy} class="link">What it touches</a></>],
  ['Can I finish the edit somewhere else?', 'Yes. It can save the timeline for DaVinci Resolve, Final Cut Pro and Premiere.'],
]

export function Questions() {
  return () => (
    <Section id="questions" title="Questions people ask">
      <div class="max-w-[52rem] divide-y divide-surface0 border-y border-surface0">
        {QUESTIONS.map(([question, answer]) => (
          <details class="group py-5">
            <summary class="cursor-pointer text-[18px] font-bold text-text">{question}</summary>
            <p class="mt-3 max-w-[62ch] text-soft">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
