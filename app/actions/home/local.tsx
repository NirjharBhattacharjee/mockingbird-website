import { RELEASE } from '../../release.ts'
import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

const JOBS = ['Writes down the words', 'Cuts', 'Captions', 'Grades', 'Makes music', 'Renders the video']

/** Pixel art, one character a cell: the plug on the cable and the socket it goes in. */
const PLUG = ['.........', '..xxxxx..', '.xxxxxxpp', 'xxxxxxx..', 'xxxxxxx..', '.xxxxxxpp', '..xxxxx..', '.........']
const SOCKET = ['.........', '..xxxxx..', '..oooxxx.', '..xxxxxxx', '..xxxxxxx', '..oooxxx.', '..xxxxx..', '.........']

const pixels = (rows: string[], className: string) => (
  <svg class={className} viewBox={`0 0 ${rows[0].length} ${rows.length}`} shape-rendering="crispEdges">
    {rows.flatMap((row, y) => [...row].map((cell, x) => cell !== '.' && <rect x={x} y={y} width="1" height="1" class={`plug-${cell}`} />))}
  </svg>
)

// Pull the plug. The switch is a checkbox and home/local.css does the rest, so
// it works without JavaScript. Every claim is from the engine's
// docs/SECURITY_PRIVACY.md.
export function Local() {
  return () => (
    <Section
      id="local"
      title="Your footage stays on your computer"
      lede="mockingbird never uploads it. If your agent runs in the cloud, it does see the words and some stills, because that’s how it decides. Pull the plug and see what stops."
      actions={
        <label class="plug-switch">
          <input type="checkbox" role="switch" />
          <span aria-hidden="true" class="plug-track" />
          Turn off the internet
        </label>
      }
    >
      <div class="plug-scene">
        <div>
          <h3 class="plug-place">On your computer</h3>
          <ul class="plug-jobs">
            {JOBS.map((job) => (
              <li>{job}</li>
            ))}
            <li>Runs your agent, if its model is here too</li>
          </ul>
        </div>

        <div class="plug-cable" aria-hidden="true">
          <span class="plug-wire" />
          {pixels(PLUG, 'plug-end')}
          {pixels(SOCKET, 'plug-socket')}
          <span class="plug-wire" />
        </div>

        <div class="plug-cloud">
          <h3 class="plug-place">On the internet</h3>
          <p class="plug-agent">Your agent, if its model is in the cloud</p>
          <p class="plug-when-on">It’s sent the words of your video, the stills it looks at and the names of files.</p>
          <p class="plug-when-off">It stops. Nothing else does.</p>
        </div>
      </div>

      {!RELEASE.editor && (
        <div class="local-fix">
          <h3>Two things to fix in {RELEASE.version}</h3>
          <div>
            <p>
              On a Mac or Linux, the part that finds speech and people tells Microsoft an id for your computer, what kind of computer it is, and how its
              models ran. And if mockingbird crashes, Bun, the program it runs on, sends its makers a report. We found no footage, sound or words of
              yours in either.
            </p>
            <p>
              The next release turns both off, though on Windows a crash can still be reported.{' '}
              <a href={`${links.privacy}#what-version-100-sends`} class="link">
                Turn them off now
              </a>
            </p>
          </div>
        </div>
      )}
      <p class="mt-8">
        <a href={links.privacy} class="link">
          Everything it reads, keeps and sends
        </a>
      </p>
    </Section>
  )
}
