import type { RemixNode } from 'remix/component'

import { mediaUrl } from '../../media.ts'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'
import { versioned } from '../../versioned.ts'
import { cx } from '../public/lib/events.ts'
import { REACH, STOPS } from '../public/lib/story.ts'
import { Story } from '../public/story.tsx'
import { Answer } from './answer.tsx'

interface Beat {
  /** Minutes and seconds since the request. */
  at: string
  title: string
  body: RemixNode
  /** What it shows where the story can't run. */
  picture: string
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
    body: 'All 15 minutes of it. It writes down every word with its time, finds the cuts, and looks at 318 stills.',
    picture: 'wall',
  },
  {
    at: '4:55',
    title: 'It picks its shots',
    body: '21 moments out of 15 minutes, in the order that tells your story.',
    picture: 'picks',
  },
  {
    at: '5:29',
    title: 'It cuts',
    body: 'The 21 clips land on a timeline. The voices are the film’s own, and so is the music. Captions and a title go on top.',
    picture: 'timeline',
  },
  {
    at: '7:04',
    title: 'It checks its own work',
    body: '“Three things to fix: the chase music is too quiet to build, one sky shot is nearly empty, and the sound stops dead on the last frame.”',
    picture: 'fixes',
  },
  {
    at: '8:35',
    title: 'It shows you a draft, and asks',
    body: 'Nothing with titles or graphics becomes the final video until you say yes.',
    picture: 'asks',
  },
]

const FILES = {
  data: versioned('/media/story/story.json'),
  film: versioned('/media/story/film.webp'),
  picks: mediaUrl('picks', 1600, 'avif'),
  wall: { small: mediaUrl('wall', 1600, 'avif'), large: mediaUrl('wall', 2560, 'avif') },
  closer: Array.from({ length: 16 }, (_, i) => versioned(`/media/story/closer-${String(i).padStart(2, '0')}.avif`)),
}

/**
 * One real edit, told by scrolling: public/story.tsx runs its clock and draws
 * what the agent saw and did. Without JavaScript, with reduced motion, on a
 * very low screen, or if its pictures don't arrive, it's a list.
 */
export function Edit() {
  return () => (
    <Section
      id="edit"
      title="One request. Eight and a half minutes. A trailer."
      lede="This is a real edit of Sintel, a 15 minute open movie. Every time, picture and quote in it is what happened."
    >
      <div class="story" data-live="">
        <div class="story-stage" data-sticks="">
          <canvas class="story-picture" aria-hidden="true" />
          <i class="story-heard" data-quiet="" hidden />
          <canvas class="story-clock" aria-hidden="true" />
          <ol class="story-beats">
            {BEATS.map((beat, i) => (
              <li class={cx('story-beat', i === 0 && 'on')}>
                <p class="story-at">{beat.at}</p>
                <h3>{beat.title}</h3>
                <p class="story-body">{beat.body}</p>
                <Picture name={beat.picture} sizes="(min-width: 1400px) 968px, (min-width: 1024px) 68vw, calc(100vw - 2rem)" />
              </li>
            ))}
          </ol>
          <dl class="story-log" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div class="story-step" data-now={i ? undefined : ''}>
                <dt>{i ? '' : '0:00'}</dt>
                <dd>{i ? '' : 'You press send'}</dd>
              </div>
            ))}
          </dl>
          <Answer />
        </div>
        {STOPS.map((beat) => (
          <i class="story-stop" data-stop="still" style={{ '--at': String(beat / REACH) } as Record<string, string>} />
        ))}
        <Story files={FILES} />
      </div>
    </Section>
  )
}
