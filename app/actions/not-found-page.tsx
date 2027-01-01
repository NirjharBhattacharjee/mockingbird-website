import { Footer, Nav } from '../ui/layout.tsx'
import { links } from '../ui/links.ts'
import { Document } from './document.tsx'

export function NotFoundPage() {
  return () => (
    <Document title="Page not found | mockingbird" noindex>
      <Nav />
      <main class="mx-auto max-w-[1200px] px-4 pt-40 pb-40">
        <h1 class="text-[38px] font-extrabold tracking-[-0.035em] text-text">There's no page here</h1>
        <p class="mt-3 text-[17px] text-soft">
          Check the address, or start from the <a class="link" href={links.docs}>user guide</a> or the{' '}
          <a class="link" href="/">home page</a>.
        </p>
      </main>
      <Footer />
    </Document>
  )
}
