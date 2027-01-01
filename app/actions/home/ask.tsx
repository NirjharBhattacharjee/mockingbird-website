import { Section } from '../../ui/section.tsx'

// Each was really asked, and this is what came back.
const ASKS: [string, string][] = [
  [
    'Make a 25 second vertical short from the opening scene on the bridge, where they argue about his robot hand. Keep whoever is talking in frame, add punchy word-by-word captions, and end on the best line.',
    'A short, framed on whoever is talking. The draft took 4 minutes and 18 seconds.',
  ],
  [
    'Make a calm 30 second piece from the sunrise over the valley near the end of Spring. Match the colour from shot to shot, give it a warm film look, and put soft music underneath that builds a little. No captions.',
    'Eight shots that dissolve into each other, graded to match, over music it wrote for the piece.',
  ],
  [
    'Make a 12 second opening title for Charge. Use the robot’s close-ups, put the word CHARGE on screen in big moving type that hits with the cuts, and add a small readout that counts the power up from 0 to 100%. Dark, warm, a bit industrial.',
    'A title where each letter lands on its own cut, with its own score.',
  ],
  [
    'Suggest three titles for this trailer, and a one line description for YouTube.',
    'Asked in a side chat, so the edit carried on. It took 13 seconds.',
  ],
]

export function Ask() {
  return () => (
    <Section
      id="ask"
      title="Ask the way you’d ask an editor"
      lede="There are no commands to learn. Say what the video is for, what to keep and how it should feel. These were all really asked."
    >
      <ul class="grid gap-10 lg:grid-cols-2">
        {ASKS.map(([asked, got]) => (
          <li>
            <blockquote class="border-l-[3px] border-sky pl-5 text-[18px] leading-relaxed text-text">{asked}</blockquote>
            <p class="mt-4 pl-5 text-[15px] text-soft">{got}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
