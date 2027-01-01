// The open movies shown on the site. Each is under a Creative Commons
// Attribution licence, which asks for the credit wherever it's shown.

export interface Credit {
  title: string
  year: number
  by: string
  /** Where the film lives. */
  href: string
  licence: string
  licenceHref: string
}

const CC3 = { licence: 'CC BY 3.0', licenceHref: 'https://creativecommons.org/licenses/by/3.0/' }
const CC4 = { licence: 'CC BY 4.0', licenceHref: 'https://creativecommons.org/licenses/by/4.0/' }

export const CREDITS = {
  sintel: { title: 'Sintel', year: 2010, by: 'Blender Foundation', href: 'https://durian.blender.org', ...CC3 },
  tears: { title: 'Tears of Steel', year: 2012, by: 'Blender Foundation', href: 'https://mango.blender.org', ...CC3 },
  spring: { title: 'Spring', year: 2019, by: 'Blender Studio', href: 'https://studio.blender.org/projects/spring/', ...CC4 },
  charge: { title: 'Charge', year: 2022, by: 'Blender Studio', href: 'https://studio.blender.org/projects/charge/', ...CC4 },
  'wing-it': { title: 'Wing It!', year: 2023, by: 'Blender Studio', href: 'https://studio.blender.org/projects/wing-it/', ...CC4 },
} satisfies Record<string, Credit>

export type CreditId = keyof typeof CREDITS

export const credit = (id: string): Credit | undefined => (CREDITS as Record<string, Credit>)[id]
