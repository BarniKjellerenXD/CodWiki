import test from 'node:test'
import assert from 'node:assert/strict'
import { byUid } from '../shared/dmz-field.mjs'
import { lootIds, lootCounts } from '../shared/dmz-loot-counts.mjs'
import { lootMaps, lootPair, lootSample, lootFilters, lootSelection, lootEvidence, mapForLootArea, lootForLocation, sampleRate } from '../shared/dmz-loot.mjs'
import { hajinPin, hajinReport } from '../shared/dmz-map.mjs'
import { x01Areas } from '../shared/dmz-x01.mjs'

test('the Season 1 sample includes only recognized groups and linked entries', () => {
  assert.equal(lootIds.length, new Set(lootIds).size)
  for (const uid of lootIds) {
    if (uid.startsWith('group-')) assert.match(uid, /^group-(?:cash|(?:weapon|key)-(?:common|uncommon|rare|epic|legendary|ultra))$/)
    else assert.ok(byUid(uid), uid)
  }
  assert.equal(lootSample('Hajin').total, 16682)
  assert.equal(lootSample('X01').total, 8515)
  for (const zone of lootMaps) {
    const distinct = new Set()
    for (const [area, container, opened, ...pairs] of lootCounts[zone]) {
      const label = area + '|' + container
      assert.ok(!distinct.has(label), label)
      distinct.add(label)
      assert.equal(pairs.length % 2, 0)
      const seen = new Set()
      for (let i = 0; i < pairs.length; i += 2) {
        assert.ok(lootIds[pairs[i]] && !seen.has(pairs[i]))
        assert.ok(pairs[i + 1] > 0 && pairs[i + 1] <= opened)
        seen.add(pairs[i])
      }
    }
    const { areas, containers } = lootFilters(zone)
    assert.equal(containers.reduce((n, option) => n + option.total, 0), lootSample(zone).total)
    for (const area of areas) {
      const filters = lootFilters(zone, area.name)
      assert.equal(filters.containers.reduce((n, option) => n + option.total, 0), area.total)
      const map = mapForLootArea(zone, area.name)
      if (!map) {
        assert.equal(zone, 'Hajin')
        continue
      }
      const query = new URL(map, 'https://example.org').searchParams
      if (zone === 'X01') assert.ok(x01Areas.some(s => s.id === query.get('area') && s.name === area.name))
      else assert.ok(hajinPin(query.get('pin')) || hajinReport(query.get('pin')), map)
      const location = query.get(zone === 'X01' ? 'area' : 'pin')
      const link = lootForLocation(zone, [location]).find(entry => entry.name === area.name)
      assert.equal(link?.total, area.total, map)
      const filter = new URL(link.href, 'https://example.org')
      assert.equal(filter.pathname, '/dmz/loot')
      assert.equal(filter.searchParams.get('map'), zone.toLowerCase())
      assert.equal(filter.searchParams.get('area'), area.name)
    }
  }
})

test('map details prefer the exact surveyed area, including both reactors at their shared map location', () => {
  const reactors = lootForLocation('Hajin', ['reactor-01-and-reactor-02-buildings', 'haneul-nuclear-reactor'])
  assert.deepEqual(reactors.map(({ name, total }) => [name, total]), [['Reactor 01', 110], ['Reactor 02', 197]])
  assert.deepEqual(lootForLocation('Hajin', [undefined, 'missing', 'haneul-nuclear-reactor']).map(a => a.name), ['Haneul Nuclear Reactor'])
  assert.deepEqual(lootForLocation('X01', ['admin-offices']), [
    { name: 'Admin Offices', total: 704, href: '/dmz/loot?map=x01&area=Admin+Offices' },
  ])
  assert.deepEqual(lootForLocation('Hajin', ['admin-offices']), [])
  assert.deepEqual(lootForLocation('X01', [undefined]), [])
  assert.deepEqual(lootForLocation('unknown', ['admin-offices']), [])
})

test('counts are scoped to the map, area and container, including resources and named keycards', () => {
  assert.equal(lootSample('Hajin', '', 'Safe').counts['item-gold-skull'], 41)
  assert.equal(lootSample('X01', '', 'Safe').counts['item-gold-skull'], 4)
  assert.equal(lootSample('X01', 'Admin Offices', 'Filing Cabinet').total, 175)
  assert.equal(lootSample('X01', 'Admin Offices', 'Filing Cabinet').counts['item-rigid-synthetics'], 53)
  assert.equal(lootSample('X01', 'Admin Offices', 'Filing Cabinet').counts['item-metals'], 56)
  assert.equal(lootSample('X01').counts['key-x01-encodable-blank-keycard'], 10)
  assert.equal(lootSample('Hajin').counts['group-key-rare'], 125)
  assert.equal(lootSample('X01').counts['group-key-rare'], 11)
  assert.equal(lootSample('Hajin', 'Deep Vault').total, 0)
  assert.equal(lootSample('unknown').total, 0)
  assert.equal(mapForLootArea('Hajin', 'Control Room'), undefined)
  assert.equal(sampleRate(1, 1238), '<0.1%')
  assert.equal(sampleRate(53, 175), '30.3%')
  const pair = lootPair('X01', 'item-rigid-synthetics')
  assert.equal(pair.map, '/dmz/x01?area=admin-offices#areas')
  assert.equal(pair.href, '/dmz/loot?map=x01&area=Admin+Offices&container=Filing+Cabinet')
  assert.equal(pair.count, 53)
  assert.equal(lootPair('Hajin', 'key-x01-encodable-blank-keycard'), undefined)
})

test('item cards retain the selected loot sample, map and share link', () => {
  const uid = 'item-rigid-synthetics'
  const picked = lootSelection('X01', uid, 'Admin Offices', 'Filing Cabinet')
  assert.equal(picked.link, '/dmz/loot?map=x01&area=Admin+Offices&container=Filing+Cabinet#' + uid)
  assert.match(picked.summary, /X01 · Admin Offices · Filing Cabinet\. Seen in 53 of 175 openings \(30\.3%\)/)
  assert.equal(picked.map.href, '/dmz/x01?area=admin-offices#areas')
  assert.equal(lootSelection('X01', uid, '', 'Filing Cabinet').map.href, picked.map.href)
  assert.equal(lootSelection('X01', 'item-not-found', 'Admin Offices'), undefined)
  const [unmapped] = Object.keys(lootSample('Hajin', 'Control Room').counts)
  assert.equal(lootSelection('Hajin', unmapped, 'Control Room').map, undefined)
  for (const zone of lootMaps) {
    for (const key of Object.keys(lootSample(zone).counts)) {
      const card = lootSelection(zone, key)
      if (card.map) assert.ok(card.map.href.startsWith('/dmz/' + zone.toLowerCase() + '?'))
    }
  }
})

test('item summaries exclude thin samples and keep pre-season counts separate', () => {
  for (const uid of lootIds) {
    for (const result of lootEvidence(uid)) {
      assert.equal(result.count, lootSample(result.zone).counts[uid])
      for (const [kind, minimum] of [['areas', 40], ['containers', 30]]) {
        const rows = result[kind]
        assert.ok(rows.length <= 3)
        for (const [index, row] of rows.entries()) {
          assert.ok(row.total >= minimum)
          assert.ok(row.count > 0 && row.count <= row.total)
          if (index > 0) assert.ok(row.count / row.total <= rows[index - 1].count / rows[index - 1].total)
        }
      }
    }
  }
  assert.equal(byUid('item-gold-skull').data.survey.finds, 10)
  assert.equal(lootEvidence('item-gold-skull')[0].count, 42)
})
