import { Section } from '../../ui/section.tsx'

const GROUPS: [string, [string, string][]][] = [
  ['Watch and listen', [['transcribe', 'speech to words, each with its time'], ['frames', 'stills from any moment'], ['scenes', 'where the picture cuts'], ['pauses', 'the quiet parts'], ['audio_stats', 'the sound, measured'], ['measure', 'size, length and loudness']]],
  ['Cut', [['edit', 'the timeline itself'], ['render', 'the finished video'], ['sync', 'line up cameras by their sound'], ['track', 'follow a face, a plate or a logo'], ['export', 'finish it in Resolve, Final Cut or Premiere']]],
  ['Words', [['captions', 'each word as it’s said'], ['dictionary_add', 'teach it how a name is spelled'], ['dictionary_list', 'the names it knows']]],
  ['Colour', [['color_read', 'every shot, seen and measured'], ['color_grade', 'grade a whole video'], ['color_match', 'take the look of a reference'], ['color_lut', 'bring in and save LUTs'], ['color_notes', 'what you liked last time'], ['scopes', 'the picture, measured']]],
  ['Sound, motion and looks', [['music', 'a score, written as code'], ['motion', 'titles and graphics from code'], ['effects', 'every effect a clip can take'], ['look', 'a style board to say yes to'], ['guide', 'how to edit each kind of video'], ['status', 'is everything ready?']]],
  ['Screen recordings', [['screen_frames', 'full-size stills of a screen'], ['screen_changes', 'when the screen changes'], ['screen_privacy', 'addresses and names to hide'], ['screen_watch', 'the whole recording on one sheet'], ['screen_render', 'zooms, spotlights and blurs'], ['screen_normalize', 'a steady frame rate']]],
]

export function Tools() {
  return () => (
    <Section
      id="tools"
      title="32 tools, and your agent knows them all"
      lede="You never have to name one. Ask for a video, and the agent picks what it needs. This is what it has to work with."
    >
      <div class="grid gap-x-12 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {GROUPS.map(([group, tools]) => (
          <section>
            <h3 class="text-[20px] font-extrabold tracking-tight text-text">{group}</h3>
            <dl class="mt-4 grid gap-2 text-[15px]">
              {tools.map(([name, does]) => (
                <div class="flex flex-wrap gap-x-3">
                  <dt class="font-bold text-teal">{name}</dt>
                  <dd class="text-soft">{does}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Section>
  )
}
