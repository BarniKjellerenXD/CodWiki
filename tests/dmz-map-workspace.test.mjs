import test from 'node:test'
import assert from 'node:assert/strict'
import catalogue from '../shared/catalogue.json' with { type: 'json' }
import { HAJIN_MAP_WORKSPACE, HAJIN_PAGE, hajinMapLocation } from '../shared/dmz.mjs'
import { resolvePageSeo, sitemapUrls } from '../shared/seo.mjs'

test('the map tab and guide links carry the selected pin, layer and view', () => {
  const query = { pin: 'nurigo-mall', layer: 'police', view: 'threat' }
  assert.deepEqual(hajinMapLocation({ ...query, utm_source: 'other' }, { workspace: true }), {
    path: '/dmz/hajin/map', query, hash: ''
  })
  assert.deepEqual(hajinMapLocation(query), { path: '/dmz/hajin', query, hash: '#map' })
  assert.deepEqual(hajinMapLocation({ pin: ['a', 'b'], layer: null, view: '' }), {
    path: '/dmz/hajin', query: {}, hash: '#map'
  })
})

test('the map-only tab has a useful title but keeps the Hajin guide as the search destination', () => {
  const mapTab = resolvePageSeo(catalogue, HAJIN_MAP_WORKSPACE + '?pin=nurigo-mall')
  assert.equal(mapTab.title, 'Hajin Tac-Map Workspace — CodWiki')
  assert.equal(mapTab.robots, 'noindex, follow')
  const guide = resolvePageSeo(catalogue, HAJIN_PAGE + '?pin=nurigo-mall')
  assert.equal(guide.canonical, 'https://codzmwiki.com/dmz/hajin')
  const sitemap = sitemapUrls(catalogue)
  assert.ok(sitemap.includes(guide.canonical))
  assert.ok(!sitemap.includes('https://codzmwiki.com/dmz/hajin/map'))
})
