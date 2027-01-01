import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

export function Motion() {
  return () => (
    <Section
      id="motion"
      title="Titles and graphics, made from code"
      lede="Your agent writes a small web page, and mockingbird draws it into the video frame by frame. So a title can be anything you can describe, and you can ask for it again in another size or colour."
    >
      <Picture name="charge" caption="An opening title for Charge. Each letter lands on its own cut, and the word sits behind the robot’s head." />
    </Section>
  )
}
