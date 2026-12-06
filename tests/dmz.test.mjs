import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { dmzStations, dmzDock, dmzPages, dmzOrders, dmzOrderChapters, dmzBriefingSections, hajinPois, normalizeDmzOrders, readDmzOrders, orderComplete, orderProgress } from '../shared/dmz.mjs'
import { dmzOperatorRoster } from '../shared/dmz-operators.mjs'
import { resolvePageSeo } from '../shared/seo.mjs'

const catalogue = JSON.parse(fs.readFileSync(new URL('../shared/catalogue.json', import.meta.url)))
const search = JSON.parse(fs.readFileSync(new URL('../app/data/searchIndex.json', import.meta.url)))
const briefing = fs.readFileSync(new URL('../app/pages/dmz/briefing.vue', import.meta.url), 'utf8')

test('live stations open real DMZ pages or briefing sections; locked stations explain why', () => {
  const paths = new Set(dmzPages.map(page => page.path))
  for (const station of dmzStations) {
    assert.ok(station.icon && station.desc && station.facts.length, station.id)
    if (station.locked) {
      assert.equal(station.route, undefined, station.id)
      assert.ok(station.lockNote, station.id)
      continue
    }
    const [path, hash] = station.route.split('#')
    assert.ok(paths.has(path), station.route)
    if (hash) assert.ok(dmzBriefingSections.some(section => section.id === hash) && briefing.includes(`id="${hash}"`), station.route)
  }
  assert.equal(new Set(dmzStations.map(station => station.id)).size, dmzStations.length)
  assert.equal(dmzDock.filter(id => id === null).length, 1)
  for (const id of dmzDock.filter(Boolean)) assert.ok(dmzStations.some(station => station.id === id), id)
})

test('every briefing section in the contents list exists on the page', () => {
  for (const section of dmzBriefingSections) assert.match(briefing, new RegExp(`id="${section.id}"`), section.id)
})

test('DMZ pages are indexable with their own titles', () => {
  for (const page of dmzPages) {
    assert.ok(fs.existsSync(new URL(`../app/pages${page.path}.vue`, import.meta.url)), page.path)
    const meta = resolvePageSeo(catalogue, page.path)
    assert.equal(meta.indexable, true, page.path)
    assert.equal(meta.title, page.title)
    assert.match(meta.title + meta.description, /DMZ|Hajin/)
  }
})

test('saved Orders keep known tasks, clamp counters and survive bad data', () => {
  const state = normalizeDmzOrders({ counts: { 'run-over-enemies': 12, 'radio-towers': -3, 'steal-vehicle': 1.5, unknown: 4 }, collapsed: { 'eye-in-the-sky': true, ghost: true } })
  assert.equal(state.counts['run-over-enemies'], 7)
  assert.equal(state.counts['radio-towers'], 0)
  assert.equal(state.counts['steal-vehicle'], 0)
  assert.equal('unknown' in state.counts, false)
  assert.deepEqual(state.collapsed, { 'eye-in-the-sky': true })
  assert.deepEqual(readDmzOrders('not json'), normalizeDmzOrders({}))
  assert.deepEqual(readDmzOrders(JSON.stringify({ version: 2, counts: { 'steal-vehicle': 1 } })), normalizeDmzOrders({}))
  assert.equal(readDmzOrders(JSON.stringify({ version: 1, counts: { 'steal-vehicle': 1 } })).counts['steal-vehicle'], 1)
})

test('an Order completes only when every counter reaches its target', () => {
  const order = dmzOrders.find(order => order.id === 'watch-for-bumps')
  const counts = { 'steal-vehicle': 1, 'refuel-repair': 1, 'run-over-enemies': 6 }
  assert.equal(orderComplete(order, counts), false)
  assert.equal(orderComplete(order, { ...counts, 'run-over-enemies': 7 }), true)
  assert.deepEqual(orderProgress({ ...counts, 'run-over-enemies': 7 }), { done: 3, total: dmzOrders.flatMap(order => order.tasks).length })
  assert.equal(new Set(dmzOrders.flatMap(order => order.tasks.map(task => task.id))).size, dmzOrders.flatMap(order => order.tasks).length)
})

test('every Orders page has three Orders and its reward', () => {
  const chapters = dmzOrderChapters()
  assert.equal(chapters.filter(chapter => chapter.map === 'hajin').length, 24)
  assert.equal(chapters.filter(chapter => chapter.map === 'x01').length, 5)
  assert.equal(new Set(dmzOrders.map(order => order.id)).size, 87)
  for (const chapter of chapters) {
    assert.equal(chapter.orders.length, 3, chapter.title)
    assert.match(chapter.reward || '', /^\$20,000/, chapter.title)
  }
  const runs = dmzOrders.filter((order, index) => order.chapter !== dmzOrders[index - 1]?.chapter)
  assert.equal(runs.length, chapters.length, 'a page\'s Orders are not listed together')
  assert.ok(dmzStations.find(station => station.id === 'orders').facts.some(fact => fact.includes(`${dmzOrders.length} Orders`)))
})

test('expanded Orders preserve legacy progress and distinguish repeated names', () => {
  const hajin = dmzOrders.filter(order => order.map === 'hajin')
  const x01 = dmzOrders.filter(order => order.map === 'x01')
  const saved = readDmzOrders(JSON.stringify({ version: 1, counts: { 'run-over-enemies': 5, 'track-medkit-recipe': 1 }, collapsed: { healer: true } }))
  assert.equal(saved.counts['run-over-enemies'], 5)
  assert.equal(saved.counts['track-medkit-recipe'], 1)
  assert.equal(saved.collapsed.healer, true)
  assert.equal(orderProgress(saved.counts, hajin).done, 1)
  assert.equal(orderProgress(saved.counts, x01).done, 0)
  assert.deepEqual(dmzOrders.filter(order => order.name === 'Healer').map(order => order.id), ['healer', 'healer-page-10'])
  assert.deepEqual(dmzOrders.filter(order => order.name === 'The Vault').map(order => order.map), ['hajin', 'x01'])
  assert.match(x01.find(order => order.id === 'x01-source-code').tasks[0].text, /all 3.*exfil in the same match/)
})

test('the Operator roster includes base DMZ unlocks and published season entries', () => {
  assert.equal(new Set(dmzOperatorRoster.map(row => row.name)).size, dmzOperatorRoster.length)
  assert.deepEqual(dmzOperatorRoster.filter(row => row.access === 'DMZ').map(row => [row.name, row.unlock]), [
    ['Reece', 'Reach DMZ level 4'], ['Coffey', 'Reach DMZ level 9'], ['Simone', 'Reach DMZ level 15'], ['Hector', 'Reach DMZ level 19'],
  ])
  assert.match(dmzOperatorRoster.find(row => row.name === 'Ju Kwon').unlock, /Prestige Master level 1,000/)
  assert.match(dmzOperatorRoster.find(row => row.name === 'XERO').unlock, /BlackCell/)
  assert.match(dmzOperatorRoster.find(row => row.name === 'Klaus').unlock, /Premium Track/)
  assert.match(dmzOperatorRoster.find(row => row.name === 'Gunther').unlock, /^Announced/)
})

test('search reaches DMZ pages, briefing sections, Hajin POIs and Orders with a DMZ label', () => {
  const dmz = search.filter(entry => entry.route.startsWith('/dmz'))
  for (const page of dmzPages) assert.ok(dmz.some(entry => entry.route === page.path && entry.kind === 'DMZ'), page.path)
  for (const poi of hajinPois) assert.ok(dmz.some(entry => entry.name === poi), poi)
  for (const order of dmzOrders) assert.ok(dmz.some(entry => entry.name === order.name), order.name)
  assert.ok(dmz.every(entry => entry.context?.startsWith('Modern Warfare 4 · DMZ')))
  assert.equal(new Set(search.map(entry => entry.id)).size, search.length)
})

test('the DMZ theme stays inside the DMZ section', () => {
  const main = fs.readFileSync(new URL('../app/assets/css/main.css', import.meta.url), 'utf8')
  assert.doesNotMatch(main, /backdrop-filter:\s*blur|Saira/)
  assert.match(fs.readFileSync(new URL('../app/pages/index.vue', import.meta.url), 'utf8'), /to="\/dmz"/)
})
