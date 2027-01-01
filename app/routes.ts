import { get, route } from 'remix/routes'

export const routes = route({
  assets: get('/assets/*path'),
  health: get('/healthz'),
  robots: get('/robots.txt'),
  sitemap: get('/sitemap.xml'),
  home: '/',
  search: get('/search.json'),
  llms: get('/llms.txt'),
  llmsFull: get('/llms-full.txt'),
  docsPlain: get('/docs.md'),
  docs: get('/docs(/*path)'),
  guide: get('/:page'),
  guidePlain: get('/:page.md'),
})
