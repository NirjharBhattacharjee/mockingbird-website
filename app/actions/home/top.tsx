import { MadeFrom } from '../../ui/film.tsx'
import { Picture } from '../../ui/picture.tsx'
import { AppWindow } from './window.tsx'

// The first screen: the bird on the wordmark (the pixel field draws both, over
// their slots), what this is, and the app itself.
export function Top() {
  return () => (
    <section id="top" data-scene="top" class="section-top">
      <div class="page">
        <div class="top-word">
          <div id="bird-slot" aria-hidden="true" />
          <div id="wordmark-slot">
            <p>
              <span class="sr-only">mockingbird</span>
              <span aria-hidden="true" class="no-js-only">
                mockingbird
              </span>
            </p>
          </div>
        </div>
        <div class="top-words">
          <div>
            <h1>The video editor you talk to</h1>
            <p>Say what you want. Your AI agent cuts, captions, grades and renders the video on your own computer. Free and open source.</p>
          </div>
          <div class="top-actions">
            <a href="#install" class="btn-primary">
              Install mockingbird
            </a>
            <a href="#edit" class="btn-ghost">
              See a real edit
            </a>
          </div>
        </div>
      </div>
      <div class="page">
        {/* the request on top, the finished edit under it: the wordmark's pixels
            land in between (public/lib/landing.ts) */}
        <div id="app" class="landing px-corners" data-stop="">
          <AppWindow />
          <div aria-hidden="true">
            <Picture name="hero-ask" narrow="hero-phone-ask" class="landing-before" alt="" eager />
          </div>
        </div>
        <p class="top-caption">
          Everything on that timeline came from the one request in the chat. Press play<span>, or drag through the timeline</span>.
          <MadeFrom id="sintel" />
        </p>
      </div>
    </section>
  )
}
