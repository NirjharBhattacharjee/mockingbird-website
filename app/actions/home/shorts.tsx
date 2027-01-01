import { film } from '../../films.ts'
import { Film, Poster, frame, sources } from '../../ui/film.tsx'
import { Section } from '../../ui/section.tsx'
import { STILL, windowStyle } from '../public/lib/framing.ts'
import { ShortWindow } from '../public/short-window.tsx'

const WIDE = film('tears-wide')

export function Shorts() {
  return () => (
    <Section
      id="shorts"
      title="A wide film, cut for a phone"
      lede="Ask for a short, and the agent keeps whoever is talking in frame. The lit window is what it kept."
    >
      <div class="short-pair">
        <div class="short-wide">
          <div class="film-frame picture-frame px-corners" style={frame('tears-wide')}>
            <Poster name="tears-wide-poster" sizes="(min-width: 1400px) 1050px, (min-width: 768px) 74vw, 100vw" />
            {/* the wide film only follows the short, and the short says what happens */}
            <video data-wide="" muted loop playsInline preload="none" width={WIDE.width} height={WIDE.height} aria-hidden="true" tabIndex={-1}>
              {sources('tears-wide')}
            </video>
            <i class="short-window" style={windowStyle(STILL)} />
          </div>
        </div>
        <p class="short-captions">
          Captions come three words at a time, with the one being said <mark>lit</mark>. If a word was heard wrong, tell the agent how it’s spelled.
        </p>
        <Film name="tears-short" sizes="250px" caption="The short, 4 minutes and 18 seconds after it was asked for" />
        <ShortWindow />
      </div>
    </Section>
  )
}
