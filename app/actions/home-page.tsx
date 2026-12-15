import type { Handle, RemixNode } from 'remix/component'

import { ArrowLink, Footer, Nav, Scene, SceneHead, Tabs } from '../ui/layout.tsx'
import { install, links } from '../ui/links.ts'
import { Document } from './document.tsx'
import { CopyButton } from './public/copy-button.tsx'
import { PixelField } from './public/pixel-field.tsx'
import { SectionIndex } from './public/section-index.tsx'
import { Toast } from './public/toast.tsx'
import { TypedText } from './public/typed-text.tsx'

type Vars = Record<string, string>
const delay = (i: number) => ({ '--i': String(i) }) as Vars

// The scenes, in page order. `shape` is what the pixel field draws on each
// scene's stage (see SHAPES in public/lib/shapes.ts).
const SCENES = [
  { id: 'top', label: 'mockingbird', accent: 'var(--sky)' },
  { id: 'about', label: 'What it is', accent: 'var(--mauve)' },
  { id: 'engine', label: 'The engine', accent: 'var(--teal)' },
  { id: 'editor', label: 'The editor', accent: 'var(--lavender)' },
  { id: 'new', label: "What's new", accent: 'var(--peach)' },
  { id: 'ask', label: 'What to ask', accent: 'var(--sky)' },
  { id: 'install', label: 'Install', accent: 'var(--green)' },
  { id: 'local', label: 'Stays local', accent: 'var(--yellow)' },
  { id: 'involved', label: 'Get involved', accent: 'var(--red)' },
  { id: 'fly', label: 'Fly', accent: 'var(--blue)' },
]

const hue = (id: string) => SCENES.find((s) => s.id === id)!.accent

export function HomePage() {
  return () => (
    <Document>
      <Nav home />
      <PixelField birdSrc="/brand/logo.png" />
      <main>
        <Hero />
        <About />
        <Engine />
        <Editor />
        <WhatsNew />
        <Ask />
        <Install />
        <StaysLocal />
        <GetInvolved />
        <Fly />
      </main>
      <Footer />
      <Toast />
      <SectionIndex scenes={SCENES} />
    </Document>
  )
}

// ---------------------------------------------------------------------------

function Hero() {
  return () => (
    <section
      id="top"
      data-scene="top"
      class="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-4 pt-28 pb-36"
    >
      <div class="flex w-full flex-col items-center text-center">
        <div id="bird-slot" aria-hidden="true" style={{ width: 'calc(var(--px) * 20)', height: 'calc(var(--px) * 26)' }} />

        <div
          id="wordmark-slot"
          class="mt-3 grid max-w-full place-items-center"
          style={{ width: 'calc(var(--wpx) * 82)', height: 'calc(var(--wpx) * 14)' }}
        >
          <h1>
            <span class="sr-only">mockingbird</span>
            <span aria-hidden="true" class="no-js-only text-5xl font-extrabold text-sky">
              mockingbird
            </span>
          </h1>
        </div>

        <p class="rise mt-6 bg-crust/70 text-[20px] font-bold text-yellow sm:text-[24px]" style={delay(0)}>
          The video editor for AI agents
        </p>
        <p class="rise mt-3 max-w-[40rem] bg-crust/70 text-[17px] text-soft" style={delay(1)}>
          Hand your agent a recording and get an edited video back.
          <br class="hidden sm:block" /> Free, every feature, and your footage never leaves your computer.
        </p>
        <div class="rise mt-8 flex flex-wrap justify-center gap-3" style={delay(2)}>
          <a href="#install" class="btn-primary">
            <span aria-hidden="true">↓</span> Install mockingbird
          </a>
          <a href="#editor" class="btn-ghost">
            <span aria-hidden="true">▶</span> See the editor
          </a>
        </div>
      </div>
      <p class="rise absolute bottom-24 hidden bg-crust/70 text-[14px] text-overlay md:block" style={delay(4)}>
        Scroll or press <kbd class="kbd">↓</kbd> <span class="nudge" aria-hidden="true">↓</span>
      </p>
    </section>
  )
}

// ---------------------------------------------------------------------------

// A screenshot of the editor or a render, from public/media.
function Shot(handle: Handle<{ src: string; alt: string; caption?: RemixNode; width?: number; height?: number }>) {
  return () => {
    let { src, alt, caption, width = 1600, height = 1000 } = handle.props
    return (
      <figure>
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          class="block h-auto w-full border border-surface0 bg-crust"
        />
        {caption && <figcaption class="mt-3 text-[14px] text-soft">{caption}</figcaption>}
      </figure>
    )
  }
}

// ---------------------------------------------------------------------------

function About() {
  return () => (
    <Scene id="about" shape="bird" hue={hue('about')}>
      <SceneHead
        title={<>Your footage isn't <TypedText phrases={['uploaded.', 'metered.', 'locked in.', 'for sale.']} /></>}
        lede="You give your AI agent a recording. It gives you back an edited video."
      />
      <div class="space-y-4 text-soft">
        <p>
          Your agent decides the edit, and mockingbird does the work on your computer. It transcribes the speech, cuts on
          word boundaries, frames the speaker for a vertical video, adds word-by-word captions, b-roll, music and motion
          graphics, and sets the loudness to what YouTube plays at.
        </p>
        <p>
          It works with Claude Code, Codex, Cursor, Gemini CLI, or any agent that speaks MCP. There's no account, no cloud
          and no usage limit, and nothing is held back for a paid tier.
        </p>
      </div>
      <figure class="mt-7 border-l-[3px] border-mauve pl-5">
        <blockquote class="text-[18px] leading-snug font-bold text-text">
          People already pay for their agent. Charging them again, per minute of video, for running ffmpeg on their own
          machine isn't a technical necessity, it's a business model choice, and this project is the alternative to that
          choice.
        </blockquote>
        <figcaption class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-overlay">
          <span>Nirjhar Bhattacharjee, creator of mockingbird</span>
          <ArrowLink href={links.philosophy}>Read the philosophy</ArrowLink>
        </figcaption>
      </figure>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

function ToolTable(handle: Handle<{ rows: [string, string][] }>) {
  return () => (
    <table class="w-full text-left text-[14px]">
      <tbody>
        {handle.props.rows.map(([name, does]) => (
          <tr class="border-b border-surface0 last:border-0">
            <td class="py-2 pr-4 align-top whitespace-nowrap text-sky">{name}</td>
            <td class="py-2 text-soft">{does}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// The four tabs are the four stages orbiting the bird, in the same order and
// colors (the pipeline shape in public/lib/shapes.ts): picking a tab swings
// its stage to the front, and touching a stage picks its tab.
function Engine() {
  return () => (
    <Scene id="engine" shape="pipeline" hue={hue('engine')}>
      <SceneHead
        title="The engine"
        lede={
          <>
            An MCP server your agent drives. It edits real footage on your computer, from the transcript to the final render.
            Version 1.0.0 came out on 21 November 2026.
          </>
        }
      />
      <Tabs
        name="engine"
        label="Engine tools"
        tabs={[
          {
            label: 'See',
            color: 'var(--teal)',
            body: (
              <ToolTable
                rows={[
                  ['transcribe', 'Speech as text with timestamps, down to each word, with names spelled your way'],
                  ['frames', "Stills from a video, so the agent can see what's on screen"],
                  ['scenes', 'Where the shot changes, like a cut to b-roll or a new slide'],
                  ['audio_stats', "The sound, measured, since the agent can't listen"],
                  ['pauses, measure', "The pauses in the sound, and a finished video's size, length and loudness"],
                ]}
              />
            ),
          },
          {
            label: 'Cut',
            color: 'var(--sky)',
            body: (
              <ToolTable
                rows={[
                  ['edit', 'Keeps the edit in a project file the agent changes step by step'],
                  ['captions', 'Word-by-word captions, timed to the finished cut'],
                  ['render', 'Cuts, frames and joins the clips, adds captions, titles, b-roll, music and sound effects, and sets the loudness'],
                ]}
              />
            ),
          },
          {
            label: 'Draw',
            color: 'var(--mauve)',
            body: (
              <ToolTable
                rows={[
                  ['motion', 'Animated titles and graphics, written as code'],
                  ['music', 'Background music written as code, with no samples to license'],
                  ['look', 'A look board for the video, so you approve the style before the edit'],
                  ['guide', 'A playbook for the job: a short, a long-form video, a product demo, a final review'],
                ]}
              />
            ),
          },
          {
            label: 'Grade',
            color: 'var(--peach)',
            body: (
              <ToolTable
                rows={[
                  ['effects', 'The color and audio effects a clip can take, with their settings'],
                  ['scopes', 'The picture measured, so the agent grades by numbers'],
                ]}
              />
            ),
          },
        ]}
      />
      <div class="mt-7">
        <Shot
          src="/media/engine-render.png"
          width={1280}
          height={720}
          alt="A frame from a video mockingbird rendered: a sunset over hills with the title Coastal trip"
          caption="A frame from a finished render. mockingbird never overwrites a file: the MP4 lands next to the original."
        />
      </div>
      <p class="mt-6 border-l-[3px] border-teal pl-4 text-[14px] text-soft">
        <code class="text-sky">{install.setup}</code> finds Claude Code, Cursor, Codex, Gemini CLI and VS Code, whichever
        you have, and asks before adding mockingbird to each. Any other MCP client takes{' '}
        <code class="text-sky">mockingbird mcp</code> as its command.
      </p>
      <p class="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <ArrowLink href={links.engine}>How the engine works</ArrowLink>
        <ArrowLink href={links.mcp}>Every tool and option</ArrowLink>
      </p>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

function Editor() {
  return () => (
    <Scene id="editor" shape="window" hue={hue('editor')}>
      <SceneHead
        title="The editor"
        lede={
          <>
            A window where you talk to your agent and see what it changed in pictures. It comes out on{' '}
            <strong class="text-text">1 January 2027</strong>, as a desktop app or a page in your browser.
          </>
        }
      />
      <Tabs
        name="editor"
        label="The editor"
        tabs={[
          {
            label: 'Projects',
            color: 'var(--lavender)',
            body: (
              <Shot
                src="/media/editor-overview.png"
                alt="The editor: the list of projects on the left, a conversation with an agent, and the video beside it"
                caption="A project is a folder with its footage, assets and finished videos. A thread is a conversation with an agent about one video, on its own copy of the edit, so two never overwrite each other."
              />
            ),
          },
          {
            label: 'Review',
            color: 'var(--sky)',
            body: (
              <Shot
                src="/media/editor-review.png"
                alt="The Review tab: each version of the video as before and after stills, with a sentence saying what changed"
                caption="Every save is a version. You see each change as stills first, then a sentence. Go back to any version, or keep a thread's version as the video's own."
              />
            ),
          },
          {
            label: 'Timeline',
            color: 'var(--peach)',
            body: (
              <Shot
                src="/media/editor-timeline.png"
                alt="The Timeline tab: the video's clips, texts and captions in rows under the preview"
                caption="Change it by hand when that's quicker: add from the library, trim, split, reorder and delete. Pick a caption, a title or b-roll in the picture and change it there."
              />
            ),
          },
          {
            label: 'Colour',
            color: 'var(--yellow)',
            body: (
              <Shot
                src="/media/editor-colour.png"
                alt="The Colour tab: grade controls beside the clip, with a wipe between the clip as shot and the graded one"
                caption="Grade the clip under the playhead, with a wipe against the clip as shot. Drop in a picture or a video and press Match to take its look."
              />
            ),
          },
          {
            label: 'Agents',
            color: 'var(--green)',
            body: (
              <Shot
                src="/media/editor-agents.png"
                alt="The Agents view: the agent programs on this computer, and a chart of what they used over the last 14 days"
                caption="The agents on your computer, whether each is installed, and what they used on your videos over the last 14 days. mockingbird shows the numbers and limits nothing by them."
              />
            ),
          },
        ]}
      />
      <div class="mt-7 space-y-4 text-[15px] text-soft">
        <p>
          It starts the agents you already have: Claude Code, Codex, Gemini CLI, or any agent that speaks ACP. It ships no
          model, key or account of its own, and it still opens, shows versions and edits by hand with no agent at all.
        </p>
        <p>
          Each project has a library of its footage, pictures, music, fonts and finished videos. The editor listens on
          127.0.0.1 with a token on every request, and never checks for updates.
        </p>
      </div>
      <p class="mt-6">
        <ArrowLink href={links.editor}>Read about the editor</ArrowLink>
      </p>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

// Merged since v1.0.0 (git log v1.0.0..origin/staging in the mockingbird
// repo), in plain words. Update it when a release goes out.
const NEW: [string, string, [number, string][]][] = [
  [
    'Colour',
    'var(--peach)',
    [
      [573, "Match a clip to a reference picture or video, and take its look"],
      [573, 'A full grade: exposure, white balance, lift, gamma and gain, curves, colour wheels, film grain and halation'],
      [548, 'The whole grade bakes into one LUT, so the render, the scopes and the preview show the same picture'],
    ],
  ],
  [
    'Editing',
    'var(--sky)',
    [
      [447, 'Fix a misheard caption word in the project file'],
      [452, 'Put a text anywhere in the picture, with its own size and font'],
      [510, 'More settings for the agent, like how far music ducks under speech and where captions break'],
      [391, 'The editor runs Gemini CLI, OpenCode and other agents over ACP'],
    ],
  ],
  [
    'Faster',
    'var(--green)',
    [
      [503, 'Transcribing decodes only the stretch it needs'],
      [514, 'Loudness and draft proxies run side by side'],
      [508, 'Renders spend less time on pieces already in the cache'],
      [519, 'Errors say which field, the limit, and what to do next'],
    ],
  ],
]

function WhatsNew() {
  return () => (
    <Scene id="new" shape="wheel" hue={hue('new')}>
      <SceneHead
        title="New since v1"
        lede="Merged since v1.0.0 and not in a release yet. Most of it comes with the editor."
      />
      <Tabs
        name="new"
        label="Area"
        tabs={NEW.map(([label, color, items]) => ({
          label,
          color,
          body: (
            <ul class="divide-y divide-surface0">
              {items.map(([n, title]) => (
                <li>
                  <a href={links.issue(n)} class="group flex gap-4 py-2.5 text-[15px]">
                    <span class="w-12 shrink-0 text-overlay group-hover:text-text">#{n}</span>
                    <span class="text-soft group-hover:text-text group-hover:underline">{title}</span>
                  </a>
                </li>
              ))}
            </ul>
          ),
        }))}
      />
      <p class="mt-6">
        <ArrowLink href={links.releases}>Every release</ArrowLink>
      </p>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

function Ask() {
  let prompts = [
    'Cut a 60-second vertical short with captions from ~/Movies/talk.mp4.',
    'Edit ~/Movies/tutorial.mov into a tighter YouTube video. Cut the long pauses and false starts, and write chapters.',
    'Turn this screen recording into a product demo for people who have never used the app.',
    'Grade the interview to match the look of ~/Pictures/reference.jpg.',
    'Put quiet music under it that builds toward the end.',
    'Transcribe ~/Desktop/interview.m4a.',
  ]
  return () => (
    <Scene id="ask" shape="film" hue={hue('ask')}>
      <SceneHead
        title={<>Ask for <TypedText phrases={['a short.', 'a tighter cut.', 'captions.', 'a grade.', 'a demo.']} /></>}
        lede="Talk to your agent the way you'd brief an editor."
      />
      <ul class="space-y-3">
        {prompts.map((prompt) => (
          <li class="border-l-[3px] border-sky bg-crust/60 px-4 py-2.5 text-[15px] text-text">{prompt}</li>
        ))}
      </ul>
      <div class="mt-6 space-y-4 text-[15px] text-soft">
        <p>
          For a short, the agent transcribes the video, picks the best moment, looks at stills to find the speaker, frames
          the shot, makes the captions and renders. You get an MP4 next to the original.
        </p>
        <p>
          Before an edit with graphics or titles, it asks you to pick a vibe and shows you a look board. The edit starts once
          you say yes.
        </p>
      </div>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

function Command(handle: Handle<{ command: string; foot?: RemixNode; prompt?: string; label?: string }>) {
  return () => {
    let { command, foot, prompt = '$ ', label = 'Copy command' } = handle.props
    return (
      <>
        <pre class="overflow-x-auto border border-surface0 bg-crust px-4 py-3 text-[14px] leading-relaxed text-text">
          {command.split('\n').map((line, i) => (
            <>
              {i > 0 && '\n'}
              {prompt && <span class="text-green">{prompt}</span>}
              {line}
            </>
          ))}
        </pre>
        <div class="mt-4 flex flex-wrap items-center gap-3">
          <CopyButton text={command} label={label} />
          {foot && <span class="text-[14px] text-overlay">{foot}</span>}
        </div>
      </>
    )
  }
}

function Install() {
  return () => (
    <Scene id="install" shape="terminal" hue={hue('install')}>
      <SceneHead
        title="Install mockingbird"
        lede="macOS, Linux and Windows. You need about 3 GB free; on Linux, git, curl, ffmpeg and unzip from your package manager."
      />
      <Tabs
        name="install"
        label="Install method"
        tabs={[
          {
            label: 'macOS & Linux',
            body: (
              <>
                <p class="mb-4 text-soft">Run this in a terminal. It also downloads the speech model and the headless Chrome that draws captions and motion graphics.</p>
                <Command command={install.script} foot="Safe to run again. Run it again to update." />
              </>
            ),
          },
          {
            label: 'Windows',
            body: (
              <>
                <p class="mb-4 text-soft">Run this in PowerShell on Windows x64.</p>
                <Command command={install.powershell} prompt="> " foot="Safe to run again. Run it again to update." />
              </>
            ),
          },
          {
            label: 'Homebrew',
            body: (
              <>
                <p class="mb-4 text-soft">On a Mac with Homebrew: install it, then fetch the speech model and Chrome once.</p>
                <Command command={install.brew} label="Copy commands" foot="Update with brew upgrade mockingbird." />
              </>
            ),
          },
          {
            label: 'Ask your agent',
            body: (
              <>
                <p class="mb-4 text-soft">Paste this into your agent. It runs the installer, checks it, and connects mockingbird to itself.</p>
                <Command command={install.agent} prompt="" label="Copy prompt" />
              </>
            ),
          },
          {
            label: 'Plugin',
            body: (
              <>
                <p class="mb-4 text-soft">
                  Every agent gets the editing playbooks through the <code class="text-sky">guide</code> tool. In Claude Code you
                  can also install them as a plugin:
                </p>
                <Command command={install.plugin} prompt="> " label="Copy commands" />
              </>
            ),
          },
        ]}
      />
      <div class="mt-8 border-t border-surface0 pt-6">
        <p class="mb-4 text-soft">Then connect it to your agent:</p>
        <Command command={install.setup} foot="Run mockingbird doctor any time to check the install." />
      </div>
      <p class="mt-6 text-[14px] text-soft">
        The speech model is Whisper large-v3 on Apple Silicon and the smaller small elsewhere, which a CPU keeps up with.
        mockingbird never checks for updates by itself. <ArrowLink href={links.start}>Getting started</ArrowLink>{' '}
        <ArrowLink href={links.manualInstall}>Install by hand</ArrowLink>
      </p>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

function PixelBar(handle: Handle<{ filled: number; total?: number; color: string }>) {
  return () => {
    let { filled, total = 24, color } = handle.props
    return (
      <div aria-hidden="true" class="flex gap-[3px]">
        {Array.from({ length: total }, (_, i) => (
          <i class="block h-3 flex-1" style={{ background: i < filled ? color : 'var(--surface0)' }} />
        ))}
      </div>
    )
  }
}

function StaysLocal() {
  let stats: [string, string, string, number, string][] = [
    ['0 bytes', 'of your footage uploaded', 'Transcribing, cutting, captions, motion, music and colour all run on your computer.', 0, 'var(--teal)'],
    ['127.0.0.1', 'where the work happens', 'Whisper runs as a server on your own machine, and captions and motion graphics are drawn in a headless Chrome there too.', 24, 'var(--sky)'],
    ['$0', 'every feature, forever', 'No credits, no caps, no paid tier. Open source, not open core.', 0, 'var(--peach)'],
  ]
  return () => (
    <Scene id="local" shape="lock" hue={hue('local')}>
      <SceneHead
        title="Small numbers, on purpose"
        lede="The only network calls mockingbird makes are downloads you ask for: models pull, and setup once you say yes."
      />
      <div class="space-y-6">
        {stats.map(([big, small, body, filled, color]) => (
          <div>
            <p class="flex flex-wrap items-baseline gap-x-3">
              <span class="text-[30px] leading-none font-extrabold text-text">{big}</span>
              <span class="text-soft">{small}</span>
            </p>
            <div class="mt-3">
              <PixelBar filled={filled} color={color} />
            </div>
            <p class="mt-2 text-[14px] text-overlay">{body}</p>
          </div>
        ))}
      </div>
      <p class="mt-7 border-l-[3px] border-yellow pl-4 text-[14px] text-soft">
        <strong class="text-text">What a tool returns goes wherever your agent sends it.</strong> If the agent runs on a cloud
        model, that model's provider sees the transcript. A local model keeps it on your computer.
      </p>
      <p class="mt-6">
        <ArrowLink href={links.privacy}>What it touches, and what it never does</ArrowLink>
      </p>
    </Scene>
  )
}

// ---------------------------------------------------------------------------

function GetInvolved() {
  // Nerd Font icons: GitHub, bug, code fork, heart
  let rows: [string, string, string, string, string][] = [
    ['', 'Star on GitHub', 'Follow along, and help other people find it.', 'Open the repo', links.repo],
    ['', 'Report a problem', 'Something not working? Issues are the fastest way to get it fixed.', 'Open an issue', links.newIssue],
    ['', 'Contribute', 'Fix bugs, add features, improve the docs. DCO sign-off, no CLA.', 'Read the guide', links.contributing],
    ['', 'Read the philosophy', 'Why it exists, and what it must never become.', 'Philosophy', links.philosophy],
  ]
  return () => (
    <Scene id="involved" shape="heart" hue={hue('involved')}>
      <SceneHead title="Get involved" lede="mockingbird is built in the open. Here's where to start." />
      <ul class="divide-y divide-surface0 border-y border-surface0">
        {rows.map(([icon, title, body, cta, href]) => (
          <li>
            <a href={href} class="group flex gap-4 py-4">
              <span aria-hidden="true" class="mt-0.5 w-5 shrink-0 text-sky">
                {icon}
              </span>
              <span class="flex-1">
                <span class="block font-extrabold text-text">{title}</span>
                <span class="block text-[14px] text-soft">{body}</span>
              </span>
              <span class="hidden self-center text-[14px] text-sky group-hover:underline sm:block">{cta} →</span>
            </a>
          </li>
        ))}
      </ul>
    </Scene>
  )
}

// The last scene: fly the bird over the road (public/lib/flight.ts). Nothing
// is captured until you take off.
function Fly() {
  return () => (
    <>
      <Scene id="fly" shape="road" hue={hue('fly')}>
        <SceneHead title="Take it for a spin" lede="Fly the bird down the road and catch the notes. There's no score to beat and no way to lose." />
        <p class="mb-6 text-[14px] text-soft">
          Arrow keys or WASD steer, Space flaps, Esc lands. With a mouse the bird follows the cursor; on a phone, drag to steer and
          tap to flap.
        </p>
        <button type="button" data-fly class="btn-primary">
          <span aria-hidden="true">[space]</span> take off
        </button>
      </Scene>
      <div id="fly-hud" hidden class="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        <p class="flex items-center gap-4 border border-surface0 bg-mantle/90 px-3 py-2 text-[13px] backdrop-blur">
          <span>
            notes <output class="text-sky">0</output>
          </span>
          <button type="button" data-land class="chip">
            <span aria-hidden="true" class="text-sky">
              [esc]
            </span>
            land
          </button>
        </p>
      </div>
    </>
  )
}
