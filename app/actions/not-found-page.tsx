import { Footer, Nav } from '../ui/layout.tsx'
import { links } from '../ui/links.ts'
import { Document } from './document.tsx'

export function NotFoundPage() {
  return () => (
    <Document title="Page not found | mockingbird" noindex>
      <Nav />
      <main id="main" tabIndex={-1} class="not-found page">
        <div>
          <h1 class="section-title">There’s no page here</h1>
          <p class="section-lede">The address may have changed, or have a letter wrong in it.</p>
          <p class="section-actions">
            <a class="btn-primary" href="/">
              Home
            </a>
            <a class="btn-ghost" href={links.docs}>
              Docs
            </a>
          </p>
        </div>
        <img src="/brand/logo.png" alt="" width="387" height="489" class="pixelated" />
      </main>
      <Footer />
    </Document>
  )
}
