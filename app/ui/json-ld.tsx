// What a page says about itself for search engines, as schema.org JSON-LD. Put
// it beside the thing it describes, and say only what the page shows:
//
//   <JsonLd data={faqPage(QUESTIONS)} />
//   <JsonLd data={filmObject('sintel-trailer')} />

import { type Handle, unsafeHTML } from 'remix/component'

import { film, filmUrl } from '../films.ts'
import { SITE_URL, pageUrl } from '../pages.ts'
import { versioned } from '../versioned.ts'
import { posterUrl } from './film.tsx'
import { links } from './links.ts'

type Thing = { '@type': string } & Record<string, unknown>

export function JsonLd(handle: Handle<{ data: Thing | Thing[] }>) {
  return () => {
    let things = [handle.props.data].flat()
    let data = { '@context': 'https://schema.org', ...(things.length === 1 ? things[0] : { '@graph': things }) }
    // "<" is escaped so that no text in here can close the script
    return <script type="application/ld+json" innerHTML={unsafeHTML(JSON.stringify(data).replaceAll('<', '\\u003c'))} />
  }
}

export const website = (): Thing => ({
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'mockingbird',
  alternateName: 'mockingbird video editor',
  url: pageUrl('/'),
  inLanguage: 'en',
})

export const software = (): Thing => ({
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#app`,
  name: 'mockingbird',
  description: 'A free, open source video editor for AI agents. You say what you want, and your agent edits your footage on your own computer.',
  url: pageUrl('/'),
  image: pageUrl(versioned('/share/home.jpg')),
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'macOS, Windows, Linux',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  license: links.license,
  downloadUrl: links.releases,
  sameAs: links.repo,
})

/** Where a page sits in the site: each step's name and path, the page itself last. */
export const breadcrumbs = (steps: { name: string; path: string }[]): Thing => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(path) })),
})

/** The answers may hold simple HTML. Each has to be on the page, word for word. */
export const faqPage = (questions: { question: string; answer: string }[]): Thing => ({
  '@type': 'FAQPage',
  mainEntity: questions.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
})

/** A page that answers a question. Its date is the one the page shows. */
export const article = ({ title, description, path, checked, share }: { title: string; description: string; path: string; checked: string; share: string }): Thing => ({
  '@type': 'Article',
  headline: title,
  description,
  image: pageUrl(versioned(`/share/${share}.jpg`)),
  mainEntityOfPage: pageUrl(path),
  dateModified: `${checked}T00:00:00Z`,
  author: { '@type': 'Organization', name: 'mockingbird', url: pageUrl('/') },
})

export interface VideoFacts {
  name: string
  description: string
  /** Paths on this site. */
  thumbnail: string
  video: string
  /** The day it went on the site, e.g. "2027-01-01". Search engines won't take a video without it. */
  uploaded: string
  seconds: number
}

export const videoObject = ({ name, description, thumbnail, video, uploaded, seconds }: VideoFacts): Thing => ({
  '@type': 'VideoObject',
  name,
  description,
  thumbnailUrl: pageUrl(thumbnail),
  contentUrl: pageUrl(video),
  uploadDate: `${uploaded}T00:00:00Z`,
  duration: `PT${Math.round(seconds)}S`,
})

/** One of the site's own films, called what the page calls it. */
export function filmObject(name: string, caption = film(name).title): Thing {
  let { alt, seconds } = film(name)
  return videoObject({ name: caption, description: alt, thumbnail: posterUrl(name), video: filmUrl(name, 'h264.mp4'), uploaded: '2027-01-01', seconds })
}
