import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

const WAYS: [string, string, string][] = [
  ['Star it', 'so other people find it', links.repo],
  ['Report a problem', 'with what you asked for and what happened', links.newIssue],
  ['Fix something', 'in the code, a page or a tool', links.contributing],
  ['Argue with us', 'about why it exists and what it must never become', links.philosophy],
]

export function Involved() {
  return () => (
    <Section id="involved" title="Built in the open" lede="The code, the problems and the plans are all on GitHub, and nobody is turned away.">
      <ul class="involved">
        {WAYS.map(([title, body, href]) => (
          <li>
            <a href={href}>
              <span class="involved-do">{title}</span> <span>{body}</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
