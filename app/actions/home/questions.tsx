import { unsafeHTML } from 'remix/component'

import { pageUrl } from '../../pages.ts'
import { RELEASE } from '../../release.ts'
import { JsonLd, faqPage } from '../../ui/json-ld.tsx'
import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

const link = (href: string, words: string) => `<a href="${href}">${words}</a>`

// What's on the page and what search engines are told both come from this list.
// An answer is HTML.
const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: 'Is it really free?',
    answer: `Yes, all of it, for you and for a company of any size. There’s no paid version, no limit and no account, and the code is open under the MIT licence. ${link(links.philosophy, 'Why it’s free')}`,
  },
  {
    question: 'What else do I need?',
    answer: `An AI agent, such as Claude Code, Codex, Cursor or Gemini CLI. mockingbird has no AI model of its own, so what the agent costs is between you and its maker. ${link(links.start, 'What to install')}`,
  },
  {
    question: 'Do I need to know how to code?',
    answer: `No. You install it with one line in a terminal, and then you ask for an edit in your own words. ${link(links.firstEdit, 'Your first edit')}`,
  },
  {
    question: 'Which computers does it run on?',
    answer:
      'Macs, Linux, and Windows on an x64 processor, with about 3 GB of free space. A Mac with Apple silicon gets a larger speech model, which spells names better.',
  },
  {
    question: 'Does my footage get uploaded?',
    answer: `Not by mockingbird. Your agent gets the words and stills it asks for, and if it runs in the cloud, it can send those to the company behind it. ${link(links.privacy, 'What stays on your computer')}`,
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
    question: 'Can I finish the edit in another editor?',
    answer:
      'It saves the cut as FCPXML and OpenTimelineIO, which are made for that. The clips, sounds and plain titles come along, and colour, graphics and captions have to be done again there. We haven’t been able to try it in Final Cut Pro or DaVinci Resolve ourselves yet.',
  },
]

// For search engines, which read this away from the page, a link needs its full address.
const forSearch = QUESTIONS.map(({ question, answer }) => ({ question, answer: answer.replace(/href="(\/[^"]*)"/g, (_, path) => `href="${pageUrl(path)}"`) }))

export function Questions() {
  return () => (
    <Section id="questions" title="What people ask first">
      <JsonLd data={faqPage(forSearch)} />
      <div class="questions">
        {QUESTIONS.map(({ question, answer }, i) => (
          // one name, so opening one closes the last
          <details name="questions" open={i === 0}>
            <summary>{question}</summary>
            <p innerHTML={unsafeHTML(answer)} />
          </details>
        ))}
      </div>
    </Section>
  )
}
