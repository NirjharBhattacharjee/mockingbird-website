import * as assert from 'remix/assert'
import { renderToString } from 'remix/component/server'
import { describe, it } from 'remix/test'

import { SITE_URL, sitePages } from '../pages.ts'
import { router } from '../router.ts'
import { JsonLd, faqPage, videoObject } from './json-ld.tsx'

/** What Google needs of each type before it will use it (developers.google.com/search/docs). */
const NEEDS: Record<string, string[]> = {
  WebSite: ['name', 'url'],
  SoftwareApplication: ['name', 'offers'],
  Offer: ['price', 'priceCurrency'],
  BreadcrumbList: ['itemListElement'],
  ListItem: ['position', 'name', 'item'],
  FAQPage: ['mainEntity'],
  Question: ['name', 'acceptedAnswer'],
  Answer: ['text'],
  VideoObject: ['name', 'thumbnailUrl', 'uploadDate'],
  Article: ['headline', 'image', 'dateModified', 'author'],
  Organization: ['name', 'url'],
}

/** Every thing in a page's JSON-LD, with the ones inside it, each checked for what it needs. */
function things(html: string): Record<string, unknown>[] {
  let found: Record<string, unknown>[] = []
  let walk = (value: unknown) => {
    if (typeof value !== 'object' || !value) return
    let thing = value as Record<string, unknown>
    if (thing['@type']) {
      let needs = NEEDS[String(thing['@type'])]
      assert.ok(needs, `${thing['@type']} isn't a type this test knows`)
      for (let key of needs) assert.ok(thing[key], `${thing['@type']} needs ${key}`)
      found.push(thing)
    }
    Object.values(thing).forEach(walk)
  }
  for (let [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data = JSON.parse(json)
    assert.equal(data['@context'], 'https://schema.org')
    walk(data)
  }
  return found
}
const page = async (path: string) => (await router.fetch(new URL(path, 'http://localhost'))).text()
const types = (found: Record<string, unknown>[]) => found.map((thing) => thing['@type'])

describe('structured data', () => {
  it('says on the home page that mockingbird is a free app', async () => {
    let found = things(await page('/'))
    assert.deepEqual(types(found).slice(0, 3), ['WebSite', 'SoftwareApplication', 'Offer'])
    assert.equal(found[2].price, '0')
    // nothing we can't show: nobody has rated it here
    assert.equal(found[1].aggregateRating, undefined)
  })

  it('gives search engines the same questions and answers as the page', async () => {
    let html = await page('/')
    let questions = things(html).filter((thing) => thing['@type'] === 'Question')
    let asked = [...html.slice(html.indexOf('class="questions"'), html.indexOf('id="involved"')).matchAll(/<summary>([^<]+)</g)].map(([, question]) => question)
    assert.ok(asked.length > 0)
    assert.deepEqual(questions.map(({ name }) => name), asked)
    for (let { name, acceptedAnswer } of questions) {
      assert.ok(html.includes(`<summary>${name}</summary>`), `${name} isn't on the page`)
      let answer = String((acceptedAnswer as { text: string }).text)
      assert.ok(html.includes(answer.replaceAll(`href="${SITE_URL}/`, 'href="/')), `the answer to ${name} isn't on the page`)
    }
  })

  it('says where each docs page sits, ending at its own address', async () => {
    for (let path of sitePages().filter((path) => path !== '/')) {
      let steps = things(await page(path)).filter((thing) => thing['@type'] === 'ListItem')
      assert.equal(steps.at(-1)?.item, SITE_URL + path)
      assert.deepEqual(steps.map((step) => step.position), steps.map((_, i) => i + 1))
    }
  })

  it('tells of every film that can be played on a docs page or a guide', async () => {
    let told = 0
    for (let path of sitePages().filter((path) => path !== '/')) {
      let html = await page(path)
      let films = [...html.matchAll(/<figure[^>]* data-film="([^"]+)"/g)].map(([, name]) => name)
      let videos = things(html).filter((thing) => thing['@type'] === 'VideoObject')
      assert.deepEqual(videos.map(({ contentUrl }) => String(contentUrl).match(/films\/(.+)\.h264/)?.[1]), films, path)
      told += films.length
    }
    assert.ok(told >= 8)
  })

  it('says nothing on a page that is not there', async () => {
    assert.deepEqual(things(await page('/nope')), [])
  })

  it('writes questions and videos that hold any text', async () => {
    let html = await renderToString(
      <JsonLd
        data={[
          faqPage([{ question: 'Is it "free"?', answer: 'Yes </script><b>& always</b>' }]),
          videoObject({ name: 'Trailer', description: 'A trailer', thumbnail: '/a.jpg', video: '/a.mp4', uploaded: '2027-01-01', seconds: 40 }),
        ]}
      />,
    )
    let found = things(html)
    assert.deepEqual(types(found), ['FAQPage', 'Question', 'Answer', 'VideoObject'])
    assert.equal(found[2].text, 'Yes </script><b>& always</b>')
    assert.equal(found[3].duration, 'PT40S')
  })
})
