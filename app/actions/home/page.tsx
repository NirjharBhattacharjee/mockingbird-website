import { Dock } from '../../ui/dock.tsx'
import { Footer, Nav } from '../../ui/layout.tsx'
import { versioned } from '../../versioned.ts'
import { Document } from '../document.tsx'
import { Pictures } from '../public/pictures.tsx'
import { PixelField } from '../public/pixel-field.tsx'
import { Agents } from './agents.tsx'
import { Ask } from './ask.tsx'
import { Colour } from './colour.tsx'
import { Edit } from './edit.tsx'
import { Flavours } from './flavours.tsx'
import { Fly } from './fly.tsx'
import { Hands } from './hands.tsx'
import { Install } from './install.tsx'
import { Involved } from './involved.tsx'
import { Local } from './local.tsx'
import { Motion } from './motion.tsx'
import { Questions } from './questions.tsx'
import { Shorts } from './shorts.tsx'
import { Today } from './today.tsx'
import { Tools } from './tools.tsx'
import { Top } from './top.tsx'

export function HomePage() {
  return () => (
    <Document>
      <Nav home />
      <PixelField birdSrc={versioned('/brand/logo.webp')} />
      <main id="main" tabIndex={-1}>
        <Top />
        <Edit />
        <Ask />
        <Shorts />
        <Colour />
        <Motion />
        <Hands />
        <Flavours />
        <Today />
        <Agents />
        <Tools />
        <Local />
        <Install />
        <Questions />
        <Involved />
        <Fly />
      </main>
      <Dock />
      <Footer />
      <Pictures />
    </Document>
  )
}
