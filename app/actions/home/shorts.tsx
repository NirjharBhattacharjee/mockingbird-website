import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

export function Shorts() {
  return () => (
    <Section
      id="shorts"
      title="A wide film, cut for a phone"
      lede="Ask for a short and the agent finds the moment, keeps whoever is talking in frame, and puts each word on screen as it’s said."
    >
      <Picture name="short" caption="A 25 second short from the opening of Tears of Steel. The draft was ready 4 minutes and 18 seconds after it was asked for." />
    </Section>
  )
}
