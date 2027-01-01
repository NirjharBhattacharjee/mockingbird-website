import { outToday, RELEASE, windowSoon } from '../../release.ts'
import { MadeFrom } from '../../ui/film.tsx'
import { links } from '../../ui/links.ts'
import { Picture } from '../../ui/picture.tsx'
import { AppWindow } from './window.tsx'

// The first screen: the bird on the wordmark (the pixel field draws both, over
// their slots), what this is, and the app itself. A phone shows the app right
// after the heading, and the rest under it (top.css).
export function Top() {
  return () => (
    <section id="top" data-scene="top" class="section-top">
      <div class="page top-grid">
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
        <h1>The video editor you talk to</h1>
        <p class="top-say">Say what you want. Your AI agent cuts, captions, grades and renders the video on your own computer. Free and open source.</p>
        <div class="top-get">
          <div class="top-actions">
            <a href="#install" class="btn-primary">
              Install mockingbird
            </a>
            <a href="#edit" class="btn-ghost">
              See a real edit
            </a>
          </div>
          <p>
            <a href={links.release}>Version {RELEASE.version} is out</a>: {outToday} <a href="#today">See it at work</a>
          </p>
        </div>
        {/* the request on top, the finished edit under it: the wordmark's pixels
            land in between (public/lib/landing.ts) */}
        <div id="app" class="landing px-corners" data-stop="">
          <AppWindow />
          <div aria-hidden="true">
            <Picture name="hero-ask" narrow="hero-phone-ask" class="landing-before" alt="" eager />
          </div>
        </div>
        <p class="top-caption">
          {windowSoon && (
            <>
              <strong>{windowSoon}</strong>{' '}
            </>
          )}
          Everything on its timeline came from one request. Press play, or drag through it.
          <MadeFrom id="sintel" />
        </p>
      </div>
    </section>
  )
}
