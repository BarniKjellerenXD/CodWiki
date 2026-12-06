import assert from 'node:assert/strict'
import test from 'node:test'
import { x01Areas, x01FloorFor, x01Square } from '../shared/dmz-x01.mjs'
import { rankX01Point, x01Facilities, x01PointForSite, x01PointLink } from '../shared/dmz-x01-points.mjs'

const floorOf = site => x01FloorFor(x01Areas.find(area => area.id === site.area), site.floor)

test('ten independently measured resupply symbols are distributed across their captured X01 floors', () => {
  const ammo = x01Facilities.filter(site => site.kind === 'ammo')
  assert.equal(ammo.length, 10)
  assert.equal(ammo.filter(site => floorOf(site) === 'warehouse').length, 4)
  assert.equal(ammo.filter(site => floorOf(site) === 'vault').length, 6)
  assert.ok(ammo.every(site => site.sources.includes('floor-icons')))
  for (const site of x01Facilities) assert.ok(site.grid.includes(x01Square(site.at)), site.id)
})

test('Archive Closet retains the key destination while showing a search area on the Data Center floor', () => {
  const point = x01PointForSite('x01-archive-closet-site-1')
  assert.equal(point.id, 'archive-closet')
  assert.equal(floorOf(point), 'vault')
  assert.equal(point.grid, 'H5')
  assert.equal(point.precision, 'Server-room search area')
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
