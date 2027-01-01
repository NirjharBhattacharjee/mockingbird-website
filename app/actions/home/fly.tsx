import { section } from './sections.ts'

type Vars = Record<string, string>

// The last section: fly the bird over the road (public/lib/flight.ts). Its
// stage is the whole screen, and nothing is captured until you take off.
export function Fly() {
  let { hue, shape } = section('fly')
  return () => (
    <>
      <section id="fly" data-scene="fly" data-shape={shape} class="relative z-10" style={{ '--hue': `var(--${hue})` } as Vars}>
        <div data-stage aria-hidden="true" class="sticky top-0 h-[100svh]" />
        <div class="relative -mt-[62svh] flex justify-center px-4 pb-[24svh]">
          <div class="panel w-full max-w-[40rem]">
            <h2 class="section-title">Take it for a spin</h2>
            <p class="section-lede">Fly the bird down the road and catch the notes. There’s no score to beat and no way to lose.</p>
            <p class="mt-4 text-[14px] text-soft">
              The arrow keys or WASD steer, Space flaps and Esc lands. With a mouse the bird follows the pointer. On a phone, drag to steer and tap
              to flap.
            </p>
            <button type="button" data-fly class="btn-primary mt-7">
              Take off
            </button>
          </div>
        </div>
      </section>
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
