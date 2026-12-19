import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildMapFilters, filterMapLocations, locationType, migrateMapFilters } from '../app/utils/mapFilters.mjs'
import { buildFieldFilters, changeFilters, collapsePerks, expandPerks, fieldOverview, fieldViews, searchFieldMap, usesFieldMap } from '../app/utils/zombieMap.mjs'
import { symbolFor, symbolSvg } from '../app/utils/zombieSymbols.mjs'
import { groupPins, labelPosition, samePoint } from '../app/utils/zombieLayout.mjs'

const read = file => JSON.parse(readFileSync(new URL('../' + file, import.meta.url)))
const catalogue = read('shared/catalogue.json').maps.filter(map => map.interactiveMap && map.gameId !== 'bo4')
const maps = catalogue.map(map => read('app/data/maps/' + map.id + '.json'))
const terminus = maps.find(map => map.id === 'bo6-terminus')
const allPins = maps.flatMap(map => map.locations)
const setOf = rows => new Set(rows.map(row => row.id))

test('the new viewer is limited to standard interactive maps outside BO4', () => {
  assert.ok(catalogue.some(map => map.gameId === 'bo6') && catalogue.some(map => map.gameId === 'bo7'))
  for (const map of maps) assert.equal(usesFieldMap(map), true, map.id)
  assert.equal(usesFieldMap({ id: 'bo4-new-map' }), false)
  assert.equal(usesFieldMap({ id: 'future-map', gameId: 'bo4' }), false)
  assert.equal(usesFieldMap({ id: 'ship', cutaway: {} }), false)
  assert.equal(usesFieldMap({ id: 'mw3-urzikstan' }, true), false)
})

test('every current physical type has a unique local symbol and machine variants never guess shared perks', () => {
  const types = [...new Set(allPins.map(locationType))]
  const drawings = new Set()
  for (const type of types) {
    const svg = symbolSvg(type)
    assert.notEqual(svg, symbolSvg('unknown'), type)
    assert.ok(!drawings.has(svg), 'duplicate pictogram for ' + type)
    drawings.add(svg)
  }
  for (const pin of allPins) assert.notEqual(symbolSvg(symbolFor(pin)), symbolSvg('unknown'), pin.label)
  const machine = label => symbolFor({ label, typeId: 'perk-machine' })
  assert.equal(machine('Jugger-Nog'), machine('Upstairs Juggernog'))
  assert.equal(machine('Spawn PhD Flopper / Mule Kick'), 'perk-machine')
  assert.equal(machine('Perk-A-Cola'), 'perk-machine')
  assert.notEqual(machine('Quick Revive'), machine('Jugger-Nog'))
  assert.notEqual(symbolSvg('trap'), symbolSvg('generator'))
  assert.equal(symbolSvg('<script>bad()</script>'), symbolSvg('unknown'))
  assert.equal(symbolSvg('__proto__'), symbolSvg('unknown'))
})

test('the overview covers every layer, all original filters survive, and quick views and persisted IDs are valid', () => {
  for (const data of maps) {
    const options = buildFieldFilters(data)
    assert.equal(setOf(options).size, options.length, data.id)
    const old = buildMapFilters(data).map(option => option.id)
    assert.deepEqual(migrateMapFilters(data, options, { checked: old }, true), old)
    assert.deepEqual(migrateMapFilters(data, options, { checked: [] }, true), [])
    const pins = setOf(data.locations)
    for (const option of options) {
      assert.ok(option.locationIds.length, data.id + ' ' + option.label)
      for (const id of option.locationIds) assert.ok(pins.has(id), data.id + ' ' + id)
    }
    const overview = searchFieldMap(data, options, fieldOverview(data, options), '')
    for (const layer of data.layers) assert.ok(overview.some(row => row.layerId === layer.id), data.id + ' ' + layer.id)
    const views = fieldViews(data, options)
    assert.equal(views[0].label, 'Overview')
    assert.equal(new Set(views.map(view => view.label)).size, views.length, data.id)
    for (const { ids } of views) {
      assert.ok(ids.length)
      const expanded = expandPerks(ids, options)
      const compact = collapsePerks(expanded, options)
      assert.deepEqual(new Set(compact), new Set(ids))
      assert.deepEqual(setOf(searchFieldMap(data, options, expanded, '')), setOf(filterMapLocations(data, options, ids)), data.id)
    }
    const ids = options.filter(option => option.type).map(option => option.id)
    assert.deepEqual(setOf(searchFieldMap(data, options, ids, '')), pins)
  }
})

test('individual perks mix with physical leaves, search aliases and guide activities without double-counting', () => {
  const options = buildFieldFilters(terminus)
  const jug = 'perk:juggernog', pack = 'type:pack-a-punch'
  const draft = changeFilters([jug], [jug, pack], true)
  assert.deepEqual(draft, [jug, pack])
  assert.deepEqual(changeFilters(draft, [pack], false), [jug])
  assert.equal(searchFieldMap(terminus, options, draft, 'juggERnog')[0].label, 'Jugger-Nog')
  assert.ok(searchFieldMap(terminus, options, draft, 'pap').some(item => item.typeId === 'pack-a-punch'))
  assert.deepEqual(searchFieldMap(terminus, options, [], 'jugger'), [])
  const restored = migrateMapFilters(terminus, options, { checked: draft }, true)
  assert.deepEqual(restored, draft)
  const activity = options.find(option => option.id.startsWith('activity:'))
  const union = searchFieldMap(terminus, options, [...draft, activity.id], '')
  assert.equal(union.length, new Set([...activity.locationIds, ...searchFieldMap(terminus, options, draft, '').map(item => item.id)]).size)
  const paradox = maps.find(map => map.id === 'paradox-junction')
  const generic = buildFieldFilters(paradox).filter(option => option.label === 'Perk-A-Cola')
  assert.equal(generic.length, 1)
  assert.equal(generic[0].locationIds.length, 8)
  const ashes = maps.find(map => map.id === 'ashes-of-the-damned')
  const route = ashes.targets.find(target => target.id === 'tessie-upgrades')
  assert.deepEqual(setOf(searchFieldMap(ashes, buildFieldFilters(ashes), ['route:' + route.id], '')), new Set(route.locationIds))
})

test('dense and sparse layouts keep all locations reachable at phone and desktop scales without changing source coordinates', () => {
  for (const data of maps) {
    for (const layer of data.layers) {
      const locations = data.locations.filter(item => item.layerId === layer.id)
      const original = locations.map(({ x, y }) => [x, y])
      for (const [width, touch] of [[300, true], [760, false], [1500, false]]) {
        const zoom = Math.log2(width / layer.width)
        const groups = groupPins(locations, layer, zoom, new Set(), '', touch)
        const members = groups.flatMap(group => group.members)
        assert.deepEqual(setOf(members), setOf(locations), data.id)
        assert.equal(members.length, locations.length)
        for (let i = 0; i < groups.length; i++) {
          const group = groups[i], gap = touch ? 42 : 37
          assert.ok(Math.hypot(group.dx, group.dy) <= 24.5)
          assert.ok(groups.slice(i + 1).every(other => Math.abs(other.x - group.x) >= gap - 1e-6 || Math.abs(other.y - group.y) >= gap - 1e-6), data.id)
        }
      }
      assert.deepEqual(locations.map(({ x, y }) => [x, y]), original)
    }
  }
})

test('selected guide stops outrank ordinary pins, zoom splits nearby points and labels avoid occupied space', () => {
  const layer = { width: 1000, height: 1000 }
  const pins = [{ id: 'a', x: .5, y: .5 }, { id: 'stop', x: .5, y: .5 }, { id: 'b', x: .51, y: .5 }]
  const make = zoom => groupPins(pins, layer, zoom, new Set(['stop']), '')
  const overview = make(-2)
  assert.equal(overview.length, 1)
  assert.equal(overview[0].members[0].id, 'stop')
  assert.equal(samePoint(overview[0].members), false)
  assert.equal(make(3).length, 2)
  assert.equal(samePoint(make(3)[0].members), true)
  const point = { x: 100, y: 90 }, size = { width: 40, height: 24 }
  const bounds = { left: 0, top: 0, right: 200, bottom: 180 }
  const below = labelPosition(point, size, [], bounds)
  assert.ok(below.top > point.y)
  const above = labelPosition(point, size, [below], bounds)
  assert.ok(above.bottom < point.y)
  assert.equal(labelPosition(point, size, [bounds], bounds), undefined)
})
