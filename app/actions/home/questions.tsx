import { unsafeHTML } from 'remix/component'

import { pageUrl } from '../../pages.ts'
import { RELEASE } from '../../release.ts'
import { JsonLd, faqPage } from '../../ui/json-ld.tsx'
import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

const link = (href: string, words: string) => `<a href="${href}">${words}</a>`

// What's on the page and what search engines are told both come from this list.
// An answer is HTML. What the page has said already (which agent, what stays on
// your computer, which computers) isn't asked again.
const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: 'Is it really free?',
    answer: `Yes, all of it, for you and for a company of any size. There’s no paid version, no limit and no account, and the code is open under the MIT licence. ${link(links.philosophy, 'Why it’s free')}`,
  },
  {
    question: 'Do I need to know how to code?',
    answer: `No. Installing it is a few short commands to copy and paste, and then you ask for an edit in your own words. ${link(links.firstEdit, 'Your first edit')}`,
  },
  {
    question: 'Can it ruin my original files?',
    answer: 'It reads them where they are and doesn’t change or move them. Each video it makes is a new file, and it never writes over an old one.',
  },
  {
    question: 'How long does an edit take?',
    answer: `On a Mac with Apple silicon, a 40 second trailer cut from a 15 minute film had its draft ready in 8 minutes and 35 seconds. A 25 second short took 4 minutes and 18 seconds. ${link('/#edit', 'See how the trailer was made')}`,
  },
  {
    question: 'What if I don’t like the edit?',
    answer: `Say what’s wrong, and your agent changes it. It shows you a small, quick draft first, so you can do that as often as you like. ${
      RELEASE.editor ? 'You can also change it by hand in the editor.' : 'With the next release you can also change it by hand, in the editor.'
    }`,
  },
  {
    question: 'Can I finish the edit in Premiere, Final Cut or DaVinci Resolve?',
    answer: `It saves the cut as a timeline made for that: FCPXML for Final Cut Pro and DaVinci Resolve, OpenTimelineIO for Premiere. Clips and sounds come along, and plain titles do too, though Premiere gets those as markers. Zooms, crops, colour, graphics and captions have to be done again there. We haven’t been able to try the files in those editors yet, so start with a short one. CapCut doesn’t open projects from other editors, so give it the finished video. ${link('/docs/tools/export', 'What comes along')}`,
  },
]

const HALF = Math.ceil(QUESTIONS.length / 2)

// For search engines, which read this away from the page, a link needs its full address.
const forSearch = QUESTIONS.map(({ question, answer }) => ({ question, answer: answer.replace(/href="(\/[^"]*)"/g, (_, path) => `href="${pageUrl(path)}"`) }))

export function Questions() {
  return () => (
    <Section id="questions" title="What people ask">
      <JsonLd data={faqPage(forSearch)} />
      <div class="questions">
        {/* two lists side by side, so opening an answer moves only what's under it */}
        {[QUESTIONS.slice(0, HALF), QUESTIONS.slice(HALF)].map((half, side) => (
          <div>
            {half.map(({ question, answer }, i) => (
              // one name, so opening one closes the last
              <details name="questions" open={side + i === 0}>
                <summary>{question}</summary>
                <p innerHTML={unsafeHTML(answer)} />
              </details>
            ))}
          </div>
        ))}
      </div>
    </Section>
  )
}
