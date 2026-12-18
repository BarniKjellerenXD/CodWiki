import assert from 'node:assert/strict'
import test from 'node:test'
import { x01Areas, x01FloorFor, x01Square } from '../shared/dmz-x01.mjs'
import { rankX01Point, x01Facilities, x01PointForSite, x01PointLink } from '../shared/dmz-x01-points.mjs'
import { x01MarkerRole, x01Overview, matchesX01Layers } from '../shared/dmz-x01-layers.mjs'

const floorOf = site => site.floor || x01FloorFor(x01Areas.find(area => area.id === site.area))

test('reported starts point to a reachable destination on the same floor', () => {
  const starts = x01Facilities.filter(p => matchesX01Layers(p, ['spawn']))
  assert.equal(starts.filter(p => floorOf(p) === 'warehouse').length, 9)
  assert.equal(starts.filter(p => floorOf(p) === 'vault').length, 7)
  assert.equal(new Set(starts.map(p => p.at.join())).size, 16)
  assert.equal(floorOf(x01PointForSite('tunnel-east-arrival')), 'warehouse')
  for (const start of starts) {
    const next = x01PointForSite(start.next)
    assert.ok(next && !next.level && next.kind !== 'spawn', start.id)
    assert.equal(floorOf(next), floorOf(start), start.id)
    assert.ok(!x01Overview.includes(x01MarkerRole(start, null)))
  }
})

test('floor lifts link in both directions and cannot be mistaken for extraction lifts', () => {
  const lifts = x01Facilities.filter(p => matchesX01Layers(p, ['lift']))
  assert.equal(lifts.length, 6)
  assert.equal(new Set(lifts.map(p => p.at.join())).size, 3)
  for (const lift of lifts) {
    const other = x01PointForSite(lift.next)
    assert.equal(other.next, lift.id)
    assert.deepEqual(other.at, lift.at)
    assert.notEqual(floorOf(other), floorOf(lift))
    assert.equal(matchesX01Layers(lift, ['exit']), false)
    assert.equal(x01MarkerRole(lift, null), 'lift')
  }
  assert.equal(x01MarkerRole(x01PointForSite('tech-lift'), null), 'exit')
  const shaft = x01PointForSite('medical-shaft')
  assert.equal(x01MarkerRole(shaft, null), 'exit')
  assert.equal(x01MarkerRole(shaft, ['keys']), 'keys')
  assert.equal(x01MarkerRole(x01PointForSite('data-encoder'), ['keys']), 'keys')
})

test('ten independently measured resupply symbols are distributed across their captured X01 floors', () => {
  const ammo = x01Facilities.filter(site => site.kind === 'ammo')
  assert.equal(ammo.length, 10)
  assert.equal(ammo.filter(site => floorOf(site) === 'warehouse').length, 4)
  assert.equal(ammo.filter(site => floorOf(site) === 'vault').length, 6)
  assert.ok(ammo.every(site => site.sources.includes('floor-icons')))
  for (const site of x01Facilities) assert.ok(site.grid.includes(x01Square(site.at)), site.id)
})

test('Archive Closet matches the filmed H5 approach southwest of the Data Center landmark', () => {
  const point = x01PointForSite('x01-archive-closet-site-1')
  assert.equal(point.id, 'archive-closet')
  assert.equal(floorOf(point), 'vault')
  assert.equal(point.grid, 'H5')
  assert.equal(point.precision, 'Approximate approach')
  assert.deepEqual(point.at, [983, 642])
  assert.match(point.where, /window.*red no-entry/)
  assert.ok(point.sources.includes('archive-route'))
  assert.ok(rankX01Point(point, 'green card reader'))
  assert.deepEqual(x01PointLink(point).query, { area: 'data-center', site: 'archive-closet' })
})

test('shared generator area resolves each service or exit on the installed floor', () => {
  for (const [id, floor] of [
    ['generator-console', 'vault'], ['generator-supply', 'warehouse'],
    ['generator-crank-gate', 'vault'], ['ammo-generators', 'vault'],
  ]) {
    const site = x01PointForSite(id)
    assert.equal(site.area, 'power-generators')
    assert.equal(floorOf(site), floor)
  }
  assert.equal(floorOf(x01PointForSite('motor-pool-lift')), 'warehouse')
})

test('previous report squares remain searchable after the game grid is registered', () => {
  for (const [id, square, oldSquare] of [
    ['vault-106', 'D3', 'D2'], ['vault-406', 'D3', 'D2'],
    ['admin-footage', 'D4', 'C4'], ['flooded-barracks', 'G3', 'F2'],
  ]) {
    const site = x01PointForSite(id)
    assert.equal(site.grid, square)
    assert.ok(rankX01Point(site, oldSquare), id)
  }
})
