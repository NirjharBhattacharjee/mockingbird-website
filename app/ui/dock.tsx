import { SECTIONS } from '../actions/home/sections.ts'
import { DockPlayer } from '../actions/public/dock.tsx'
import { timecode } from '../actions/public/lib/clock.ts'
import { Icon } from './film-controls.tsx'

type Vars = Record<string, string>

/**
 * The home page's own timeline, along the bottom of the screen: a clip for each
 * section, as wide as the section is long, and a playhead that follows your
 * scroll. The clips are links, so it's a list of sections to a keyboard or a
 * screen reader. public/dock.tsx runs it, and without JavaScript it isn't there.
 */
export function Dock() {
  return () => (
    <nav class="dock" aria-label="Sections" aria-keyshortcuts="ArrowUp ArrowDown">
      <button type="button" class="dock-play" aria-label="Play the page">
        <Icon name="play" />
        <Icon name="pause" />
      </button>
      <p class="dock-time" aria-hidden="true">
        <b data-dock-now="">{timecode(0)}</b>
        <span>
          {' / '}
          <span data-dock-total="">{timecode(0)}</span>
        </span>
      </p>
      <div class="dock-track">
        {SECTIONS.map(({ id, label, hue }) => (
          <a href={`#${id}`} class="dock-clip" data-name={label} style={{ '--hue': `var(--${hue})` } as Vars}>
            <span>
              <b>{label}</b>
            </span>
          </a>
        ))}
        <i class="dock-head" />
      </div>
      <DockPlayer />
    </nav>
  )
}
