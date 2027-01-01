import { get, route } from 'remix/routes'

export const routes = route({
  assets: get('/assets/*path'),
  health: get('/healthz'),
  robots: get('/robots.txt'),
  sitemap: get('/sitemap.xml'),
  home: '/',
  search: get('/search.json'),
  docs: get('/docs(/*path)'),
})
