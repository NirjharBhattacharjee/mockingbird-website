import type { RemixNode } from 'remix/component'

import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

interface Beat {
  /** Minutes and seconds since the request. */
  at: string
  title: string
  body: RemixNode
  picture?: string
}

// What happened when this was really asked for, in order. The times and the
// quotes are from that conversation.
const BEATS: Beat[] = [
  {
    at: '0:00',
    title: 'You ask',
    body: '“Cut a 40 second trailer from Sintel for YouTube. Open on the old man and the girl talking by the fire, build through the city and the chase, and finish on the dragon. Keep their own voices, add word-by-word captions, and put a big title at the end.”',
    picture: 'ask',
  },
  {
    at: '0:12',
    title: 'It watches the film',
    body: 'All 15 minutes of it. It writes down every word with its time, finds the cuts, and looks at stills to choose its shots.',
  },
  {
    at: '5:29',
    title: 'It cuts',
    body: '21 clips land on the timeline, with the voices, the film’s own score, captions and a title.',
  },
  {
    at: '7:04',
    title: 'It checks its own work',
    body: '“The cut reads well. Three things to fix: the chase music is too quiet to build, one sky shot is nearly empty, and the sound stops dead on the last frame.”',
  },
  {
    at: '8:35',
    title: 'It shows you a draft, and asks',
    body: 'Nothing with titles or graphics becomes the final video until you say yes.',
    picture: 'asks',
  },
]

export function Edit() {
  return () => (
    <Section
      id="edit"
      title="One request. Eight and a half minutes. A trailer."
      lede="This is a real edit of Sintel, a 15 minute open movie. Every screen and every quote comes from it."
    >
      <ol class="grid gap-16">
        {BEATS.map((beat) => (
          <li class="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
            <div>
              <p class="font-bold text-sky">{beat.at}</p>
              <h3 class="mt-1 text-[24px] leading-tight font-extrabold tracking-tight text-text">{beat.title}</h3>
              <p class="mt-3 text-soft">{beat.body}</p>
            </div>
            {beat.picture && <Picture name={beat.picture} sizes="(min-width: 1024px) 60vw, calc(100vw - 2rem)" />}
          </li>
        ))}
      </ol>
    </Section>
  )
}
