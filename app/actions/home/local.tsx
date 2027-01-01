import { links } from '../../ui/links.ts'
import { Section } from '../../ui/section.tsx'

export function Local() {
  return () => (
    <Section
      id="local"
      title="Your footage stays on your computer"
      lede="Transcribing, cutting, captions, colour, music and the final video are all made where your files already are. Nothing is uploaded, and there’s no account to make."
      actions={
        <a href={links.privacy} class="btn-ghost">
          What it touches, and what it never does
        </a>
      }
    >
      <div class="grid gap-10 md:grid-cols-2">
        <div>
          <h3 class="text-[20px] font-extrabold tracking-tight text-text">What mockingbird downloads</h3>
          <p class="mt-3 text-soft">
            The speech model and a small Chrome that draws captions, once, when you install it. After that it makes no calls out: no analytics,
            and no check for updates.
          </p>
        </div>
        <div>
          <h3 class="text-[20px] font-extrabold tracking-tight text-text">What your agent sees</h3>
          <p class="mt-3 text-soft">
            The words of your video and the stills it asks to look at. If your agent runs in the cloud, they go to the company that runs it. An
            agent with a model on your own computer keeps them there too.
          </p>
        </div>
      </div>
    </Section>
  )
}
