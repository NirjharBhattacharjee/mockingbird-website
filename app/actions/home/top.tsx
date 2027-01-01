import { Picture } from '../../ui/picture.tsx'

const delay = (i: number) => ({ '--i': String(i) }) as Record<string, string>

// The first screen: the bird, the wordmark (both drawn by the pixel field over
// their slots), what this is, and the app itself.
export function Top() {
  return () => (
    <section id="top" data-scene="top" class="section-top relative z-10 pt-28">
      <div class="page flex flex-col items-center text-center">
        <div id="bird-slot" aria-hidden="true" style={{ width: 'calc(var(--px) * 20)', height: 'calc(var(--px) * 26)' }} />
        <div
          id="wordmark-slot"
          class="mt-3 grid max-w-full place-items-center"
          style={{ width: 'calc(var(--wpx) * 82)', height: 'calc(var(--wpx) * 14)' }}
        >
          <p>
            <span class="sr-only">mockingbird</span>
            <span aria-hidden="true" class="no-js-only text-5xl font-extrabold text-sky">
              mockingbird
            </span>
          </p>
        </div>
        <h1 class="rise mt-8 text-[30px] leading-tight font-extrabold tracking-[-0.04em] text-text sm:text-[44px]" style={delay(0)}>
          The video editor you talk to
        </h1>
        <p class="rise mt-4 max-w-[38rem] text-[17px] text-soft sm:text-[19px]" style={delay(1)}>
          Type what you want. Your AI agent cuts, captions, grades and renders it with mockingbird, on your own computer. Free and open source.
        </p>
        <div class="rise mt-7 flex flex-wrap justify-center gap-3" style={delay(2)}>
          <a href="#install" class="btn-primary">
            Install mockingbird
          </a>
          <a href="#edit" class="btn-ghost">
            See a real edit
          </a>
        </div>
      </div>
      <div class="page mt-12">
        <Picture name="editor" eager />
      </div>
    </section>
  )
}
