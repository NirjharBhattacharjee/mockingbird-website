// The two parts of scripts/film.ts that are worth testing by themselves.

interface Clip {
  from: number
  to: number
  speed?: number
  transition?: { duration: number }
}

/** Where each clip of a mockingbird project starts in the finished video, in seconds. A transition overlaps the clip before it. */
export function cutsOf({ clips }: { clips: Clip[] }): number[] {
  let end = 0
  return clips.map(({ from, to, speed = 1, transition }) => {
    let start = end - (transition?.duration ?? 0)
    end = start + (to - from) / speed
    return Math.round(start * 100) / 100
  })
}

/** SRT as WebVTT. `atTop` keeps the lines clear of captions drawn into the picture. */
export function toVtt(srt: string, atTop = false): string {
  let cues = srt.replace(/^\uFEFF/, '').replaceAll('\r', '').trim().split(/\n{2,}/)
  return `WEBVTT\n\n${cues
    .map((cue) => {
      let [time, ...words] = cue.split('\n').filter((line, i) => i > 0 || !/^\d+$/.test(line))
      if (!/^[\d:,]+ --> [\d:,]+$/.test(time ?? '') || !words.length) throw new Error(`Not an SRT cue: ${cue}`)
      return `${time!.replaceAll(',', '.')}${atTop ? ' line:5%' : ''}\n${words.join('\n')}`
    })
    .join('\n\n')}\n`
}
