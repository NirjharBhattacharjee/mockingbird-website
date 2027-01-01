// The editor's own ways to write a time.

/** 0:12 */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** 0:12.4, as under the film */
export function tenths(seconds: number): string {
  let t = Math.round(seconds * 10)
  return `${clock(Math.floor(t / 10))}.${t % 10}`
}

/** 00:00:12:09, as over the timeline: the last part counts frames */
export function timecode(seconds: number, fps = 24): string {
  let frames = Math.floor(seconds * fps + 0.001)
  let s = Math.floor(frames / fps)
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, frames % fps].map((n) => String(n).padStart(2, '0')).join(':')
}
