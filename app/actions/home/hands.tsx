import { Section } from '../../ui/section.tsx'
import { Tracks } from '../../ui/tracks.tsx'

export function Hands() {
  return () => (
    <Section
      id="hands"
      title="Then change anything by hand"
      lede="The agent’s edit is an ordinary timeline, and it’s yours. This is the trailer’s, straight from the app. Press a track to see what’s on it."
    >
      <Tracks />
    </Section>
  )
}
