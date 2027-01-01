/** Which computer someone is on, as their browser tells it. Nothing for a phone. */
export function systemOf(userAgent: string): 'mac' | 'linux' | 'windows' | undefined {
  if (/Android|iPhone|iPad|iPod/.test(userAgent)) return
  if (/Windows/.test(userAgent)) return 'windows'
  if (/Macintosh/.test(userAgent)) return 'mac'
  if (/Linux|X11/.test(userAgent)) return 'linux'
}
