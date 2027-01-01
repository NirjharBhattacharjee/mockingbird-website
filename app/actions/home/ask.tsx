import { filmUrl } from '../../films.ts'
import { Film } from '../../ui/film.tsx'
import { Section } from '../../ui/section.tsx'
import { CopyButton } from '../public/copy-button.tsx'
import { FilmCues } from '../public/film-cues.tsx'

/** Words of a request that came true at one moment of the film, in seconds. */
type Cue = [words: string, from: number, until: number]

interface Ask {
  name: string
  film: string
  /** What was typed, word for word. */
  asked: (string | Cue)[]
  /** From the request to a draft you can watch. */
  took: string
  /** One sentence the agent wrote while it worked. */
  said: string
}

const ASKS: Ask[] = [
  {
    name: 'A trailer',
    film: 'sintel-trailer',
    asked: [
      'Cut a 40 second trailer from Sintel for YouTube. ',
      ['Open on the old man and the girl talking by the fire', 0, 8],
      ', ',
      ['build through the city', 8.3, 15.3],
      ' and ',
      ['the chase', 15.3, 28],
      ', and ',
      ['finish on the dragon', 31.1, 36.6],
      '. Keep their own voices, add word-by-word captions, and ',
      ['put a big title at the end', 36.6, 40],
      '.',
    ],
    took: '8 min 35 s',
    said: 'Good news: the film’s side channels carry its real score and the centre carries the voices, so the trailer can build on Sintel’s own music.',
  },
  {
    name: 'A short',
    film: 'tears-short',
    asked: [
      'Make a 25 second vertical short from the opening scene on the bridge, where ',
      ['they argue about his robot hand', 0, 4],
      '. ',
      ['Keep whoever is talking in frame', 4.8, 17.9],
      ', add punchy word-by-word captions, and ',
      ['end on the best line', 22.1, 25],
      '.',
    ],
    took: '4 min 18 s',
    said: 'The robot hand is hers, not his.',
  },
  {
    name: 'A calm piece',
    film: 'spring-calm',
    asked: [
      'Make a calm 30 second piece from ',
      ['the sunrise over the valley', 0.1, 8],
      ' near the end of Spring. Match the colour from shot to shot, give it a warm film look, and put ',
      ['soft music underneath that builds a little', 8, 22],
      '. No captions.',
    ],
    took: '4 min 6 s',
    said: 'The last valley still looks teal beside the golden shots, and the music is louder than “soft”.',
  },
  {
    name: 'A title',
    film: 'charge-title',
    asked: [
      'Make a 12 second opening title for Charge. Use the robot’s close-ups, put the word CHARGE on screen in ',
      ['big moving type that hits with the cuts', 2, 7.5],
      ', and add a small readout that ',
      ['counts the power up from 0 to 100%', 0.5, 8.5],
      '. Dark, warm, a bit industrial.',
    ],
    took: '9 min 7 s',
    said: 'The old robot by the fire gives me everything: its 2% display, eyes, chest cell, hand and face.',
  },
]

const words = (asked: Ask['asked']) => asked.map((part) => (typeof part === 'string' ? part : part[0])).join('')

export function Ask() {
  return () => (
    <Section
      id="ask"
      title="Ask the way you’d ask an editor"
      lede="There are no commands to learn. These four were typed just like this. Press the underlined words to see what became of them."
    >
      <fieldset class="ask-names">
        <legend class="sr-only">What was asked for</legend>
        {ASKS.map(({ name }, i) => (
          <label>
            <input type="radio" class="sr-only" name="ask" value={String(i)} checked={i === 0} />
            {name}
          </label>
        ))}
      </fieldset>
      {ASKS.map(({ name, film, asked, took, said }) => (
        <article class="ask-one" aria-label={name} data-cues="">
          <div class="ask-words">
            <blockquote>
              {asked.map((part) => {
                if (typeof part === 'string') return part
                let [said, from, until] = part
                return (
                  <a href={`${filmUrl(film, 'h264.mp4')}#t=${from}`} data-cue={from} data-until={until}>
                    {said}
                  </a>
                )
              })}
            </blockquote>
            <CopyButton text={words(asked)} label="Copy this request" />
          </div>
          <div class="ask-got">
            <Film name={film} sizes="(min-width: 1024px) 620px, calc(100vw - 2rem)" />
            <p class="ask-took">
              <strong>{took}</strong> to a draft you can watch
            </p>
            <p class="ask-said">
              The agent wrote: <q>{said}</q>
            </p>
          </div>
          <FilmCues />
        </article>
      ))}
      <p class="ask-more">
        It doesn’t have to be a whole edit. Try <q>Cut the pauses and add captions</q>, <q>Make a 30 second vertical short from the best moment</q>{' '}
        or <q>Add calm background music under the talking</q>.
      </p>
    </Section>
  )
}
