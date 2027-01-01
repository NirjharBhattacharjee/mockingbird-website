import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

export function Hands() {
  return () => (
    <Section
      id="hands"
      title="Then change anything by hand"
      lede="The agent’s edit is an ordinary timeline. Pick a clip and drag its ends to trim it. Split it, move it, or add your own footage. Or ask for the change, and watch it happen."
    >
      <Picture name="clip" caption="A clip picked on the timeline: where it starts and ends, and a handle at each end to trim it." />
    </Section>
  )
}
