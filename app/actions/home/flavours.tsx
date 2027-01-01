import { FlavorButton } from '../public/flavor-button.tsx'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'

export function Flavours() {
  return () => (
    <Section
      id="flavours"
      title={
        <>
          Press <kbd class="kbd align-middle text-[0.6em]">T</kbd>
        </>
      }
      lede="The app comes in four Catppuccin flavours, and so does this page. Every picture of the app on it changes too, because each was taken four times."
      actions={<FlavorButton keys={false} />}
    >
      <Picture name="settings" caption="Themes are in Settings: System, the four flavours, and Classic." />
    </Section>
  )
}
