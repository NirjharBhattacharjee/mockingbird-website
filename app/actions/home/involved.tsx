import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

const WAYS: [string, string, string][] = [
  ['Star it on GitHub', 'It helps other people find it.', links.repo],
  ['Report a problem', 'Tell us what you asked for and what happened.', links.newIssue],
  ['Help build it', 'Fix a bug, add a feature or improve a page.', links.contributing],
  ['Read why it exists', 'And what it must never become.', links.philosophy],
]

export function Involved() {
  return () => (
    <Section id="involved" title="Built in the open" lede="mockingbird is made by the people who use it. Here’s where to start.">
      <ul class="grid gap-x-12 md:grid-cols-2">
        {WAYS.map(([title, body, href]) => (
          <li class="border-t border-surface0">
            <a href={href} class="group block py-5">
              <span class="block text-[20px] font-extrabold tracking-tight text-text group-hover:underline group-hover:underline-offset-4">{title}</span>
              <span class="mt-1 block text-soft">{body}</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
