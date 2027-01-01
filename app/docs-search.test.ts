import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { find } from './actions/public/find.ts'
import { searchEntries } from './docs-search.ts'

// What people type, and the page that should come first. When one is wrong,
// add the word to that page's own `also:` line before you touch the search.
const TYPED = [
  ['subtitles', 'make/captions'],
  ['srt', 'make/captions'],
  ['silence', 'make/cut-pauses'],
  ['ums', 'make/cut-pauses'],
  ['how to remove silence', 'make/cut-pauses'],
  ['make it shorter', 'make/cut-pauses'],
  ['tiktok', 'make/vertical-short'],
  ['reels', 'make/vertical-short'],
  ['youtube shorts', 'make/vertical-short'],
  ['vertical', 'make/vertical-short'],
  ['9:16', 'make/vertical-short'],
  ['podcast', 'make/vertical-short'],
  ['make a short', 'make/vertical-short'],
  ['music copyright', 'make/background-music'],
  ['dull', 'make/one-look'],
  ['footage looks flat', 'make/one-look#if-it-looks-dull-flat-or-too-dark'],
  ['washed out', 'make/one-look'],
  ['too dark', 'make/one-look'],
  ['make it warmer', 'make/one-look#if-the-shots-dont-match'],
  ['title', 'make/moving-title'],
  ['speed up', 'make/screen-demo'],
  ['loud', 'tools/audio_stats'],
  ['too quiet', 'tools/audio_stats'],
  ['background noise', 'tools/audio_stats'],
  ['mute', 'tools/edit'],
  ['crop', 'tools/edit'],
  ['transition', 'tools/edit'],
  ['add a logo', 'tools/edit'],
  ['blur', 'tools/effects'],
  ['green screen', 'tools/effects'],
  ['slow motion', 'tools/effects'],
  ['blur face', 'tools/track'],
  ['zoom', 'tools/screen_render'],
  ['premiere', 'tools/export'],
  ['davinci', 'tools/export'],
  ['final cut', 'tools/export'],
  ['capcut', 'tools/export'],
  ['4k', 'tools/render'],
  ['blurry', 'tools/render'],
  ['hindi', 'tools/transcribe'],
  ['accent', 'tools/transcribe'],
  ['wrong word', 'tools/dictionary_add'],
  ['misspelled name', 'tools/dictionary_add'],
  ['multicam', 'tools/sync'],
  ['two cameras', 'tools/sync'],
  ['lut', 'tools/color_lut'],
  ['black and white', 'tools/color_grade'],
  ['gpu', 'start/requirements'],
  ['ram', 'start/requirements'],
  ['disk space', 'start/requirements'],
  ['offline', 'start/requirements'],
  ['windows', 'start/requirements'],
  ['mac intel', 'start/requirements'],
  ['how do i install', 'start/install'],
  ['uninstall', 'start/install#remove-it'],
  ['update', 'start/install#update-it'],
  ['claude', 'start/claude-code'],
  ['get claude code', 'start/claude-code'],
  ['connect claude code', 'start/connect'],
  ['claude desktop', 'start/connect'],
  ['cursor', 'start/connect#cursor'],
  ['price', 'philosophy'],
  ['how much does it cost', 'start/requirements#what-it-costs'],
  ['free', 'philosophy'],
  ['watermark', 'philosophy'],
  ['commercial', 'philosophy'],
  ['privacy', 'help/privacy'],
  ['telemetry', 'help/privacy'],
  ['antivirus', 'help/troubleshooting'],
  ['not responding', 'help/troubleshooting'],
  ['undo', 'editor/timeline'],
  ['delete a clip', 'editor/timeline'],
  ['keyboard shortcuts', 'editor/keys'],
  ['dark mode', 'editor/agents-and-settings'],
  ['zsh: command not found: mockingbird', 'help/troubleshooting#command-not-found-mockingbird'],
  ['whisper model not found', 'help/troubleshooting#whisper-model-not-found'],
  ['no speech found', 'help/troubleshooting#no-speech-found'],
  ['whisper-server not ready', 'help/troubleshooting#whisper-server-not-ready'],
  ['Windows protected your PC', 'help/troubleshooting#windows-protected-your-pc'],
  ['Apple could not verify “mockingbird”', 'help/troubleshooting#apple-could-not-verify-mockingbird'],
  ['ffmpeg is built without drawtext', 'help/troubleshooting#-is-built-without-'],
  ['error: clone failed', 'help/troubleshooting#error--failed'],
  ['settings.json isn’t plain JSON', 'help/troubleshooting#-isnt-plain-json-so-it-was-left-alone'],
]

describe('what people type in search', () => {
  it('puts the right page first', async () => {
    let entries = await searchEntries()
    let wrong = TYPED.flatMap(([typed, want]) => {
      let first = find(entries, typed)[0]?.href.replace('/docs/', '')
      return first === want ? [] : [`"${typed}" finds ${first}, not ${want}`]
    })
    assert.deepEqual(wrong, [], wrong.join('; '))
  })
})
