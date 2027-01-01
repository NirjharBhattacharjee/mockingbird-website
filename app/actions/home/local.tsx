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
      lede="mockingbird never uploads it, and there’s no account to make. Pull the plug and see what stops."
    >
      <div class="plug">
        <label class="plug-switch">
          <input type="checkbox" role="switch" />
          <span aria-hidden="true" class="plug-track" />
          Turn off the internet
        </label>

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
      </div>

      <div class="local-facts">
        <div>
          <h3>What it downloads</h3>
          <p>
            A speech model (1.1 GB on a Mac with Apple silicon, 0.2 GB on others) and a small Chrome that draws captions and graphics. On a Mac or
            Windows also ffmpeg, if you don’t have it. That’s once, when you install it. It never checks for updates.
          </p>
        </div>
        <div>
          <h3>What your agent sees</h3>
          <p>
            What it asks for: words, stills, measurements, file names. An agent in the cloud sends them to the company that runs it. With a model on
            your own computer, they stay there.
          </p>
        </div>
        {!RELEASE.editor && (
          <div>
            <h3>One thing to fix in {RELEASE.version}</h3>
            <p>
              On a Mac or Linux, a part made by Microsoft tells Microsoft your computer’s model and system, and how its speech detector ran. No footage,
              sound or words. The next release turns it off. <a href={links.issue(1027)} class="link">How to turn it off now</a>
            </p>
          </div>
        )}
      </div>
      <p class="mt-8">
        <a href={links.privacy} class="link">
          Everything it reads, keeps and sends
        </a>
      </p>
    </Section>
  )
}
