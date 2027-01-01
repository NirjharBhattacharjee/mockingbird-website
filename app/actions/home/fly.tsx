import { section } from './sections.ts'

type Vars = Record<string, string>

// The last section: fly the bird over the road (public/lib/flight.ts). Its
// stage is the whole screen, and nothing is captured until you take off. The
// horizon is 40% of the way down, and the words keep to the sky above it.
export function Fly() {
  let { hue, world, shape } = section('fly')
  return () => (
    <>
      <section id="fly" data-scene="fly" data-world={world} data-shape={shape} class="section-fly" style={{ '--hue': `var(--${hue})` } as Vars}>
        <div data-stage aria-hidden="true" class="fly-stage" />
        {/* in the sky, over the horizon, so the road stays clear */}
        <div class="fly-words page">
          <h2 class="section-title">Take it for a spin</h2>
          <p class="section-lede">Catch the notes. There’s no way to lose.</p>
          <div class="fly-start">
            <button type="button" data-fly class="btn-primary">
              Take off
            </button>
            <p class="fly-keys">Arrow keys or the mouse steer, Space flaps, Esc lands.</p>
            <p class="fly-touch">Drag to steer, tap to flap.</p>
          </div>
        </div>
      </section>
      <div id="fly-hud" hidden class="fixed inset-x-0 top-28 z-50 flex justify-center px-4">
        <p class="flex items-center gap-4 border border-surface0 bg-mantle/90 px-3 py-2 text-[0.8125rem] backdrop-blur">
          <span>
            Notes <output class="text-sky">0</output>
          </span>
          <button type="button" data-land class="chip">
            <span aria-hidden="true" class="fly-esc text-sky">
              [esc]
            </span>
            Land
          </button>
        </p>
      </div>
    </>
  )
}
